const fs=require('fs');
const read=n=>{if(!fs.existsSync('source/'+n))throw new Error('חסר קובץ source/'+n);return fs.readFileSync('source/'+n,'utf8')};
function must(s,re,to,name){if(!re.test(s))throw new Error('ההמרה נכשלה: '+name);return s.replace(re,to)}
fs.mkdirSync('gas',{recursive:true});fs.mkdirSync('public',{recursive:true});
const B=(process.env.BASE_PATH||'').replace(/\/$/,'');
fs.writeFileSync('gas/Code.js',read(fs.existsSync('source/Code.gs')?'Code.gs':'code.js'));
const shim=(h,attr='')=>must(h,/<head>/,`<head>\n<script src="${B}/gas.js"${attr}></script>`,'head');
let i=read('index.html');
i=must(i,/"https:\/\/script\.google\.com\/macros\/s\/AKfycbyFD[^"]*\/exec"/,`"${B}/api/gas"`,'SCRIPT_URL');
i=must(i,/"https:\/\/docs\.google\.com\/spreadsheets\/d\/"\s*\+\s*SPREADSHEET_ID\s*\+\s*"\/gviz\/tq\?/g,`"${B}/api/gviz?`,'gviz');
i=must(i,/var url = fromVercel\s*\?[\s\S]*?action;/,`var url = "${B}/" + action;`,'openPage');
fs.writeFileSync('public/index.html',shim(i));
fs.writeFileSync('public/kesher-app.html',shim(read('קשר.html')));
fs.writeFileSync('public/questionnaire-app.html',shim(read('רישום.html').replace('<base target="_top">',''),' data-public'));
let o=read('פתיחים.html');
o=must(o,/const API_TOKEN = '[^']*';/,"let API_TOKEN = '';\ngoogle.script.run.withSuccessHandler(t => API_TOKEN = t).getYemotToken();",'token');
fs.writeFileSync('public/openers-app.html',shim(o));
