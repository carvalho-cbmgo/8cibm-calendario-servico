const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]);
const data=read('calendar-data'),quota=read('ac4-financial-config').monthlyQuotaCents,ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const id='ac4-operacional-henrique-2026-12-09-08h',name='3º SGT HENRIQUE',day=source=>source['2026-12'].days.find(d=>d.day===9);
const previous=()=>{const copy=structuredClone(data);day(copy).members=day(copy).members.filter(m=>!m.events.some(e=>e.serviceId===id));return copy;};

test('HENRIQUE tem um AC4 operacional previsto de 12h/08h–20h em 09/12, R$360 e OS 418',()=>{
 const members=day(data).members.filter(m=>m.name===name);assert.equal(members.length,1);const m=members[0];assert.equal(m.ord,22);assert.deepEqual(m.badges,[]);assert.equal(m.events.length,1);
 const rows=f.month(data,'2026-12',quota['2026-12']).records.filter(r=>r.event.serviceId===id);assert.equal(rows.length,1);const r=rows[0];
 assert.equal(r.member,name);assert.equal(r.category,'operational');assert.equal(r.startDate,'2026-12-09');assert.equal(r.endDate,'2026-12-09');assert.equal(r.start,'08h00');assert.equal(r.end,'20h00');assert.equal(r.minutes,720);assert.equal(r.costCents,36000);
 assert.equal(r.event.mode,'OPERACIONAL/SOP');assert.equal(r.event.observation,'REFORÇO OPERACIONAL');assert.equal(r.event.hours,12);assert.equal(r.event.nextDay,false);assert.equal(r.status,'forecast');assert.equal(r.event.executionConfirmed,undefined);assert.equal(r.event.document,'OS nº 418 (SEI 99300792)');assert.deepEqual(plain(f.documentInfo(r.event)),{number:'418',sei:'99300792'});
});

test('dezembro soma R$28722, Operacional R$21882 e saldo R$9698, preservando a cota e a SAT',()=>{
 const s=f.month(data,'2026-12',quota['2026-12']),old=f.month(previous(),'2026-12',quota['2026-12']);
 assert.equal(s.records.length,90);assert.equal(s.serviceRecords.length,89);assert.equal(s.committedCents,3842000);assert.equal(s.operationalCents,3114000);assert.equal(s.satCents,728000);assert.equal(s.remainingCents,0);assert.equal(s.quotaCents,3842000);assert.equal(s.executedCents,0);assert.equal(s.forecastCents,3842000);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);
 assert.equal(s.committedCents-old.committedCents,36000);assert.equal(s.daily.get('2026-12-09').committedCents-old.daily.get('2026-12-09').committedCents,36000);
 for(const r of old.records){const now=s.records.find(n=>n.key===r.key);assert(now);assert.equal(JSON.stringify(now,(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(r,(k,v)=>k==='ordinal'?undefined:v));}
 assert.deepEqual(quota,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('consulta e ranking registram 12h/R$360 uma vez e preservam os dez ordinários de HENRIQUE',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>r.member===name),before=lookup.month(previous(),'2026-12').filter(r=>r.member===name),ac4=rows.filter(r=>r.type==='ac4');
 assert.equal(ac4.length,1);assert.equal(ac4[0].date,'2026-12-09');assert.equal(ac4[0].minutes,720);assert.equal(ac4[0].commitmentCents,36000);assert.equal(rows.filter(r=>r.type==='ordinary').length,9);assert.deepEqual(plain(rows.filter(r=>r.type==='ordinary')),plain(before));
 const ranked=f.ranking(f.month(data,'2026-12'),'2026-12-07',true,{startDate:'2026-12-01',endDate:'2026-12-31'}).rows.find(r=>r.member===name);assert.equal(ranked.records.length,1);assert.equal(ranked.totalCents,36000);assert.equal(ranked.monthlyMinutes,720);
});

test('cobertura de 09/12 tem oito militares diurnos e seis noturnos; chefia, confirmação e simulação são preservadas',()=>{
 const d=day(data),before=day(previous()),coverage=sim.coverage(d,'2026-12-09');assert.equal(coverage.resources,6);assert.deepEqual(plain(coverage.segments),[{start:0,end:720,resources:8},{start:720,end:1440,resources:6}]);assert.deepEqual(d.coverage,before.coverage);assert.deepEqual(plain(chief.select(d)),plain(chief.select(before)));assert.equal(chief.select(d).assignments[0].name,'ST TAVARES');assert.deepEqual(d.confirmation,before.confirmation);
 const plan=sim.plan(data,'2026-12',3842000),old=sim.plan(previous(),'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(plan.days.get(9).addedServices,0);for(const[n,p]of plan.days)if(n!==9)assert.deepEqual(plain(p),plain(old.days.get(n)));
 const unconfirmed=structuredClone(data);delete day(unconfirmed).confirmation;assert.equal(sim.plan(unconfirmed,'2026-12',3842000).days.get(9).addedServices,0);
});

test('remover só o AC4 solicitado recupera o calendário anterior; todos os demais dados/configurações permanecem iguais',()=>{
 const before=previous();assert.equal(hash(before),'5c102d371a569f16e9e4e07d4221294c6a8bb3103fa5c0b185986bb9ff51c4f3');assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
 for(const period of ['2026-11','2027-01'])assert.equal(JSON.stringify(f.month(data,period),(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(f.month(before,period),(k,v)=>k==='ordinal'?undefined:v));
 for(const d of data['2026-12'].days){const old=before['2026-12'].days.find(p=>p.day===d.day);assert.deepEqual(d.confirmation,old.confirmation);if(d.day!==9)assert.deepEqual(d,old);}
});
