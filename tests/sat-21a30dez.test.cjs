const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]);
const data=read('calendar-data'),config=read('ac4-financial-config'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])
 vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window;
const plain=value=>JSON.parse(JSON.stringify(value)),hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
const days=[21,22,23,28,29,30],date=day=>`2026-12-${day}`;
const previous=()=>{const copy=structuredClone(data);for(const day of copy['2026-12'].days)if(days.includes(day.day))delete day.sat;return copy;};
const expected=[];
for(const day of days){
 expected.push([day,'3º SGT ROBERTO','08h00','12h00',4,12000]);
 if(day<=23)expected.push([day,'3º SGT BERTONCELLO','13h00','18h00',5,15000]);
 if(day>=29)expected.push([day,'2º SGT WANDERSON','08h00','18h00',10,30000]);
}
const summary=()=>finance.month(data,'2026-12',config.monthlyQuotaCents['2026-12']);
const additions=()=>summary().records.filter(r=>r.event.serviceId?.startsWith('ac4-sat-21a30dez-'));

test('SAT de 21–23 e 28–30/12 tem 11 AC4/59h/R$1770, todos em Vistoria com horários explícitos',()=>{
 const records=additions();assert.equal(records.length,11);
 assert.equal(records.reduce((n,r)=>n+r.minutes,0),59*60);
 assert.equal(records.reduce((n,r)=>n+r.costCents,0),177000);
 assert.equal(new Set(records.map(r=>r.event.serviceId)).size,11);
 for(const [day,name,start,end,hours,cost]of expected){
  const matches=records.filter(r=>r.startDate===date(day)&&r.member===name);assert.equal(matches.length,1);
  const r=matches[0];assert.equal(r.category,'sat');assert.equal(r.event.mode,'SAT');assert.equal(r.event.activity,'Vistoria');
  assert.equal(r.start,start);assert.equal(r.end,end);assert.equal(r.endDate,date(day));assert.equal(r.minutes,hours*60);assert.equal(r.event.hours,hours);assert.equal(r.costCents,cost);
  assert.equal(r.status,'forecast');assert.equal(r.event.nextDay,false);assert.equal(r.event.executionConfirmed,undefined);
  assert.equal(r.event.document,'OS a definir (não informada)');assert.deepEqual(plain(finance.documentInfo(r.event)),{number:'',sei:''});
 }
});

test('12 ordinários vespertinos ficam separados: ROBERTO na Vistoria e VALÉRIA no Protocolo, sem AC4',()=>{
 const rows=lookup.month(data,'2026-12').filter(r=>days.includes(Number(r.date.slice(8)))&&r.area==='sat');
 assert.equal(rows.filter(r=>r.type==='ordinary').length,12);assert.equal(rows.filter(r=>r.type==='ac4').length,11);
 for(const day of days){
  const sat=data['2026-12'].days.find(d=>d.day===day).sat;assert.equal(sat.ordinaryStatus,'informed');assert.deepEqual(sat.alerts,[]);
  for(const[name,activity]of [['3º SGT ROBERTO','Vistoria'],['3º SGT VALÉRIA','Protocolo']]){
   const m=sat.members.find(m=>m.name===name);assert.deepEqual(m.badges,[{kind:'ord',text:'ORDINÁRIO',hours:5,start:'13h00',end:'18h00',activity}]);
   const matches=rows.filter(r=>r.date===date(day)&&r.member===name&&r.type==='ordinary');assert.equal(matches.length,1);
   assert.equal(matches[0].activity,activity);assert.equal(matches[0].start,'13h00');assert.equal(matches[0].end,'18h00');assert.equal(matches[0].minutes,300);
  }
 }
 assert(!rows.some(r=>r.member==='3º SGT VALÉRIA'&&r.type==='ac4'));
});

test('continuação vespertina de WANDERSON não duplica AC4, horas, custo ou consulta',()=>{
 const rows=lookup.month(data,'2026-12');
 for(const day of [29,30]){
  const sat=data['2026-12'].days.find(d=>d.day===day).sat,m=sat.members.find(m=>m.name==='2º SGT WANDERSON');
  assert.equal(m.events.length,1);assert.equal(m.badges.length,0);
  const records=rows.filter(r=>r.member===m.name&&r.date===date(day)&&r.type==='ac4');assert.equal(records.length,1);assert.equal(records[0].minutes,600);assert.equal(records[0].commitmentCents,30000);
 }
});

test('dezembro passa a R$24087, SAT R$6210 e saldo R$13913, preservando cota, Operacional e execução',()=>{
 const s=summary(),before=finance.month(previous(),'2026-12',3842000);
 assert.equal(s.records.length,73);assert.equal(s.committedCents,2616200);assert.equal(s.satCents,621000);assert.equal(s.remainingCents,1225800);
 assert.equal(s.operationalCents,1995200);assert.equal(s.executedCents,0);assert.equal(s.invalidCount,0);assert.equal(s.duplicateCount,0);
 assert.equal(s.committedCents-before.committedCents,177000);assert.equal(s.operationalCents,before.operationalCents);assert.equal(s.executedCents,before.executedCents);
 assert.deepEqual(config.monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000});
 for(const r of before.records){const now=s.records.find(n=>n.key===r.key);assert(now);assert.equal(JSON.stringify(now,(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(r,(k,v)=>k==='ordinal'?undefined:v));}
 for(const period of ['2026-11','2027-01'])assert.equal(JSON.stringify(finance.month(data,period),(k,v)=>k==='ordinal'?undefined:v),JSON.stringify(finance.month(previous(),period),(k,v)=>k==='ordinal'?undefined:v));
});

test('consulta e ranking consideram os mesmos serviços e horas mensais de cada militar',()=>{
 const rows=lookup.month(data,'2026-12'),rank=finance.ranking(summary(),'2026-12-07',true,{startDate:'2026-12-01',endDate:'2026-12-31'});
 for(const[name,count,hours,cents,ordinary]of [['3º SGT ROBERTO',17,68,216000,20],['3º SGT BERTONCELLO',13,65,205000,0],['2º SGT WANDERSON',7,65,200000,0]]){
  const ac4=rows.filter(r=>r.member===name&&r.type==='ac4'),p=rank.rows.find(r=>r.member===name);assert.equal(ac4.length,count);
  assert.equal(ac4.reduce((n,r)=>n+r.minutes,0),hours*60);assert.equal(ac4.reduce((n,r)=>n+r.commitmentCents,0),cents);
  assert.equal(p.records.length,count);assert.equal(p.totalCents,cents);assert.equal(p.monthlyMinutes,hours*60);
  assert.equal(rows.filter(r=>r.member===name&&r.type==='ordinary'&&r.area==='sat').length,ordinary);
 }
 assert.equal(rows.filter(r=>r.member==='3º SGT VALÉRIA'&&r.type==='ordinary'&&r.area==='sat').length,20);
 const selected=finance.ranking(summary(),'2026-12-07',true,{startDate:'2026-12-21',endDate:'2026-12-30'});
 assert.equal(selected.rows.flatMap(r=>r.records).filter(r=>r.category==='sat').length,11);
});

test('somente a SAT solicitada muda: calendário anterior, configurações, cobertura, chefia, confirmações e simulação são preservados',()=>{
 const before=previous();assert.equal(hash(before),'8a4011a59a5f763b3bd216dbad21c1192d100b8321f654e7d37657440981b5cb');
 assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'af5cff2a275f27fd08bc76ad9db94a6f6f7703d31b0b123cffec211145d5c39c');
 for(const day of data['2026-12'].days){
  const old=before['2026-12'].days.find(d=>d.day===day.day),when=`2026-12-${String(day.day).padStart(2,'0')}`;
  assert.deepEqual(day.confirmation,old.confirmation);assert.deepEqual(plain(simulation.coverage(day,when)),plain(simulation.coverage(old,when)));assert.deepEqual(plain(chief.select(day)),plain(chief.select(old)));
 }
 const plan=simulation.plan(data,'2026-12',3842000),oldPlan=simulation.plan(before,'2026-12',3842000);
 assert.equal(plan.addedServices,19);assert.equal(plan.summary.committedCents,1109700);
 for(const [day,entry]of plan.days)assert.deepEqual(plain(entry),plain(oldPlan.days.get(day)));
});
