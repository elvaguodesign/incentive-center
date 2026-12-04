// Rebuild the existing standalone export without changing its runtime or iframe security.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const escape=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;');
const unescape=s=>s.replace(/&quot;/g,'"').replace(/&#(?:x27|39);/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
let source=read('source.html').replace('<link rel="stylesheet" href="contextual-flow.css">',()=>'<style>\n'+read('contextual-flow.css')+'\n</style>').replace('<script src="contextual-flow.js"></script>',()=>'<script>\n'+read('contextual-flow.js')+'\n</script>');
let output=read('index.html');
const match=output.match(/data-srcdoc="([\s\S]*?)"\s*>/);
if(!match)throw new Error('Standalone iframe was not found.');
let inner=unescape(match[1]);
const start=inner.indexOf('<div id="ic-value-mock"');
const legacyEnd=inner.indexOf('\n})();\n</script>',inner.indexOf("window.addEventListener('openai:set_globals'",start));
if(start<0||legacyEnd<0)throw new Error('Existing application boundaries were not found.');
let end=legacyEnd+'\n})();\n</script>'.length;
if(inner.slice(end).trimStart().startsWith('<!-- contextual-flow:start -->'))end=inner.indexOf('<!-- contextual-flow:end -->',end)+'<!-- contextual-flow:end -->'.length;
inner=inner.slice(0,start)+source.trimEnd()+inner.slice(end);
output=output.replace(match[0],()=>match[0].replace(match[1],()=>escape(inner))).replace('<title>Source</title>','<title>Incentive Center · Vision prototype</title>').replace('title="Source" data-srcdoc','title="Incentive Center prototype" data-srcdoc');
fs.writeFileSync(path.join(dir,'index.html'),output);
fs.writeFileSync(path.join(dir,'incentive-center-insights.html'),output);
// GitHub Pages publishes the repository root, so retain a complete root entry point too.
fs.writeFileSync(path.join(dir,'..','index.html'),output);
console.log('Built standalone exports and the repository-root GitHub Pages entry point.');
