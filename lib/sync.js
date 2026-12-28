// קריאות HTTP סינכרוניות, כדי שקוד Apps Script ירוץ כמו שהוא
const {Worker,MessageChannel,receiveMessageOnPort}=require('worker_threads');
let w,port,flag;
const code=`const {workerData:d}=require('worker_threads');
d.port.on('message',async q=>{let out;try{let body=q.body;
if(q.form){body=new FormData();for(const [k,v] of q.form)v&&v.b64!==undefined?body.append(k,new Blob([Buffer.from(v.b64,'base64')],{type:v.type}),v.name):body.append(k,v)}
const r=await fetch(q.url,{method:q.method,headers:q.headers,body});
out={status:r.status,b64:Buffer.from(await r.arrayBuffer()).toString('base64')}}catch(e){out={error:String(e)}}
d.port.postMessage(out);Atomics.store(d.flag,0,1);Atomics.notify(d.flag,0)})`;
module.exports=q=>{
  if(!w){const c=new MessageChannel();port=c.port1;flag=new Int32Array(new SharedArrayBuffer(4));
    w=new Worker(code,{eval:true,workerData:{port:c.port2,flag},transferList:[c.port2]});w.unref()}
  Atomics.store(flag,0,0);port.postMessage(q);
  if(Atomics.wait(flag,0,0,55000)==='timed-out'){w.terminate();w=null;throw new Error('פג זמן ההמתנה')}
  const m=receiveMessageOnPort(port).message;if(m.error)throw new Error(m.error);
  return {status:m.status,buf:Buffer.from(m.b64,'base64')};
};
