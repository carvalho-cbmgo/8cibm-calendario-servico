const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup','AC4RankingHistory'])vm.runInContext(scripts.find(s=>s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup,AC4RankingHistory:history}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex'),day=(source,date)=>source[date.slice(0,7)].days.find(d=>d.day===Number(date.slice(8))),dates=['2026-12-24','2026-12-25','2027-01-01'],costs=[77100,99500,99500];

test('somente a retirada de DA SILVA em 24/12 e os três AC4 de SANTOS alteram o calendário anterior',()=>{
 const before=structuredClone(data);
 for(const date of dates){const d=day(before,date);d.members=d.members.filter(m=>m.name!=='SD SANTOS');if(date!=='2026-12-24')d.coverage=['5 recursos de 24h','Faltam 1 recurso'];}
 day(before,dates[0]).members.unshift({name:'ST DA SILVA',badges:[{kind:'ord',text:'ORDINÁRIO'}],notes:['Ordinário'],events:[],ord:5});
 assert.equal(hash(before),'ecb1a7c332ee84f1106fc264195e89e1cdcc8eec87ee4e365d2feba11410b257');
 assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'af5cff2a275f27fd08bc76ad9db94a6f6f7703d31b0b123cffec211145d5c39c');
 for(const date of dates)assert.deepEqual(day(data,date).confirmation,day(before,date).confirmation);
});

test('SANTOS tem três AC4 operacionais distintos de 24h/08h–08h, previstos e sem OS ou SEI inventado',()=>{
 for(const [i,date] of dates.entries()){
  const d=day(data,date),members=d.members.filter(m=>m.name==='SD SANTOS');assert.equal(members.length,1);const m=members[0];assert.equal(m.ord,28);assert.equal(m.badges.length,0);assert.equal(m.events.length,1);
  const e=m.events[0],records=f.month(data,date.slice(0,7)).records.filter(r=>r.event.serviceId===`ac4-operacional-santos-${date}-08h`);assert.equal(records.length,1);const r=records[0];
  assert.equal(e.mode,'OPERACIONAL/SOP');assert.equal(e.hours,24);assert.equal(e.nextDay,true);assert.equal(e.status,'planned');assert.equal(e.executionConfirmed,undefined);assert.equal(e.document,'OS a definir (não informada)');assert.deepEqual(plain(f.documentInfo(e)),{number:'',sei:''});
  assert.equal(r.startDate,date);assert.equal(r.start,'08h00');assert.equal(r.end,'08h00');assert.equal(r.endDate,new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10));assert.equal(r.minutes,1440);assert.equal(r.costCents,costs[i]);assert.equal(r.status,'forecast');
 }
 assert(!day(data,dates[0]).members.some(m=>m.name==='ST DA SILVA'));assert(day(data,'2027-01-01').members.some(m=>m.name==='ST DA SILVA'));
});

test('cobertura, chefia e simulação acompanham a retirada e as inclusões sem cadastrar reforços virtuais',()=>{
 const source=JSON.stringify(data);
 for(const [i,date] of dates.entries()){
  const d=day(data,date),coverage=sim.coverage(d,date),resources=i===0?5:6;assert.equal(coverage.resources,resources);assert(coverage.segments.every(s=>s.resources===resources));assert.equal(parseInt(d.coverage[0]),resources);
  assert.equal(chief.select(d).assignments[0].name,['ST AISLAN','ST TAVARES','ST DA SILVA'][i]);assert.equal(sim.plan(data,date.slice(0,7),undefined,undefined,6).days.get(d.day).addedServices,i===0?1:0);
 }
 const plan=sim.plan(data,'2026-12',3842000);assert.equal(plan.addedServices,19);assert.equal(plan.summary.committedCents,1109700);assert.equal(JSON.stringify(data),source);
});

test('dezembro soma R$26.162 e saldo R$12.258; janeiro soma R$995 sem presumir cota',()=>{
 const d=f.month(data,'2026-12',3842000),j=f.month(data,'2027-01');assert.equal(d.records.length,73);assert.equal(d.committedCents,2616200);assert.equal(d.operationalCents,1995200);assert.equal(d.satCents,621000);assert.equal(d.executedCents,0);assert.equal(d.remainingCents,1225800);assert.equal(j.records.length,1);assert.equal(j.committedCents,99500);assert.equal(j.executedCents,0);assert.equal(j.quotaCents,null);assert.equal(j.remainingCents,null);
 for(const s of[d,j]){assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);}
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000});
});

test('consulta e ranking incluem cada AC4 uma vez, respeitam o intervalo e preservam histórico',()=>{
 for(const [i,date]of dates.entries()){
  const period=date.slice(0,7),records=lookup.month(data,period).filter(r=>r.date===date&&r.member==='SD SANTOS'&&r.type==='ac4');assert.equal(records.length,1);assert.equal(records[0].minutes,1440);assert.equal(records[0].commitmentCents,costs[i]);
  const rank=f.ranking(f.month(data,period),'2026-12-05',true,{startDate:date,endDate:date,asOf:'2026-12-05T12:00:00-03:00'}),p=rank.rows.find(p=>p.member==='SD SANTOS');assert.equal(p.totalCents,costs[i]);assert.equal(p.records.length,1);
 }
 assert(!lookup.month(data,'2026-12').some(r=>r.member==='ST DA SILVA'&&r.date===dates[0]));
 const personnel=read('ranking-personnel').map(p=>({...p,rg:read('service-lookup-personnel').find(q=>q.name===p.name).rg})),r=history.rank(data,f.month(data,'2027-01'),'2026-12-05',{historyMonths:1,history:read('ac4-ranking-history-data'),personnel,startDate:'2027-01-01',endDate:'2027-01-31'}),p=r.rows.find(p=>p.member==='SD SANTOS');assert.equal(p.currentCents,99500);assert.equal(p.historyCents,176600);assert.equal(p.totalCents,276100);
});

test('ranking com Fim igual ao dia da consulta exclui o AC4 de SANTOS até terminar, sem alterar seu estado previsto',()=>{
 const s=f.month(data,'2026-12'),options={startDate:dates[0],endDate:dates[1]},rank=asOf=>f.ranking(s,dates[1],true,{...options,asOf}).rows.find(p=>p.member==='SD SANTOS');
 const ongoing=rank('2026-12-25T22:00:00-03:00');assert.equal(ongoing.totalCents,77100);assert.equal(ongoing.records.length,1);
 const later=rank('2026-12-26T08:00:00-03:00');assert.equal(later.totalCents,176600);assert.equal(later.records.length,2);assert(later.records.every(r=>r.status==='forecast'));
});
