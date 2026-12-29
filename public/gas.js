(function(){
const pub=document.currentScript.hasAttribute('data-public');
const B=new URL(document.currentScript.src).pathname.replace(/\/gas\.js$/,'');
const login=()=>location.href=B+'/login?next='+encodeURIComponent(location.pathname);
if(!pub)fetch(B+'/api/me').then(r=>{if(r.status===401)login()});
async function post(fn,args){
  const body=JSON.stringify({fn,args});
  if(new Blob([body]).size>4400000)throw new Error('הקבצים המצורפים גדולים מדי (עד כ-3MB בסך הכל). הקטן אותם או שלח קישור לדרייב.');
  const r=await fetch(B+'/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body});
  if(r.status===401&&!pub){login();return new Promise(()=>{})}
  if(r.status===413)throw new Error('הקובץ גדול מדי');
  const d=await r.json();if(d.error)throw new Error(d.error);return d;
}
async function call(fn,args){
  const big=args[0]&&typeof args[0].base64==='string'&&args[0].base64.length>3500000?args[0].base64:null;
  if(!big)return (await post(fn,args)).result;
  const rest=Object.assign({},args[0],{base64:'@BIG'});
  const t=(await post(fn,[rest])).ticket;
  const up=await (await fetch(t.url,{method:'POST',body:JSON.stringify({action:'ticketUpload',data:t.data,exp:t.exp,sig:t.sig,base64:big})})).json();
  if(!up.success)throw new Error(up.message||'ההעלאה נכשלה');
  rest.base64='@DONE:'+JSON.stringify(up);
  return (await post(fn,[rest])).result;
}
function runner(ok,fail){return new Proxy({},{get(_,p){
  if(p==='withSuccessHandler')return f=>runner(f,fail);
  if(p==='withFailureHandler')return f=>runner(ok,f);
  return (...a)=>{call(p,a).then(r=>ok&&ok(r),e=>fail?fail(e):alert(e.message))};
}})}
window.google=window.google||{};
google.script={get run(){return runner()},url:{getLocation:f=>setTimeout(()=>f({parameter:Object.fromEntries(new URLSearchParams(location.search))}))}};
})();
