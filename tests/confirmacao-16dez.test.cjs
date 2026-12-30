const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:finance,ServiceChief:chief,ServiceSimulation:simulation,ServiceLookup:lookup}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const previous=()=>{const copy=structuredClone(data);for(const d of copy['2026-12'].days)if(d.day>=17)delete d.confirmation;return copy;};

test('todos os 31 dias de dezembro ficam confirmados; somente 17–31 recebem a data 22/12',()=>{
 const confirmed=data['2026-12'].days.filter(d=>d.confirmation?.status==='confirmed');assert.deepEqual(confirmed.map(d=>d.day),Array.from({length:31},(_,i)=>i+1));
 for(const d of confirmed){const date=d.day<=2?'2026-11-28':d.day<=9?'2026-12-04':d.day<=16?'2026-12-08':'2026-12-22';assert.deepEqual(d.confirmation,{status:'confirmed',date,source:'user',scope:'calendar',previousAlerts:[]});}
 assert.equal(data['2026-11'].days.filter(d=>d.confirmation?.status==='confirmed').length,30);assert.deepEqual(data['2027-01'].days.filter(d=>d.confirmation?.status==='confirmed').map(d=>d.day),Array.from({length:13},(_,i)=>i+1));
});

test('retirar somente as quinze confirmações novas recupera integralmente o calendário anterior',()=>{
 assert.equal(hash(previous()),'fdc5670b9017084b88a314a6c7383be51d0e4faa300ce7b61e70e4039fdc1c05');assert.equal(hash(scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')])),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
});

test('confirmar calendário não altera serviços, consulta, horas, valores, chefias, cobertura nem execução',()=>{
 const before=previous();for(const period of Object.keys(data)){assert.equal(JSON.stringify(finance.month(data,period)),JSON.stringify(finance.month(before,period)));assert.equal(JSON.stringify(lookup.month(data,period)),JSON.stringify(lookup.month(before,period)));}
 for(const d of data['2026-12'].days){const prior=before['2026-12'].days.find(day=>day.day===d.day),date=`2026-12-${String(d.day).padStart(2,'0')}`;assert.deepEqual(d.members,prior.members);assert.deepEqual(d.sat,prior.sat);assert.deepEqual(d.coverage,prior.coverage);assert.deepEqual(plain(chief.select(d)),plain(chief.select(prior)));assert.deepEqual(plain(simulation.coverage(d,date)),plain(simulation.coverage(prior,date)));}
 const summary=finance.month(data,'2026-12',3842000);assert.equal(summary.records.length,90);assert.equal(summary.serviceRecords.length,89);assert.equal(summary.committedCents,3842000);assert.equal(summary.remainingCents,0);assert.equal(summary.forecastCents,3842000);assert.equal(summary.executedCents,0);assert.equal(summary.operationalCents,3114000);assert.equal(summary.satCents,728000);
});

test('os 31 dias ficam sem reforço em todas as metas e janeiro deixa de receber a parcela virtual de dezembro',()=>{
 const before=previous(),source=JSON.stringify(data);for(const target of[4,5,6,7,8]){const plan=simulation.plan(data,'2026-12',3842000,undefined,target);for(let n=1;n<=31;n++){assert.equal(plan.days.get(n).addedServices,0);assert.equal(plan.days.get(n).members.length,0);}assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);assert.equal(plan.outgoingCents,0);}
 const plan=simulation.plan(data,'2026-12',3842000),old=simulation.plan(before,'2026-12',3842000),jan=simulation.plan(data,'2027-01'),priorJan=simulation.plan(before,'2027-01');assert.equal(old.addedServices,4);assert.equal(old.summary.committedCents,156600);assert.equal(old.outgoingCents,28500);assert.equal(jan.incomingCents,0);assert.equal(priorJan.incomingCents,28500);assert.equal(jan.addedServices,priorJan.addedServices);assert.equal(jan.summary.committedCents,1266900);assert.equal(priorJan.summary.committedCents-jan.summary.committedCents,28500);for(const[n,d]of jan.days)assert.deepEqual(plain(d.members),plain(priorJan.days.get(n).members));
 assert.equal(finance.month(data,'2026-12').committedCents+plan.summary.committedCents,3842000);assert.equal(3842000-3842000,0);assert.equal(JSON.stringify(data),source);
});
