const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const http=require('./sync'),sheets=require('./sheets');
let script;
const STORED=['KESHER_PROJECTS','PUBLIC_QUESTIONNAIRE_CONFIG','SURVEY_CONFIG_KEY'];
const blob=(b,type='application/octet-stream',name='file')=>({b:Buffer.from(b),type,name,getBytes(){return this.b}});
function fetchSync(url,o={}){
  const q={url,method:(o.method||'get').toUpperCase(),headers:{...o.headers}};
  if(o.contentType)q.headers['Content-Type']=o.contentType;
  if(o.payload!==undefined){
    if(typeof o.payload==='string')q.body=o.payload;
    else q.form=Object.entries(o.payload).map(([k,v])=>[k,v&&v.b?{b64:v.b.toString('base64'),type:v.type,name:v.name}:String(v)]);
  }
  const r=http(q);
  if(!o.muteHttpExceptions&&r.status>=400)throw new Error('HTTP '+r.status);
  return {getResponseCode:()=>r.status,getContentText:()=>r.buf.toString('utf8'),getBlob:()=>blob(r.buf)};
}
module.exports=function load(email){
  const ss=sheets.open();
  const settings=()=>ss.getSheetByName('הגדרות')||ss.insertSheet('הגדרות');
  const find=k=>{const s=ss.getSheetByName('הגדרות');if(!s||!s.getLastRow())return null;const v=s.getDataRange().getValues();const i=v.findIndex(r=>r[0]===k);return i<0?null:{row:i+1,value:v[i][1]}};
  const props={getProperty:k=>(STORED.includes(k)&&find(k)?.value)||process.env[k]||null,
    setProperty:(k,v)=>{const f=find(k),s=settings();f?s.getRange(f.row,2).setValue(v):s.appendRow([k,v])}};
  const mail=(action,to,subject,body,o={},extra={})=>ctx.gatewayCall_({action,to,subject,body,htmlBody:o.htmlBody,name:o.name,...extra,
    inlineImages:Object.entries(o.inlineImages||{}).map(([cid,b])=>({cid,type:b.type,name:b.name,base64:b.b.toString('base64')})),
    attachments:(o.attachments||[]).map(b=>({type:b.type,name:b.name,base64:b.b.toString('base64')}))});
  const draft=(to,s,b,o,draftId)=>{const r=mail('createDraft',to,s,b,o,{draftId});return {getId:()=>r.draftId,update:()=>null}};
  const ctx=vm.createContext({console,Intl,globalThis:null,
    Logger:{log:console.log},
    SpreadsheetApp:{openById:()=>ss,getActiveSpreadsheet:()=>ss},
    PropertiesService:{getScriptProperties:()=>props},
    Session:{getActiveUser:()=>({getEmail:()=>email||''}),getScriptTimeZone:()=>'Asia/Jerusalem'},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    UrlFetchApp:{fetch:fetchSync},
    MailApp:{sendEmail:(a,s,b,o)=>typeof a==='object'?mail('sendMail',a.to,a.subject,a.body,a):mail('sendMail',a,s,b,o)},
    GmailApp:{createDraft:(t,s,b,o)=>draft(t,s,b,o),getDraft:id=>({update:(t,s,b,o)=>draft(t,s,b,o,id)})},
    Utilities:{base64Encode:x=>Buffer.from(x).toString('base64'),base64Decode:s=>Buffer.from(s,'base64'),newBlob:blob,
      formatDate:(d,tz,f)=>{const p={};new Intl.DateTimeFormat('en-GB',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(d.getTime())).forEach(x=>p[x.type]=x.value);
        return f.replace('yyyy',p.year).replace('MM',p.month).replace('dd',p.day).replace('HH',p.hour).replace('mm',p.minute).replace('ss',p.second)}},
    ContentService:{MimeType:{JAVASCRIPT:'application/javascript'},createTextOutput:t=>({text:t,type:'text/plain',setMimeType(m){this.type=m;return this}})},
    ScriptApp:{getService:()=>({getUrl:()=>'/api/gas'})}});
  ctx.globalThis=ctx;
  script=script||new vm.Script(fs.readFileSync(path.join(process.cwd(),'gas/Code.js'),'utf8'));
  script.runInContext(ctx);
  const gateway=ctx.gatewayCall_;
  ctx.gatewayCall_=p=>{
    if(p.action==='upload'&&typeof p.base64==='string'){
      if(p.base64.startsWith('@DONE:'))return JSON.parse(p.base64.slice(6));
      if(p.base64==='@BIG'){const {base64,...rest}=p,data=JSON.stringify(rest),exp=Date.now()+600000;
        const sig=crypto.createHmac('sha256',process.env.UPLOAD_GATEWAY_SECRET).update(data+'|'+exp).digest('base64');
        throw Object.assign(new Error('ticket'),{ticket:{url:process.env.UPLOAD_GATEWAY_URL,data,exp,sig}})}
    }
    return gateway(p);
  };
  return ctx;
};
