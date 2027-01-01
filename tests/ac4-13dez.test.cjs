const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),canonical=v=>JSON.stringify(v,(k,value)=>k==='ordinal'?undefined:value),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const people=[['1º SGT HAMILTON','hamilton',9,4320,292500],['2º SGT WANDERSON','wanderson',17,4740,266500]],day=source=>source['2026-12'].days.find(d=>d.day===13);
const previous=()=>{const copy=structuredClone(data);day(copy).members=day(copy).members.filter(m=>!people.some(([name])=>m.name===name));day(copy).coverage=['4 recursos de 24h','Faltam 2 recursos'];return copy;};

test('HAMILTON e WANDERSON têm dois AC4 operacionais previstos de 24h em 13–14/12, OS 434/SEI 99566067, R$965 cada',()=>{
 const summary=f.month(data,'2026-12',3842000);
 for(const[name,key,ord]of people){const members=day(data).members.filter(m=>m.name===name);assert.equal(members.length,1);const m=members[0];assert.equal(m.ord,ord);assert.deepEqual(m.badges,[]);assert.deepEqual(m.notes,[]);assert.equal(m.events.length,1);
  const records=summary.records.filter(r=>r.event.serviceId===`ac4-operacional-${key}-2026-12-13-08h`);assert.equal(records.length,1);const r=records[0];assert.equal(r.member,name);assert.equal(r.startDate,'2026-12-13');assert.equal(r.endDate,'2026-12-14');assert.equal(r.start,'08h00');assert.equal(r.end,'08h00');assert.equal(r.minutes,1440);assert.equal(r.costCents,96500);assert.equal(r.category,'operational');assert.equal(r.status,'forecast');assert.equal(r.event.hours,24);assert.equal(r.event.nextDay,true);assert.equal(r.event.observation,'REFORÇO OPERACIONAL');assert.equal(r.event.mode,'OPERACIONAL/SOP');assert.equal(r.event.executionConfirmed,undefined);assert.deepEqual(plain(f.documentInfo(r.event)),{number:'434',sei:'99566067'});
 }
 assert.equal(summary.records.filter(r=>f.documentInfo(r.event).sei==='99566067').length,2);
});

test('dezembro soma R$28722, saldo R$9698, 76 parcelas e 75 serviços; tarifas, SAT e cota são preservadas',()=>{
 const summary=f.month(data,'2026-12',3842000),before=f.month(previous(),'2026-12',3842000);assert.equal(summary.committedCents,3842000);assert.equal(summary.operationalCents,3114000);assert.equal(summary.satCents,728000);assert.equal(summary.remainingCents,0);assert.equal(summary.quotaCents,3842000);assert.equal(summary.records.length,90);assert.equal(summary.serviceRecords.length,89);assert.equal(summary.forecastCents,3842000);assert.equal(summary.executedCents,0);assert.equal(summary.invalidCount,0);assert.equal(summary.duplicateCount,0);assert.equal(summary.committedCents-before.committedCents,193000);assert.equal(summary.daily.get('2026-12-13').committedCents-before.daily.get('2026-12-13').committedCents,193000);
 for(const record of before.records){const now=summary.records.find(r=>r.key===record.key);assert(now);assert.equal(canonical(now),canonical(record));}
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('consulta e ranking incluem os dois serviços uma vez, mantêm os ordinários e acumulam 48h de HAMILTON e 79h de WANDERSON',()=>{
 const rows=lookup.month(data,'2026-12'),old=lookup.month(previous(),'2026-12'),rank=f.ranking(f.month(data,'2026-12'),'2026-12-08',true,{startDate:'2026-12-01',endDate:'2026-12-31'});
 const stamp=(date,time)=>Date.parse(`${date}T${time.replace('h',':')}:00-03:00`);
 for(const[name,, ,minutes,total]of people){const found=rows.filter(r=>r.member===name&&r.date==='2026-12-13');assert.equal(found.length,1);assert.equal(found[0].type,'ac4');assert.equal(found[0].minutes,1440);assert.equal(found[0].commitmentCents,96500);assert.equal(found[0].endDate,'2026-12-14');assert.deepEqual(plain(rows.filter(r=>r.member===name&&r.type==='ordinary')),plain(old.filter(r=>r.member===name&&r.type==='ordinary')));
  const person=rank.rows.find(p=>p.member===name);assert.equal(person.monthlyMinutes,minutes);assert.equal(person.totalCents,total);assert.equal(person.records.filter(r=>r.startDate==='2026-12-13').length,1);
  const start=stamp('2026-12-13','08h00'),end=stamp('2026-12-14','08h00');for(const prior of old.filter(r=>r.member===name))assert(end<=stamp(prior.date,prior.start)||start>=stamp(prior.endDate,prior.end),'sem sobreposição de '+name);
 }
});

test('13/12 tem seis recursos e DA SILVA como ACA; confirmação impede vagas e a reabertura fictícia preserva o cálculo físico',()=>{
 const before=previous(),d=day(data),oldDay=day(before),plan=simulation.plan(data,'2026-12',3842000),prior=simulation.plan(before,'2026-12',3842000);assert.equal(simulation.coverage(d,'2026-12-13').resources,6);assert.equal(simulation.coverage(oldDay,'2026-12-13').resources,4);assert.deepEqual(d.coverage,['6 recursos de 24h','Meta de 6 recursos']);assert.deepEqual(plain(chief.select(d)),plain(chief.select(oldDay)));assert.equal(chief.select(d).assignments[0].name,'ST DA SILVA');assert.deepEqual(d.confirmation,oldDay.confirmation);assert.equal(d.confirmation.status,'confirmed');
 assert.equal(plan.days.get(13).addedServices,0);assert.equal(prior.days.get(13).addedServices,0);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(prior.addedServices,0);assert.equal(prior.summary.committedCents,plan.summary.committedCents);assert.equal(f.month(data,'2026-12').committedCents-f.month(before,'2026-12').committedCents,193000);
 for(const[n,value]of plan.days)if(n!==13)assert.deepEqual(plain(value),plain(prior.days.get(n)));
 const reopened=structuredClone(data),withoutAC4=previous();delete day(reopened).confirmation;delete day(withoutAC4).confirmation;
 for(const target of[4,5,6,7,8]){assert.equal(simulation.plan(data,'2026-12',3842000,undefined,target).days.get(13).addedServices,0);assert.equal(simulation.plan(reopened,'2026-12',3842000,undefined,target).days.get(13).addedServices,Math.max(0,target-6));}
 assert.equal(simulation.plan(withoutAC4,'2026-12',3842000).days.get(13).addedServices,2);
});

test('reverter somente os dois AC4 e a cobertura recupera todo o calendário anterior e preserva configurações e outros meses',()=>{
 const before=previous();assert.equal(hash(before),'21312d58aadb9d6905616bc1e2576a0391618039f9027de5b5c075fb2746d48a');assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
 for(const period of['2026-11','2027-01'])assert.equal(canonical(f.month(data,period)),canonical(f.month(before,period)));
 for(const d of data['2026-12'].days){const old=before['2026-12'].days.find(r=>r.day===d.day);assert.deepEqual(d.confirmation,old.confirmation);if(d.day!==13)assert.deepEqual(d,old);}
});
