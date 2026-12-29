process.env.TZ='Asia/Jerusalem';
const crypto=require('crypto'),load=require('../lib/gas');
const PUBLIC=['questionnaireGetPublicConfig','questionnaireSubmit','questionnaireGetPaymentUrl'];
// פעולות שבמקור לא נבדקה בהן הרשאה
const ADMIN=['saveNewAccess','saveNewAvrech','saveNewGabai','saveNewTzintukList','saveNewSecondaryNumber','saveAdvertisementSettings','getAccessButtons'];
const SHEETS=['ראשי','עלונים','מעמדים','קופות הקבוצה','הודעות לגבאים','גמ"ח הספרים','דפי ניהול'];
const sign=s=>crypto.createHmac('sha256',process.env.SESSION_SECRET).update(s).digest('base64url');
function user(req){const [d,s]=((req.headers.cookie||'').match(/session=([^;]+)/)?.[1]||'').split('.');
  if(!d||!s||s.length!==43||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(sign(d))))return null;
  const u=JSON.parse(Buffer.from(d,'base64url'));return u.exp>Date.now()?u.email:null}
function member(gas,email){const sh=gas.SpreadsheetApp.openById().getSheetByName('גישה');
  const row=sh.getDataRange().getDisplayValues().find(r=>String(r[1]).trim().toLowerCase()===email);
  return row?String(row[2]||'').split(',').map(Number):null}
// חסימת בקשות שמגיעות מאתר או מקישור חיצוני
function sameSite(req){const h=req.headers,s=h['sec-fetch-site'];if(s)return s==='same-origin';
  try{return [h['x-forwarded-host'],h.host,'kvutsa7676.vercel.app'].includes(new URL(h.referer).host)}catch(e){return false}}
async function body(req){if(req.body!==undefined)return typeof req.body==='string'?req.body:Buffer.isBuffer(req.body)?req.body.toString():JSON.stringify(req.body);
  let s='';for await(const c of req)s+=c;return s}
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const q=req.query,route=q.route,send=(c,o)=>res.status(c).json(o);
  const out=o=>{res.setHeader('Content-Type',o.type+'; charset=utf-8');res.end(o.text)};
  try{
    if(route==='config')return send(200,{clientId:process.env.GOOGLE_CLIENT_ID});
    if(route==='login'){
      if(req.method!=='POST')return send(405,{error:'POST'});
      const {credential}=JSON.parse(await body(req));
      const t=await (await fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(credential))).json();
      if(t.aud!==process.env.GOOGLE_CLIENT_ID||String(t.email_verified)!=='true')return send(401,{error:'האימות מול Google נכשל'});
      const email=t.email.toLowerCase();
      if(!member(load(email),email))return send(403,{error:'המייל '+email+' אינו מופיע בגיליון הגישה'});
      const d=Buffer.from(JSON.stringify({email,exp:Date.now()+7*864e5})).toString('base64url');
      res.setHeader('Set-Cookie',`session=${d}.${sign(d)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`);
      return send(200,{ok:true});
    }
    if(route==='cron'){
      if(req.headers.authorization!=='Bearer '+process.env.CRON_SECRET)return send(401,{});
      const day=parseInt(new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',timeZone:'Asia/Jerusalem'}).format(new Date()),10);
      if(day===Number(process.env.CRON_HEBREW_DAY||1))load('')['סימון_חודש_נוכחי_בהוראות_קבע']();
      return send(200,{ok:true});
    }
    if(route==='gas'&&q.action==='kesherHook'){
      const gas=load(''),parameter={...q};delete parameter.route;
      return out(req.method==='POST'?gas.doPost({parameter,postData:{contents:await body(req)}}):gas.kesherHookGet_({parameter}));
    }
    if(['run','gas','login'].includes(route)&&!sameSite(req))return send(403,{error:'הבקשה נחסמה: יש לבצע את הפעולה מתוך האתר'});
    const email=user(req),input=route==='run'?JSON.parse(await body(req)):null;
    if(route==='run'&&PUBLIC.includes(input.fn))return send(200,{result:load(email)[input.fn](...input.args)??null});
    if(!email)return send(401,{error:'יש להתחבר'});
    const gas=load(email),perms=member(gas,email);
    if(!perms)return send(401,{error:'אין גישה'});
    if(route==='me')return send(200,{email});
    if(route==='run'){
      const {fn,args}=input;
      if(!/^[^_].*[^_]$/.test(fn)||!Object.prototype.hasOwnProperty.call(gas,fn)||typeof gas[fn]!=='function'||['doGet','doPost'].includes(fn))return send(400,{error:'פעולה לא מוכרת'});
      if(ADMIN.includes(fn)&&!perms.includes(16))return send(403,{error:'אין הרשאת מנהל'});
      return send(200,{result:gas[fn](...args)??null});
    }
    if(route==='gas'){
      if(q.action==='update'&&!perms.includes(17))return send(403,{});
      if(!q.action&&!perms.includes(16))return send(403,{});
      const parameter={...q};delete parameter.route;
      return out(gas.doGet({parameter}));
    }
    if(route==='gviz'){
      if(!SHEETS.includes(q.sheet))return send(403,{});
      const cb=String(q.tqx||'').split('responseHandler:')[1]?.replace(/[^\w.$]/g,'');
      let v=gas.SpreadsheetApp.openById().getSheetByName(q.sheet).getDataRange().getDisplayValues();
      const width=v[0].length;
      if(q.headers==='1'||q.sheet==='ראשי')v=v.slice(1);
      const rows=v.map(r=>({c:r.map((x,i)=>x===''||(q.sheet==='ראשי'&&i===12)?null:{v:x})}));
      return out({type:'application/javascript',text:cb+'('+JSON.stringify({table:{cols:Array(width).fill({}),rows}})+')'});
    }
    send(404,{});
  }catch(e){
    if(e.ticket)return send(200,{ticket:e.ticket});
    console.error(e);send(500,{error:e.message});
  }
};
