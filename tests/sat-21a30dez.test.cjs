const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceLookup','ServiceChief','ServiceSimulation'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceLookup:lookup,ServiceChief:chief,ServiceSimulation:sim}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),canonical=v=>JSON.stringify(v,(k,x)=>k==='ordinal'?undefined:x);
const days=[21,22,23,28,29,30],date=n=>`2026-12-${n}`,day=(s,n)=>s['2026-12'].days.find(d=>d.day===n),bert='3º SGT BERTONCELLO',wand='2º SGT WANDERSON',rob='3º SGT ROBERTO',val='3º SGT VALÉRIA';
const previous=()=>{const copy=structuredClone(data);for(const n of days)delete day(copy,n).sat;return copy;},summary=()=>f.month(data,'2026-12',3842000);
const expected=[[21,bert,'08h00','12h00',4,'441'],[22,bert,'08h00','12h00',4,'441'],[22,bert,'13h00','18h00',5,'441'],[23,bert,'13h00','18h00',5,'441'],[28,bert,'08h00','12h00',4,'442'],[29,wand,'08h00','18h00',10,'442'],[29,bert,'08h00','12h00',4,'442'],[30,wand,'08h00','18h00',10,'442'],[30,bert,'08h00','12h00',4,'442']];

test('SAT de 21–23 e 28–30/12 tem nove AC4/50h/R$1500, somente em Vistoria e nas OS441/442',()=>{
 const records=summary().records.filter(r=>days.includes(r.sourceDay)&&r.category==='sat');assert.equal(records.length,9);assert.equal(records.reduce((n,r)=>n+r.minutes,0),3000);assert.equal(records.reduce((n,r)=>n+r.costCents,0),150000);assert.equal(new Set(records.map(r=>r.event.serviceId)).size,9);
 for(const [n,name,start,end,hours,number]of expected){const matches=records.filter(r=>r.member===name&&r.startDate===date(n)&&r.start===start);assert.equal(matches.length,1);const r=matches[0];assert.equal(r.end,end);assert.equal(r.endDate,date(n));assert.equal(r.minutes,hours*60);assert.equal(r.event.hours,hours);assert.equal(r.costCents,hours*3000);assert.equal(r.event.activity,'Vistoria');assert.equal(r.event.mode,'SAT');assert.equal(r.event.nextDay,false);assert.equal(r.status,'forecast');assert.equal(r.event.executionConfirmed,undefined);assert.deepEqual(plain(f.documentInfo(r.event)),{number,sei:number==='441'?'99759868':'99759871'});}
 for(const [number,count,hours,cents]of [['441',4,18,54000],['442',5,32,96000]]){const rows=records.filter(r=>f.documentInfo(r.event).number===number);assert.equal(rows.length,count);assert.equal(rows.reduce((n,r)=>n+r.minutes,0),hours*60);assert.equal(rows.reduce((n,r)=>n+r.costCents,0),cents);}
});

test('BERTONCELLO em 21/12 é matutino; em 22/12 tem dois serviços separados de 4h e 5h, sem cobrar o intervalo',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>r.member===bert&&r.type==='ac4');const morning=rows.filter(r=>r.date===date(21));assert.equal(morning.length,1);assert.equal(morning[0].start,'08h00');assert.equal(morning[0].end,'12h00');assert.equal(morning[0].minutes,240);
 const split=rows.filter(r=>r.date===date(22));assert.equal(split.length,2);assert.deepEqual(plain(split.map(r=>[r.start,r.end,r.minutes,r.costCents])),[['08h00','12h00',240,12000],['13h00','18h00',300,15000]]);assert.equal(split.reduce((n,r)=>n+r.minutes,0),540);assert.notEqual(split[0].key,split[1].key);
});

test('Protocolo tem ROBERTO em 21–23 e VALÉRIA em 28–30, com dois ordinários de 4h/5h por dia',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>days.some(n=>r.date===date(n))&&r.area==='sat');assert.equal(rows.filter(r=>r.type==='ordinary').length,12);assert.equal(rows.filter(r=>r.type==='ac4').length,9);
 for(const n of days){const person=n<=23?rob:val,sat=day(data,n).sat;assert.equal(sat.ordinaryStatus,'informed');assert.deepEqual(sat.alerts,[]);assert.equal(sat.members.length,n>=29?3:2);const m=sat.members.find(m=>m.name===person);assert.equal(m.events.length,0);assert.deepEqual(m.badges,[{kind:'ord',text:'ORDINÁRIO',hours:4,start:'08h00',end:'12h00',activity:'Protocolo'},{kind:'ord',text:'ORDINÁRIO',hours:5,start:'13h00',end:'18h00',activity:'Protocolo'}]);assert(!sat.members.some(m=>m.name===(person===rob?val:rob)));const ordinary=rows.filter(r=>r.date===date(n)&&r.member===person);assert.equal(ordinary.length,2);assert(ordinary.every(r=>r.type==='ordinary'&&r.activity==='Protocolo'));assert.equal(ordinary.reduce((sum,r)=>sum+r.minutes,0),540);}
 for(const n of [24,25,27,31])assert(!day(data,n).sat?.members.length);assert(!data['2027-01'].days.find(d=>d.day===1).sat?.members.length);
});

test('14–18/12 ficam preservados na OS421; SELMO permanece em 12/13 na OS438; demais dados e confirmações são idênticos',()=>{
 const untouched=previous();assert.equal(createHash('sha256').update(JSON.stringify(untouched)).digest('hex'),'e3d9bb9dd0e72360e8c14eeea784fd51132588debe9add6161904191f6287871');
 const other=scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')]);assert.equal(createHash('sha256').update(JSON.stringify(other)).digest('hex'),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
 const s=summary(),week=s.records.filter(r=>r.category==='sat'&&r.sourceDay>=14&&r.sourceDay<=18);assert.equal(week.length,10);assert.equal(week.reduce((n,r)=>n+r.minutes,0),50*60);assert.equal(week.reduce((n,r)=>n+r.costCents,0),159000);assert(week.every(r=>r.event.document==='OS nº 421 (SEI 99354841)'));
 for(const n of [12,13]){const r=s.records.filter(r=>r.member==='1º TEN SELMO'&&r.startDate===date(n));assert.equal(r.length,1);assert.equal(r[0].minutes,720);assert.equal(r[0].costCents,48000);assert.equal(r[0].event.document,'OS nº 438 (SEI 99631077)');}
});

test('dezembro reduz R$270: R$28722 previstos/R$6840 SAT, R$9698 disponíveis, 76 parcelas/75 serviços',()=>{
 const s=summary(),without=f.month(previous(),'2026-12',3842000);assert.equal(s.committedCents,3842000);assert.equal(s.satCents,728000);assert.equal(s.operationalCents,3114000);assert.equal(s.remainingCents,0);assert.equal(s.forecastCents,3842000);assert.equal(s.executedCents,0);assert.equal(s.records.length,90);assert.equal(s.serviceRecords.length,89);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);assert.equal(s.records.reduce((n,r)=>n+r.minutes,0),1074*60);assert.equal(s.committedCents-without.committedCents,150000);
 for(const r of without.records)assert.equal(canonical(s.records.find(n=>n.key===r.key)),canonical(r));for(const period of ['2026-11','2027-01'])assert.equal(canonical(f.month(data,period)),canonical(f.month(previous(),period)));assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('ranking e consulta acumulam as novas horas por militar sem duplicar WANDERSON nem inventar AC4 ordinário',()=>{
 const rows=lookup.month(data,'2026-12'),rank=f.ranking(summary(),'2026-12-13',true,{startDate:'2026-12-01',endDate:'2026-12-31'});
 for(const [name,count,hours,cents]of [[rob,13,52,168000],[bert,17,80,250000],[wand,7,79,266500],['1º TEN SELMO',3,35,140000]]){const p=rank.rows.find(p=>p.member===name),services=rows.filter(r=>r.member===name&&r.type==='ac4');assert.equal(p.records.length,count);assert.equal(services.length,count);assert.equal(p.monthlyMinutes,hours*60);assert.equal(p.totalCents,cents);assert.equal(p.remainingMinutes,(192-hours)*60);assert.equal(services.reduce((n,r)=>n+r.commitmentCents,0),cents);}
 for(const name of [rob,val])assert.equal(rows.filter(r=>r.member===name&&r.type==='ordinary'&&r.area==='sat').length,20);for(const n of [29,30])assert.equal(rows.filter(r=>r.member===wand&&r.date===date(n)&&r.type==='ac4').length,1);
});

test('SAT preserva todo o Operacional, a chefia, os recursos e as simulações nas metas de quatro a oito',()=>{
 const before=previous();for(const [period,s]of Object.entries(data))for(const d of s.days){const old=before[period].days.find(o=>o.day===d.day),iso=`${period}-${String(d.day).padStart(2,'0')}`;assert.deepEqual(d.members,old.members);assert.deepEqual(d.confirmation,old.confirmation);assert.deepEqual(plain(chief.select(d)),plain(chief.select(old)));assert.deepEqual(plain(sim.coverage(d,iso)),plain(sim.coverage(old,iso)));}
 for(const period of Object.keys(data))for(const target of [4,5,6,7,8]){const now=sim.plan(data,period,null,undefined,target),old=sim.plan(before,period,null,undefined,target);assert.equal(now.addedServices,old.addedServices);assert.equal(now.summary.committedCents,old.summary.committedCents);}
 const plan=sim.plan(data,'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(summary().remainingCents-plan.summary.committedCents,0);
});
