const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const previous=()=>{const copy=structuredClone(data);for(const d of copy['2026-12'].days)if(d.day>=10&&d.day<=16)delete d.confirmation;return copy;};

test('01–16/12 ficam confirmados; confirmações anteriores são preservadas e somente 10–16 recebem data 08/12',()=>{
 const confirmed=data['2026-12'].days.filter(d=>d.confirmation?.status==='confirmed');assert.deepEqual(confirmed.map(d=>d.day),Array.from({length:16},(_,i)=>i+1));
 for(const d of confirmed){const date=d.day<=2?'2026-11-28':d.day<=9?'2026-12-04':'2026-12-08';assert.deepEqual(d.confirmation,{status:'confirmed',date,source:'user',scope:'calendar',previousAlerts:[]});}
 assert(data['2026-12'].days.filter(d=>d.day>=17).every(d=>d.confirmation===undefined));assert.equal(data['2026-11'].days.filter(d=>d.confirmation?.status==='confirmed').length,30);
});

test('retirar somente as sete confirmações novas recupera integralmente o calendário anterior',()=>{
 assert.equal(hash(previous()),'b4e18b540dc0aabfebc3b6834a2579619221cb4a935406f17dbb348d9b4d6158');assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'24da2c14b4c929cb2aa06a1fd5e89130a9aa1220e1e02788ac815c240c319ea8');
});

test('confirmar calendário não altera serviços, consulta, horas, valores, chefias, cobertura nem execução',()=>{
 const before=previous();for(const period of Object.keys(data)){assert.equal(JSON.stringify(finance.month(data,period)),JSON.stringify(finance.month(before,period)));assert.equal(JSON.stringify(lookup.month(data,period)),JSON.stringify(lookup.month(before,period)));}
 for(const d of data['2026-12'].days){const prior=before['2026-12'].days.find(day=>day.day===d.day),date=`2026-12-${String(d.day).padStart(2,'0')}`;assert.deepEqual(d.members,prior.members);assert.deepEqual(d.sat,prior.sat);assert.deepEqual(d.coverage,prior.coverage);assert.deepEqual(plain(chief.select(d)),plain(chief.select(prior)));assert.deepEqual(plain(simulation.coverage(d,date)),plain(simulation.coverage(prior,date)));}
 const summary=finance.month(data,'2026-12',3842000);assert.equal(summary.records.length,88);assert.equal(summary.serviceRecords.length,87);assert.equal(summary.committedCents,3762000);assert.equal(summary.remainingCents,80000);assert.equal(summary.forecastCents,3762000);assert.equal(summary.executedCents,0);assert.equal(summary.operationalCents,3078000);assert.equal(summary.satCents,684000);
});

test('dias 01–16 ficam sem reforço em todas as metas; após 16 a simulação continua igual',()=>{
 const before=previous(),source=JSON.stringify(data);for(const target of[4,5,6,7,8]){const plan=simulation.plan(data,'2026-12',3842000,undefined,target),old=simulation.plan(before,'2026-12',3842000,undefined,target);for(let n=1;n<=16;n++){assert.equal(plan.days.get(n).addedServices,0);assert.equal(plan.days.get(n).members.length,0);}for(let n=17;n<=31;n++)assert.deepEqual(plain(plan.days.get(n)),plain(old.days.get(n)));}
 const plan=simulation.plan(data,'2026-12',3842000),old=simulation.plan(before,'2026-12',3842000);assert.equal(plan.addedServices,5);assert.equal(plan.summary.committedCents,192600);assert.equal(old.addedServices,9);assert.equal(old.summary.committedCents-plan.summary.committedCents,144000);assert.equal(plan.days.get(17).addedServices,1);
 assert.equal(finance.month(data,'2026-12').committedCents+plan.summary.committedCents,3954600);assert.equal(3842000-3954600,-112600);assert.equal(JSON.stringify(data),source);
});
