const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window,plain=value=>JSON.parse(JSON.stringify(value));
const ordinary=count=>Array.from({length:count},(_,i)=>({name:`ST TESTE ${i+1}`,badges:[{kind:'ord'}],notes:[],events:[]}));
const fixture=(date,members=ordinary(5),extra={})=>{
  const next=new Date(Date.parse(date+'T00:00:00Z')+86400000).toISOString().slice(0,10);
  return {[date.slice(0,7)]:{days:[{day:Number(date.slice(8)),ala:'ALPHA',members,...extra}]},[next.slice(0,7)]:{days:[{day:1,ala:'BRAVO',members:ordinary(6)}]}};
};

test('simulado 30/11 08h–01/12 08h: 16h/R$486 e 8h/R$255 nas respectivas cotas, com a mesma identidade',()=>{
  const source=fixture('2026-11-30'),before=JSON.stringify(source),nov=simulation.plan(source,'2026-11',100000),dec=simulation.plan(source,'2026-12',100000);
  assert.equal(nov.summary.committedCents,48600);assert.equal(nov.summary.remainingCents,51400);assert.equal(nov.outgoingCents,25500);assert.equal(nov.incomingCents,0);
  assert.equal(dec.summary.committedCents,25500);assert.equal(dec.summary.remainingCents,74500);assert.equal(dec.summary.daily.get('2026-12-01').committedCents,25500);assert.equal(dec.incomingCents,25500);assert.equal(dec.outgoingCents,0);
  assert.equal(dec.addedServices,0);assert.equal(dec.days.get(1).members.length,0);assert.equal(dec.summary.serviceRecords.length,0);
  const a=nov.monthTurns.get('2026-11-30'),b=dec.monthTurns.get('2026-12-01');assert.equal(a.length,1);assert.deepEqual(plain(a),plain(b));
  assert.equal(a[0].minutes,1440);assert.equal(a[0].costCents,74100);assert.equal(a[0].event.simulation,true);assert.equal(a[0].event.serviceId,'simulation-2026-11-30-1');
  assert.deepEqual(plain(a[0].parts.map(p=>[p.period,p.minutes,p.costCents])),[['2026-11',960,48600],['2026-12',480,25500]]);
  assert.equal(nov.summary.records[0].key,dec.summary.records[0].key);assert.equal(nov.summary.committedCents+dec.summary.committedCents,74100);assert.equal(JSON.stringify(source),before);
});

test('virada de ano inclui a parcela recebida mesmo com 01/01 confirmado, sem criar vaga ou duplicar recurso',()=>{
  const source=fixture('2026-12-31');source['2027-01'].days[0].confirmation={status:'confirmed'};
  const dec=simulation.plan(source,'2026-12',100000),jan=simulation.plan(source,'2027-01',100000);
  assert.equal(dec.summary.committedCents,48600);assert.equal(dec.outgoingCents,28500);assert.equal(jan.incomingCents,28500);assert.equal(jan.summary.committedCents,28500);assert.equal(jan.summary.remainingCents,71500);
  assert.equal(dec.summary.committedCents+jan.summary.committedCents,77100);assert.equal(jan.days.get(1).addedResources,0);assert.equal(jan.addedServices,0);assert.equal(jan.daysAffected,0);
  assert.deepEqual(plain(dec.monthTurns.get('2026-12-31')),plain(jan.monthTurns.get('2027-01-01')));
});

test('complemento noturno e personalização respeitam a tarifa da noite inicial e repartem 4h/8h',()=>{
  const source=fixture('2026-12-31'),rules={4:{day:5,night:8}},before=JSON.stringify(source);
  const dec=simulation.plan(source,'2026-12',null,undefined,6,rules),jan=simulation.plan(source,'2027-01',null,undefined,6,rules);
  assert.equal(dec.addedServices,3);assert(dec.days.get(31).members.every(m=>m.events[0].hours===12&&m.events[0].start==='20h00'));
  assert.equal(dec.summary.committedCents,3*12600);assert.equal(dec.outgoingCents,3*28500);assert.equal(jan.incomingCents,3*28500);assert.equal(jan.summary.committedCents,3*28500);
  assert(dec.monthTurns.get('2026-12-31').every(r=>r.minutes===720&&r.costCents===41100));
  assert.equal(dec.summary.quotaCents,null);assert.equal(jan.summary.remainingCents,null);
  for(const target of [4,5,6,7,8]){const a=simulation.plan(source,'2026-12',null,undefined,target),b=simulation.plan(source,'2027-01',null,undefined,target);assert.equal(a.outgoingCents,b.incomingCents);assert.equal(a.outgoingCents,Math.max(0,target-5)*28500);}
  assert.equal(JSON.stringify(source),before);
});

test('confirmar o último plantão ou reduzir a meta retira a previsão nos dois meses; sem origem não inventa parcela',()=>{
  const source=fixture('2026-12-31'),before=JSON.stringify(source);
  assert.equal(simulation.plan(source,'2027-01').incomingCents,28500);
  assert.equal(simulation.plan(source,'2027-01',null,undefined,5).incomingCents,0);
  source['2026-12'].days[0].confirmation={status:'confirmed'};
  assert.equal(simulation.plan(source,'2026-12').outgoingCents,0);assert.equal(simulation.plan(source,'2027-01').incomingCents,0);assert.equal(simulation.plan(source,'2027-01').monthTurns.size,0);
  const onlyCurrent=JSON.parse(before);delete onlyCurrent['2026-12'];assert.equal(simulation.plan(onlyCurrent,'2027-01').summary.committedCents,0);
  onlyCurrent['2026-12']={};assert.equal(simulation.plan(onlyCurrent,'2027-01').incomingCents,0);
  const missingLast=JSON.parse(before);missingLast['2026-12'].days[0].day=30;assert.equal(simulation.plan(missingLast,'2027-01').incomingCents,0);
});

test('plantão com horários inválidos não gera previsão de virada e registra o diagnóstico',()=>{
  const source=fixture('2026-12-31',[...ordinary(5),{name:'ST HORARIO INVALIDO',badges:[],events:[{mode:'OPERACIONAL/SOP',hours:12,start:'08h00',end:'26h00',status:'planned'}]}]);
  const dec=simulation.plan(source,'2026-12'),jan=simulation.plan(source,'2027-01');assert.equal(dec.outgoingCents,0);assert.equal(jan.incomingCents,0);assert.equal(jan.monthTurns.size,0);assert(jan.warnings.some(w=>w.includes('2026-12-31')));
});

test('fevereiro bissexto e início às 23h59 conservam todos os minutos e centavos',()=>{
  const leap=fixture('2028-02-29'),feb=simulation.plan(leap,'2028-02'),mar=simulation.plan(leap,'2028-03');
  assert.equal(feb.summary.records[0].minutes,960);assert.equal(mar.summary.records[0].minutes,480);assert.equal(feb.outgoingCents,mar.incomingCents);assert.equal(feb.summary.committedCents+mar.summary.committedCents,74100);
  const minute=fixture('2026-11-30',ordinary(5),{shiftStart:'23h59'}),nov=simulation.plan(minute,'2026-11'),dec=simulation.plan(minute,'2026-12');
  assert.equal(nov.summary.records[0].minutes,1);assert.equal(nov.summary.committedCents,55);assert.equal(dec.summary.records[0].minutes,1439);
  const whole=nov.monthTurns.get('2026-11-30')[0];assert.equal(nov.summary.committedCents+dec.summary.committedCents,whole.costCents);assert.equal(nov.summary.records[0].minutes+dec.summary.records[0].minutes,1440);
});

test('reforço do último plantão que começa exatamente à meia-noite pertence integralmente à próxima cota',()=>{
  const members=ordinary(5);members.push({name:'ST ATE MEIA NOITE',badges:[{kind:'ord',hours:16,start:'08h00',end:'00h00'}],notes:[],events:[]});
  const source=fixture('2026-12-31',members),dec=simulation.plan(source,'2026-12'),jan=simulation.plan(source,'2027-01');
  assert.equal(dec.addedServices,1);assert.equal(dec.summary.committedCents,0);assert.equal(dec.outgoingCents,28500);assert.equal(jan.incomingCents,28500);assert.equal(jan.summary.committedCents,28500);
  const service=dec.monthTurns.get('2026-12-31')[0];assert.equal(service.startDate,'2027-01-01');assert.equal(service.start,'00h00');assert.equal(service.minutes,480);assert.equal(service.parts.length,1);assert.equal(service.parts[0].period,'2027-01');assert.deepEqual(plain(service),plain(jan.monthTurns.get('2027-01-01')[0]));
});

test('simulados não entram nos dados oficiais, consulta, ranking ou documentos e navegação não acumula parcelas',()=>{
  const source=fixture('2026-12-31'),before=JSON.stringify(source),first=simulation.plan(source,'2027-01');
  assert.equal(finance.month(source,'2027-01').committedCents,0);assert.equal(lookup.month(source,'2027-01').filter(r=>r.type==='ac4').length,0);assert.equal(finance.ranking(first.summary,'2027-01-31').recordCount,0);assert.equal(finance.monthTurn(first.summary,'2027-01-01').length,0);
  for(let i=0;i<3;i++){simulation.plan(source,'2026-12');assert.equal(simulation.plan(source,'2027-01').summary.committedCents,28500);}
  assert.equal(JSON.stringify(source),before);
});

test('cadastro vigente: dezembro confirmado não gera reforços nem repassa parcela virtual a janeiro; AC4 reais são preservados',()=>{
  const source=read('calendar-data'),before=JSON.stringify(source),dec=simulation.plan(source,'2026-12',3842000),jan=simulation.plan(source,'2027-01');
  assert.equal(dec.summary.committedCents,0);assert.equal(dec.outgoingCents,0);assert.equal(dec.incomingCents,0);assert.equal(dec.addedServices,0);
  assert.equal(jan.summary.committedCents,1266900);assert.equal(jan.incomingCents,0);assert.equal(jan.addedServices,15);assert.equal(jan.summary.quotaCents,null);assert.equal(jan.summary.remainingCents,null);
  assert.equal(finance.month(source,'2026-12',3842000).committedCents,3842000);assert.equal(finance.month(source,'2027-01').committedCents,1933600);assert.equal(JSON.stringify(source),before);
});
