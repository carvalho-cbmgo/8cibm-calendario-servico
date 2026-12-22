const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),raw=read('calendar-data'),quota=read('ac4-financial-config').monthlyQuotaCents,rotationConfig=read('odd-alcancavel-config'),absences=read('ala-rosters').absences;
const ctx=vm.createContext({window:{}});for(const name of ['AC4Finance','ReachableOfficer','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ReachableOfficer:rotation,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup}=ctx.window;
const data=structuredClone(raw);rotation.apply(data,rotationConfig,absences);
const plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex'),id='ac4-oficial-dia-carvalho-2026-12-19-08h';
const day=(source,n=19)=>source['2026-12'].days.find(d=>d.day===n),member=source=>day(source).members.find(m=>m.name==='ASP OF CARVALHO');
const previous=()=>{const copy=structuredClone(raw);day(copy).members=day(copy).members.filter(m=>m.name!=='ASP OF CARVALHO');return copy;};

test('CARVALHO tem um AC4 de Oficial de Dia em 19/12 08h a 20/12 08h, previsto, 24h e R$995',()=>{
 const m=member(data),s=f.month(data,'2026-12',quota['2026-12']),records=s.records.filter(r=>r.event.serviceId===id);assert.equal(records.length,1);const r=records[0];
 assert.equal(day(data).members.filter(p=>p.name===m.name).length,1);assert.equal(m.ord,3);assert.equal(m.funcao,'Oficial de Dia');assert.equal(m.badges.filter(b=>b.kind==='officer').length,1);
 assert.equal(r.event.funcao,'Oficial de Dia');assert.equal(r.event.observation,'Oficial de Dia');assert.equal(r.category,'operational');assert.equal(r.event.mode,'OPERACIONAL/SOP');
 assert.equal(r.startDate,'2026-12-19');assert.equal(r.endDate,'2026-12-20');assert.equal(r.start,'08h00');assert.equal(r.end,'08h00');assert.equal(r.minutes,1440);assert.equal(r.costCents,99500);
 assert.equal(r.event.hours,24);assert.equal(r.event.nextDay,true);assert.equal(r.status,'forecast');assert.equal(r.event.executionConfirmed,undefined);assert.deepEqual(plain(f.documentInfo(r.event)),{number:'445',sei:'99916265'});
});

test('consulta contém um só plantão pago em 19/12, preservando os ordinários de 18 e 20/12',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>r.member==='ASP OF CARVALHO');
 const paid=rows.filter(r=>r.date==='2026-12-19');assert.equal(paid.length,1);assert.equal(paid[0].type,'ac4');assert.equal(paid[0].minutes,1440);assert.equal(paid[0].commitmentCents,99500);
 for(const n of [18,20]){const d=rows.filter(r=>r.date===`2026-12-${n}`);assert.equal(d.length,1);assert.equal(d[0].type,'ordinary');assert.deepEqual(plain(d[0].labels),['Oficial de Dia']);}
 const rank=f.ranking(f.month(data,'2026-12'),'2026-12-07',true,{startDate:'2026-12-01',endDate:'2026-12-31'}),p=rank.rows.find(p=>p.member==='ASP OF CARVALHO');assert.equal(p.records.length,1);assert.equal(p.totalCents,99500);assert.equal(p.monthlyMinutes,1440);
});

test('cancelamento, AC4 de outra função, jornada parcial ou horários distintos não apagam o ordinário alcançável',()=>{
 const event=structuredClone(member(raw).events[0]);
 for(const [patch,ac4Count]of [[{cancelled:true},0],[{funcao:'Transporte'},1],[{hours:12,end:'20h00',endDate:'2026-12-19',nextDay:false},1],[{start:'07h00',end:'07h00'},1],[{start:'25h00'},1]]){
  const e={...event,...patch},fixture={'2026-12':{days:[{day:19,ala:'DELTA',members:[{name:'ASP OF TESTE',badges:[{kind:'officer',text:'OFICIAL DE DIA'}],notes:[],events:[e]}]}]}};
  const rows=lookup.month(fixture,'2026-12');assert.equal(rows.filter(r=>r.type==='ordinary').length,1);assert.equal(rows.filter(r=>r.type==='ac4').length,ac4Count);if(patch.start==='25h00')assert.equal(rows.find(r=>r.type==='ac4').valid,false);
 }
});

test('dezembro soma R$25802, Operacional R$19592 e saldo R$12618, com cota e SAT preservadas',()=>{
 const s=f.month(data,'2026-12',quota['2026-12']),old=f.month(previous(),'2026-12',quota['2026-12']);
 assert.equal(s.records.length,89);assert.equal(s.serviceRecords.length,88);assert.equal(s.committedCents,3798000);assert.equal(s.operationalCents,3114000);assert.equal(s.satCents,684000);assert.equal(s.remainingCents,44000);
 assert.equal(s.quotaCents,3842000);assert.equal(s.executedCents,0);assert.equal(s.forecastCents,3798000);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);
 assert.equal(s.committedCents-old.committedCents,99500);assert.equal(s.daily.get('2026-12-19').committedCents-old.daily.get('2026-12-19').committedCents,99500);
 assert.equal(s.daily.get('2026-12-20').committedCents,old.daily.get('2026-12-20').committedCents);
 for(const r of old.records){const now=s.records.find(n=>n.key===r.key);assert(now);assert.equal(JSON.stringify(now,(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(r,(k,v)=>k==='ordinal'?undefined:v));}
});

test('Oficial de Dia não integra recursos da ala nem chefia; simulação e designações semanais ficam preservadas',()=>{
 const baseline=previous();rotation.apply(baseline,rotationConfig,absences);
 for(const d of data['2026-12'].days){const before=day(baseline,d.day),date=`2026-12-${String(d.day).padStart(2,'0')}`;assert.deepEqual(plain(sim.coverage(d,date)),plain(sim.coverage(before,date)));assert.deepEqual(plain(chief.select(d)),plain(chief.select(before)));assert.deepEqual(d.confirmation,before.confirmation);}
 assert.equal(sim.coverage(day(data),'2026-12-19').resources,6);assert.equal(chief.select(day(data)).assignments[0].name,'ST PASSOS');
 const plan=sim.plan(data,'2026-12',3842000),before=sim.plan(baseline,'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);for(const[n,d]of plan.days)assert.deepEqual(plain(d),plain(before.days.get(n)));
 const once=JSON.stringify(data);rotation.apply(data,rotationConfig,absences);assert.equal(JSON.stringify(data),once);
});

test('remover somente o novo plantão recupera o calendário anterior e mantém todas as configurações',()=>{
 assert.equal(hash(previous()),'4d215ce4e2b21c80bb24db4880df3d6c5cf407dc31d84507d80734df3f82afbb');
 assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'24da2c14b4c929cb2aa06a1fd5e89130a9aa1220e1e02788ac815c240c319ea8');
 for(const period of ['2026-11','2027-01'])assert.equal(JSON.stringify(f.month(raw,period),(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(f.month(previous(),period),(k,v)=>k==='ordinal'?undefined:v));
});
