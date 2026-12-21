const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]);
const data=read('calendar-data'),config=read('ac4-financial-config'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])
 vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window;
const plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const expected=[['2º SGT CÉSAR VIEIRA',18,'cesar-vieira'],['CB RABELO',25,'rabelo']];
const id=key=>`ac4-operacional-${key}-2026-12-09-08h`,day=source=>source['2026-12'].days.find(d=>d.day===9);
const previous=()=>{
 const copy=structuredClone(data),d=day(copy);
 d.members=d.members.filter(m=>!m.events.some(e=>expected.some(([, ,key])=>e.serviceId===id(key))));
 const resources=simulation.coverage(d,'2026-12-09').resources;d.coverage=[`${resources} recursos de 24h`,resources>=6?'Meta de 6 recursos':`Faltam ${6-resources} recurso`];return copy;
};
const summary=()=>f.month(data,'2026-12',config.monthlyQuotaCents['2026-12']);

test('CÉSAR VIEIRA e RABELO têm AC4 operacionais de 12h/08h–20h em 09/12, previstos e com OS 418',()=>{
 const s=summary();
 for(const[name,ord,key]of expected){
  const members=day(data).members.filter(m=>m.name===name);assert.equal(members.length,1);const m=members[0];
  assert.equal(m.ord,ord);assert.deepEqual(m.badges,[]);assert.equal(m.events.length,1);
  const e=m.events[0],records=s.records.filter(r=>r.event.serviceId===id(key));assert.equal(records.length,1);const r=records[0];
  assert.equal(e.mode,'OPERACIONAL/SOP');assert.equal(e.observation,'REFORÇO OPERACIONAL');assert.equal(e.hours,12);assert.equal(e.nextDay,false);
  assert.equal(r.startDate,'2026-12-09');assert.equal(r.endDate,'2026-12-09');assert.equal(r.start,'08h00');assert.equal(r.end,'20h00');
  assert.equal(r.category,'operational');assert.equal(r.minutes,720);assert.equal(r.costCents,36000);assert.equal(r.status,'forecast');
  assert.equal(e.executionConfirmed,undefined);assert.equal(e.document,'OS nº 418 (SEI 99300792)');assert.deepEqual(plain(f.documentInfo(e)),{number:'418',sei:'99300792'});
 }
});

test('cota de dezembro é R$38420; dois AC4 somam R$720 e saldo final é R$13613',()=>{
 const s=summary(),old=f.month(previous(),'2026-12',3800000);
 assert.deepEqual(config.monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000});
 assert.equal(s.quotaCents,3842000);assert.equal(s.records.length,84);assert.equal(s.serviceRecords.length,83);
 assert.equal(s.committedCents,3440300);assert.equal(s.operationalCents,2756300);assert.equal(s.satCents,684000);assert.equal(s.remainingCents,401700);
 assert.equal(s.forecastCents,3440300);assert.equal(s.executedCents,0);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);
 assert.equal(s.quotaCents-old.quotaCents,42000);assert.equal(s.committedCents-old.committedCents,72000);assert.equal(s.remainingCents-old.remainingCents,-30000);
 for(const r of old.records){const now=s.records.find(n=>n.key===r.key);assert(now);assert.equal(JSON.stringify(now,(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(r,(k,v)=>k==='ordinal'?undefined:v));}
 assert.equal(s.daily.get('2026-12-08').committedCents,old.daily.get('2026-12-08').committedCents);
 assert.equal(s.daily.get('2026-12-09').committedCents-old.daily.get('2026-12-09').committedCents,72000);
});

test('consulta e ranking incluem cada AC4 uma vez e preservam todos os ordinários anteriores',()=>{
 const rows=lookup.month(data,'2026-12'),oldRows=lookup.month(previous(),'2026-12');
 const rank=f.ranking(summary(),'2026-12-07',true,{startDate:'2026-12-01',endDate:'2026-12-31'});
 for(const[name]of expected){
  const ac4=rows.filter(r=>r.member===name&&r.type==='ac4'&&r.date==='2026-12-09');assert.equal(ac4.length,1);assert.equal(ac4[0].date,'2026-12-09');
  assert.equal(ac4[0].minutes,720);assert.equal(ac4[0].commitmentCents,36000);assert.equal(ac4[0].start,'08h00');assert.equal(ac4[0].end,'20h00');
  const r=rank.rows.find(r=>r.member===name);assert.equal(r.records.length,2);assert.equal(r.totalCents,name==='CB RABELO'?113100:72000);assert.equal(r.monthlyMinutes,name==='CB RABELO'?2160:1440);
  assert.deepEqual(plain(rows.filter(r=>r.member===name&&r.type==='ordinary')),plain(oldRows.filter(r=>r.member===name&&r.type==='ordinary')));
 }
});

test('plantão de 09/12 mantém TAVARES como ACA, com oito recursos diurnos e seis noturnos',()=>{
 const d=day(data),coverage=simulation.coverage(d,'2026-12-09');
 assert.equal(coverage.resources,6);assert.deepEqual(plain(coverage.segments),[{start:0,end:720,resources:8},{start:720,end:1440,resources:6}]);
 assert.deepEqual(d.coverage,['6 recursos de 24h','Meta de 6 recursos']);assert.deepEqual(plain(chief.select(d)),plain(chief.select(day(previous()))));
 assert.equal(chief.select(d).assignments[0].name,'ST TAVARES');assert.deepEqual(d.confirmation,day(previous()).confirmation);
 const plan=simulation.plan(data,'2026-12',3842000),oldPlan=simulation.plan(previous(),'2026-12',3800000);
 assert.equal(plan.addedServices,6);assert.equal(plan.summary.committedCents,269700);assert.equal(plan.days.get(9).addedServices,0);
 for(const[number,p]of plan.days)if(number!==9)assert.deepEqual(plain(p),plain(oldPlan.days.get(number)));
 // A ausência de reforço em 09/12 decorre também da cobertura, sem depender da confirmação existente.
 const unconfirmed=structuredClone(data);delete day(unconfirmed).confirmation;assert.equal(simulation.plan(unconfirmed,'2026-12',3842000).days.get(9).addedServices,0);
});

test('somente os dois novos AC4, cobertura derivada e cota solicitada alteram a base anterior',()=>{
 const before=previous();assert.equal(hash(before),'cc7c1b253827e7ef261406c95d92425279805e16eb54f8510a86bef54bf445e2');
 const oldConfig=structuredClone(config);oldConfig.monthlyQuotaCents['2026-12']=3800000;
 assert.equal(hash(oldConfig),'00b3de82100401b2c96161f921897517c0bc3b552ac0fc4552ad3218df22ce7a');
 const other=scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[1].includes('id="ac4-financial-config"')?oldConfig:JSON.parse(s[2])]);
 assert.equal(hash(other),'f06d3915625a6df3a593fda1a551fcae29772743bb679cd0bf5d0aa656ac4a39');
 for(const period of ['2026-11','2027-01'])assert.equal(JSON.stringify(f.month(data,period),(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(f.month(before,period),(k,v)=>k==='ordinal'?undefined:v));
 for(const d of data['2026-12'].days){const old=before['2026-12'].days.find(p=>p.day===d.day);assert.deepEqual(d.confirmation,old.confirmation);if(d.day!==9)assert.deepEqual(d,old);}
});
