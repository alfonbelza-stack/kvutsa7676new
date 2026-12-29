const crypto=require('crypto'),http=require('./sync');
const ID=()=>process.env.SPREADSHEET_ID;
let tok,exp=0;
function token(){
  if(Date.now()<exp)return tok;
  const sa=JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON),now=Math.floor(Date.now()/1000);
  const b=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
  const u=b({alg:'RS256',typ:'JWT'})+'.'+b({iss:sa.client_email,scope:'https://www.googleapis.com/auth/spreadsheets',aud:sa.token_uri,iat:now,exp:now+3600});
  const jwt=u+'.'+crypto.sign('RSA-SHA256',Buffer.from(u),sa.private_key).toString('base64url');
  const r=http({url:sa.token_uri,method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion='+jwt});
  const d=JSON.parse(r.buf);if(!d.access_token)throw new Error('חשבון השירות נדחה');
  exp=Date.now()+3000000;return tok=d.access_token;
}
const sleep=ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);
function api(path,method='GET',body,n=0){
  const r=http({url:'https://sheets.googleapis.com/v4/spreadsheets/'+ID()+path,method,headers:{Authorization:'Bearer '+token(),'Content-Type':'application/json'},body:body&&JSON.stringify(body)});
  // ניסיון חוזר בחריגה ממכסה; בשגיאת שרת חוזרים רק בקריאה, כדי לא לכפול שורות
  if(n<5&&(r.status===429||(method==='GET'&&r.status>=500))){sleep(1000*2**n+Math.random()*500);return api(path,method,body,n+1)}
  const d=JSON.parse(r.buf);if(d.error)throw new Error(d.error.message);return d;
}
// תאריך/מספר נשמרים כערך אמיתי; כל טקסט אחר נשמר כטקסט (כולל אפס מוביל ונוסחאות)
const clean=v=>{if(v==null)return '';
  if(Object.prototype.toString.call(v)==='[object Date]')return new Date(v.getTime()).toLocaleString('sv-SE',{timeZone:'Asia/Jerusalem'});
  if(typeof v!=='string'||v==='')return v;
  return /^-?(0|[1-9]\d{0,14})(\.\d+)?$|^\d{4}-\d\d-\d\d$|^\d{1,2}\/\d{1,2}\/\d{4}$/.test(v)?v:"'"+v};
const colName=n=>{let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
const colNum=s=>[...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0);
function open(){
  let meta,cache={};
  const info=()=>meta||(meta=api('?fields=sheets.properties').sheets.map(s=>s.properties));
  function sheet(name){
    const p=info().find(x=>x.title===name);if(!p)return null;
    const q="'"+name.replace(/'/g,"''")+"'";
    const data=m=>cache[name+m]||(cache[name+m]=api('/values/'+encodeURIComponent(q)+'?dateTimeRenderOption=FORMATTED_STRING&valueRenderOption='+m).values||[]);
    const dirty=()=>{for(const m of ['UNFORMATTED_VALUE','FORMATTED_VALUE','FORMULA'])delete cache[name+m]};
    function grow(rows,cols){const g=p.gridProperties,req=[];
      for(const [dim,key,n] of [['ROWS','rowCount',rows],['COLUMNS','columnCount',cols]])if(n>g[key]){req.push({appendDimension:{sheetId:p.sheetId,dimension:dim,length:n-g[key]}});g[key]=n}
      if(req.length)api(':batchUpdate','POST',{requests:req})}
    function range(r,c,nr=1,nc=1){
      if(typeof r==='string'){const [a,b]=r.split(':').map(x=>x.match(/([A-Z]+)(\d+)/));r=+a[2];c=colNum(a[1]);nr=b?b[2]-r+1:1;nc=b?colNum(b[1])-c+1:1}
      const a1=q+'!'+colName(c)+r+':'+colName(c+nc-1)+(r+nr-1);
      const get=m=>{const d=data(m);return Array.from({length:nr},(_,i)=>Array.from({length:nc},(_,j)=>(d[r-1+i]||[])[c-1+j]??''))};
      const set=v=>{grow(r+nr-1,c+nc-1);api('/values/'+encodeURIComponent(a1)+'?valueInputOption=USER_ENTERED','PUT',{values:v.map(x=>x.map(clean))});dirty();return R};
      const R={getValues:()=>get('UNFORMATTED_VALUE'),getDisplayValues:()=>get('FORMATTED_VALUE').map(x=>x.map(String)),
        getFormulas:()=>get('FORMULA').map(x=>x.map(v=>String(v)[0]==='='?v:'')),getDisplayValue:()=>R.getDisplayValues()[0][0],
        setValues:set,setValue:v=>set(Array.from({length:nr},()=>Array(nc).fill(v))),
        clearContent:()=>{api('/values/'+encodeURIComponent(a1)+':clear','POST',{});dirty();return R},
        getA1Notation:()=>colName(c)+r};
      return R;
    }
    const lastRow=()=>data('FORMATTED_VALUE').length,lastCol=()=>data('FORMATTED_VALUE').reduce((m,x)=>Math.max(m,x.length),0);
    return {getRange:range,getLastRow:lastRow,getLastColumn:lastCol,
      getDataRange:()=>range(1,1,lastRow()||1,lastCol()||1),
      appendRow:row=>{api('/values/'+encodeURIComponent(q)+':append?valueInputOption=USER_ENTERED','POST',{values:[row.map(clean)]});dirty()},
      deleteRow:n=>{api(':batchUpdate','POST',{requests:[{deleteDimension:{range:{sheetId:p.sheetId,dimension:'ROWS',startIndex:n-1,endIndex:n}}}]});p.gridProperties.rowCount--;dirty()},
      getRangeList:list=>({setValue:v=>list.forEach(a=>range(a).setValue(v))})};
  }
  return {getSheetByName:sheet,insertSheet:n=>{api(':batchUpdate','POST',{requests:[{addSheet:{properties:{title:n}}}]});meta=null;return sheet(n)}};
}
module.exports={open,clean};
