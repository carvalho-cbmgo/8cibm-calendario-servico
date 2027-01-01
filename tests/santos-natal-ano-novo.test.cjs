const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup','AC4RankingHistory'])vm.runInContext(scripts.find(s=>s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup,AC4RankingHistory:history}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex'),day=(source,date)=>source[date.slice(0,7)].days.find(d=>d.day===Number(date.slice(8))),dates=['2026-12-24','2026-12-25','2027-01-01'],costs=[77100,99500,99500];

test('somente a retirada de DA SILVA em 24/12 e os três AC4 de SANTOS alteram o calendário anterior',()=>{
 const before=structuredClone(data);
 for(const date of dates){const d=day(before,date);d.members=d.members.filter(m=>m.name!=='SD SANTOS');if(date!=='2026-12-24')d.coverage=['5 recursos de 24h','Faltam 1 recurso'];}
 day(before,dates[0]).members.unshift({name:'ST DA SILVA',badges:[{kind:'ord',text:'ORDINÁRIO'}],notes:['Ordinário'],events:[],ord:5});
 assert.equal(hash(before),'958361586bfce8de6368b1f4f0533f2634843bf946a1ed0289428ca637e9a230');
 assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
 for(const date of dates)assert.deepEqual(day(data,date).confirmation,day(before,date).confirmation);
});

test('SANTOS tem três AC4 operacionais distintos de 24h/08h–08h, previstos e sem OS ou SEI inventado',()=>{
 for(const [i,date] of dates.entries()){
  const d=day(data,date),members=d.members.filter(m=>m.name==='SD SANTOS');assert.equal(members.length,1);const m=members[0];assert.equal(m.ord,28);assert.equal(m.badges.length,0);assert.equal(m.events.length,1);
  const e=m.events[0],records=f.month(data,date.slice(0,7)).records.filter(r=>r.event.serviceId===`ac4-operacional-santos-${date}-08h`);assert.equal(records.length,1);const r=records[0];
  assert.equal(e.mode,'OPERACIONAL/SOP');assert.equal(e.hours,24);assert.equal(e.nextDay,true);assert.equal(e.status,'planned');assert.equal(e.executionConfirmed,undefined);assert.deepEqual(plain(f.documentInfo(e)),date==='2026-12-24'?{number:'452',sei:'100168762'}:date==='2026-12-25'?{number:'453',sei:'100168802'}:{number:'463',sei:'100217080'});
  assert.equal(r.startDate,date);assert.equal(r.start,'08h00');assert.equal(r.end,'08h00');assert.equal(r.endDate,new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10));assert.equal(r.minutes,1440);assert.equal(r.costCents,costs[i]);assert.equal(r.status,'forecast');
 }
 assert(!day(data,dates[0]).members.some(m=>m.name==='ST DA SILVA'));assert(day(data,'2027-01-01').members.some(m=>m.name==='ST PASSOS'));
});

test('cobertura, chefia e simulação acompanham a retirada e as inclusões sem cadastrar reforços virtuais',()=>{
 const source=JSON.stringify(data);
 for(const [i,date] of dates.entries()){
  const d=day(data,date),coverage=sim.coverage(d,date),resources=6;assert.equal(coverage.resources,resources);assert(coverage.segments.every(s=>s.resources===resources));assert.equal(parseInt(d.coverage[0]),resources);
  assert.equal(chief.select(d).assignments[0].name,['ST AISLAN','ST TAVARES','ST PASSOS'][i]);assert.equal(sim.plan(data,date.slice(0,7),undefined,undefined,6).days.get(d.day).addedServices,0);
 }
 const plan=sim.plan(data,'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(JSON.stringify(data),source);
});

test('dezembro soma R$28.572 e saldo R$9.848; janeiro soma R$995 sem presumir cota',()=>{
 const d=f.month(data,'2026-12',3842000),j=f.month(data,'2027-01');assert.equal(d.records.length,90);assert.equal(d.committedCents,3842000);assert.equal(d.operationalCents,3114000);assert.equal(d.satCents,728000);assert.equal(d.executedCents,0);assert.equal(d.remainingCents,0);assert.equal(j.records.length,42);assert.equal(j.committedCents,1933600);assert.equal(j.executedCents,0);assert.equal(j.quotaCents,null);assert.equal(j.remainingCents,null);
 for(const s of[d,j]){assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);}
 assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('consulta e ranking incluem cada AC4 uma vez, respeitam o intervalo e preservam histórico',()=>{
 for(const [i,date]of dates.entries()){
  const period=date.slice(0,7),records=lookup.month(data,period).filter(r=>r.date===date&&r.member==='SD SANTOS'&&r.type==='ac4');assert.equal(records.length,1);assert.equal(records[0].minutes,1440);assert.equal(records[0].commitmentCents,costs[i]);
  const rank=f.ranking(f.month(data,period),'2026-12-05',true,{startDate:date,endDate:date,asOf:'2026-12-05T12:00:00-03:00'}),p=rank.rows.find(p=>p.member==='SD SANTOS');assert.equal(p.totalCents,costs[i]);assert.equal(p.records.length,1);
 }
 assert(!lookup.month(data,'2026-12').some(r=>r.member==='ST DA SILVA'&&r.date===dates[0]));
 const personnel=read('ranking-personnel').map(p=>({...p,rg:read('service-lookup-personnel').find(q=>q.name===p.name).rg})),r=history.rank(data,f.month(data,'2027-01'),'2026-12-05',{historyMonths:1,history:read('ac4-ranking-history-data'),personnel,startDate:'2027-01-01',endDate:'2027-01-31'}),p=r.rows.find(p=>p.member==='SD SANTOS');assert.equal(p.currentCents,99500);assert.equal(p.historyCents,276100);assert.equal(p.totalCents,375600);
});

test('ranking com Fim igual ao dia da consulta exclui o AC4 de SANTOS até terminar, sem alterar seu estado previsto',()=>{
 const s=f.month(data,'2026-12'),options={startDate:dates[0],endDate:dates[1]},rank=asOf=>f.ranking(s,dates[1],true,{...options,asOf}).rows.find(p=>p.member==='SD SANTOS');
 const ongoing=rank('2026-12-25T22:00:00-03:00');assert.equal(ongoing.totalCents,77100);assert.equal(ongoing.records.length,1);
 const later=rank('2026-12-26T08:00:00-03:00');assert.equal(later.totalCents,176600);assert.equal(later.records.length,2);assert(later.records.every(r=>r.status==='forecast'));
});
