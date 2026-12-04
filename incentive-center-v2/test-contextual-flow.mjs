// DOM/logic checks only. This does not launch a browser or verify visual layout.
// Pass a temporary test-only jsdom installation path as the first argument.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {JSDOM,VirtualConsole}=require(process.argv[2]||'jsdom');
const dir=path.dirname(fileURLToPath(import.meta.url));
const source=fs.readFileSync(path.join(dir,'source.html'),'utf8');
const errors=[];
const virtualConsole=new VirtualConsole();virtualConsole.on('jsdomError',error=>errors.push(error));
const dom=new JSDOM('<!doctype html><html><body>'+source+'</body></html>',{runScripts:'outside-only',virtualConsole});
const w=dom.window,d=w.document;
w.ResizeObserver=class{observe(){}};w.requestAnimationFrame=()=>0;w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
for(const match of source.matchAll(/<script>([\s\S]*?)<\/script>/g))w.eval(match[1]);
w.eval(fs.readFileSync(path.join(dir,'contextual-flow.js'),'utf8'));
const root=d.querySelector('#ic-value-mock'),panel=root.querySelector('.ic-detail'),content=panel.querySelector('.ic-detail-content');
const api=w.icContextual;
let checks=0;
function test(label,fn){fn();assert.equal(errors.length,0,errors.map(e=>e.message).join('\n'));checks++;console.log('PASS '+label);}
function click(selector,scope=root){const el=scope.querySelector(selector);assert.ok(el,'Missing '+selector);el.click();return el;}
function action(name){return click(`[data-flow-action="${name}"]`,content);}
function input(name,value){const el=content.querySelector(`[name="${name}"]`);assert.ok(el);el.value=String(value);el.dispatchEvent(new w.Event('input',{bubbles:true}));return el;}
function submit(){const form=content.querySelector('form');assert.ok(form);form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));}

test('catalog data reconciles current, projection and target',()=>{assert.equal(api.catalog.gap,19439.18);assert.equal(api.catalog.expected,15000);assert.equal(api.catalog.projected,25560.82);assert.equal(api.catalog.shortfall,4439.18);assert.equal(api.catalog.projected+api.catalog.shortfall,30000);assert.equal(api.premium.gap,1610273.46);});
test('Home recommendation enters the current program detail page',()=>{click('[data-program="catalog"]');assert.equal(root.dataset.page,'program');assert.equal(root.querySelector('[data-program-page]').hidden,false);assert.equal(root.querySelector('.ic-overview').hidden,true);assert.equal(root.querySelector('[role=progressbar]').getAttribute('aria-valuenow'),'10560.82');assert.match(root.querySelector('[data-program-page]').textContent,/March 25/);});
test('inline question opens evidence with distinct forecast and current gap',()=>{const trigger=click('[data-context="catalog"]',root.querySelector('[data-program-page]'));assert.equal(panel.hidden,false);assert.equal(root.querySelector('.ic-layout').inert,true);assert.match(content.textContent,/4,439/);assert.match(content.textContent,/19,439.18/);assert.match(content.textContent,/14 days/);});
test('plan values immediately update the projected outcome',()=>{action('plan');assert.match(content.querySelector('.ic-plan-impact').textContent,/30,000.00/);assert.match(content.textContent,/1,500.00/);input('amount-0',100);assert.match(content.querySelector('.ic-plan-impact').textContent,/27,300.00/);assert.match(content.querySelector('.ic-plan-impact').textContent,/2,700.00/);});
test('negative and blank input cannot save',()=>{input('amount-0',-5);assert.equal(content.querySelector('[type=submit]').disabled,true);submit();assert.equal(api.records.size,0);input('amount-0','');assert.equal(content.querySelector('[type=submit]').disabled,true);input('amount-0',2800);assert.equal(content.querySelector('[type=submit]').disabled,false);});
test('saving a plan records pending execution without changing overview money',()=>{submit();assert.equal(api.records.get('catalog').amount,4439.18);assert.match(content.textContent,/Plan saved for review/);assert.match(root.querySelector('.ic-total-amount').textContent,/80,500/);assert.match(root.querySelector('.ic-metric .ic-amount').textContent,/10,000/);});
test('saved follow-up is reachable and retains editable amounts',()=>{action('followups');assert.equal(root.dataset.page,'insights');assert.equal(panel.hidden,true);assert.equal(root.querySelector('.ic-followups').hidden,false);click('[data-record="catalog"]');assert.equal(panel.hidden,false);action('plan');assert.equal(content.querySelector('[name=amount-0]').value,'2800');});
test('handoff saves an escaped, editable draft and never claims delivery',()=>{action('handoff');input('summary','Review <script>not executable</script> with the team.');content.querySelector('[name=owner]').value='Finance team';submit();assert.equal(api.records.get('catalog').type,'handoff');assert.match(content.textContent,/Draft · not sent/);assert.equal(content.querySelector('script'),null);action('handoff');assert.equal(content.querySelector('textarea').value,'Review <script>not executable</script> with the team.');assert.equal(content.querySelector('[name=owner]').value,'Finance team');});
test('closing restores the page and removes contextual mode',()=>{click('.ic-close');assert.equal(panel.hidden,true);assert.equal(root.querySelector('.ic-layout').inert,false);assert.equal(panel.classList.contains('is-contextual'),false);});
test('existing smart opportunity opens shared flow with matching totals',()=>{click('[data-detail="smart-future"]');assert.match(content.textContent,/72,800/);assert.match(content.textContent,/64,500/);action('plan');assert.match(content.textContent,/8,300/);input('amount-0',0);assert.match(content.querySelector('.ic-plan-impact').textContent,/3,000.00/);click('.ic-close');});
test('exclusion review preserves rules and account selection',()=>{click('[data-context="exclusions"]');assert.equal(content.querySelectorAll('tbody tr').length,4);assert.match(content.textContent,/not automatically recoverable/);action('review');content.querySelector('select').selectedIndex=1;action('handoff');assert.match(content.querySelector('textarea').value,/PlayStation/);submit();assert.match(content.textContent,/not sent/);click('.ic-close');});
test('client eligibility changes the relevant next step',()=>{click('[data-context="entities"]');action('review');const select=content.querySelector('select');select.value='Client F';select.dispatchEvent(new w.Event('change',{bubbles:true}));assert.match(content.querySelector('#ic-client-checklist').textContent,/binding effective date/);action('handoff');assert.match(content.querySelector('textarea').value,/Client F/);click('.ic-close');});
for(const key of ['inventory','seasonal'])test(key+' supports evidence, review and handoff',()=>{api.open(key);action('review');action('handoff');assert.ok(content.querySelector('textarea'));click('.ic-close');});
test('all detail page types render and navigate back',()=>{for(const key of ['catalog','smart','exclusions','entities','inventory','seasonal',...w.icPrototype.programRows.map(p=>'slab-'+p.id)]){api.openProgram(key);assert.equal(root.dataset.page,'program');assert.ok(root.querySelector('[data-program-page] h2'));click('[data-return-page]',root.querySelector('[data-program-page]'));assert.notEqual(root.dataset.page,'program');}});
test('original program cards preserve historical period',()=>{w.icPrototype.setPage('home');click('[data-slab-detail="slab-q2-catalog"]');assert.match(root.querySelector('[data-program-page]').textContent,/Historical Q2/);assert.match(root.querySelector('[data-program-page]').textContent,/60,000.00/);assert.doesNotMatch(root.querySelector('[data-program-page]').textContent,/4,439/);});
test('recap still navigates to Insights; source disclosures remain',()=>{w.icPrototype.setPage('home');click('.ic-insight-title');assert.equal(root.dataset.page,'insights');click('.ic-see-more');assert.equal(root.querySelector('#ic-summary-more').hidden,false);});
test('payout review remains separate from contextual drawer',()=>{click('[data-payout="setoff"]');assert.equal(panel.classList.contains('is-contextual'),false);assert.match(content.textContent,/No funds will move/);assert.equal(content.querySelector('#ic-payout-amount').value,'4000');click('.ic-close');});
test('source DOM has no duplicate IDs',()=>{const ids=[...d.querySelectorAll('[id]')].map(el=>el.id);assert.equal(new Set(ids).size,ids.length);});
test('built export embeds modules once and retains standalone security',()=>{const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');const raw=html.match(/data-srcdoc="([\s\S]*?)"\s*>/)[1];const decoded=raw.replace(/&quot;/g,'"').replace(/&#(?:x27|39);/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');assert.equal((decoded.match(/window.icContextual=\{/g)||[]).length,1);assert.ok(decoded.includes('At your recent spend pace'));assert.ok(!decoded.includes('src="contextual-flow.js"'));assert.ok(html.includes('sandbox="allow-scripts"'));assert.ok(html.includes('height:100vh!important'));for(const match of decoded.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(match[1]);});
console.log(`${checks} DOM and data checks passed. Visual rendering has not been tested.`);
dom.window.close();
