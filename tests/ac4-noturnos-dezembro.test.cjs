const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)],data=JSON.parse(scripts.find(s=>s[1].includes('id="calendar-data"'))[2]),ctx=vm.createContext({window:{}});
for(const n of ['AC4Finance','ServiceChief','ServiceSimulation','ServiceLookup'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${n}=`))[2],ctx);
const {AC4Finance:f,ServiceChief:chief,ServiceSimulation:sim,ServiceLookup:lookup}=ctx.window,plain=x=>JSON.parse(JSON.stringify(x));
const expected=[['2º SGT LUIZ ANTONIO','luiz-antonio',16,[1,3,8,10,16,17,21,23],[2,4],[24,31],[16,17,21,23]],['2º SGT MAURO','mauro',12,[7,9,14,15,22,28,29,30],[1,3],[2],[15,22,29]]];
const sourceKey=(key,day)=>({15:'luiz-antonio',16:'mauro',17:'luiz-antonio',21:'mauro',22:'luiz-antonio',23:'mauro',29:'luiz-antonio'}[day]||key);
const existing=new Set(['ac4-operacional-luiz-antonio-2026-12-01-20h','ac4-operacional-luiz-antonio-2026-12-03-20h']);
const newIds=new Set(expected.flatMap(([,key,,days])=>days.map(day=>`ac4-operacional-${sourceKey(key,day)}-2026-12-${String(day).padStart(2,'0')}-20h`)).filter(id=>!existing.has(id)));

test('plantões noturnos seguem os dias da semana e remanejamentos de 16/17/21/22/23, sem duplicação',()=>{
 const summary=f.month(data,'2026-12',3842000);
 for(const[name,key,ord,days,weekdays,exceptions,moved]of expected){
  const records=summary.serviceRecords.filter(r=>r.member===name&&r.start==='20h00');assert.equal(records.length,days.length);assert.deepEqual(plain(records.map(r=>+r.startDate.slice(8)).sort((a,b)=>a-b)),days);
  for(const r of records){const day=+r.startDate.slice(8),source=data['2026-12'].days.find(d=>d.day===day),member=source.members.filter(m=>m.name===name);assert.equal(member.length,1);assert.equal(member[0].ord,ord);assert(moved.includes(day)||weekdays.includes(new Date(r.startDate+'T00:00:00Z').getUTCDay()));assert(!exceptions.includes(day));assert.equal(r.event.serviceId,`ac4-operacional-${sourceKey(key,day)}-${r.startDate}-20h`);assert.equal(r.start,'20h00');assert.equal(r.end,'08h00');assert.equal(r.endDate,new Date(Date.UTC(2026,11,day+1)).toISOString().slice(0,10));assert.equal(r.minutes,720);assert.equal(r.event.hours,12);assert.equal(r.event.nextDay,true);assert.equal(r.status,'forecast');assert.equal(r.event.executionConfirmed,undefined);assert.equal(r.event.excludeFromSimulation,undefined);assert.equal(r.category,'operational');assert.deepEqual(plain(f.documentInfo(r.event)),({'luiz-antonio-1':{number:'398',sei:'98894440'},'luiz-antonio-3':{number:'411',sei:'99233754'},'luiz-antonio-17':{number:'444',sei:'99915989'},'mauro-21':{number:'447',sei:'99916863'},'mauro-7':{number:'416',sei:'99300737'},'luiz-antonio-8':{number:'417',sei:'99300762'},'mauro-9':{number:'418',sei:'99300792'},'luiz-antonio-10':{number:'430',sei:'99558250'},'mauro-14':{number:'435',sei:'99566165'},'luiz-antonio-15':{number:'436',sei:'99566325'},'mauro-16':{number:'437',sei:'99566364'},'mauro-28':{number:'455',sei:'100168975'},'luiz-antonio-29':{number:'457',sei:'100169231'},'mauro-28':{number:'455',sei:'100168975'},'luiz-antonio-29':{number:'457',sei:'100169231'},'mauro-28':{number:'455',sei:'100168975'},'luiz-antonio-29':{number:'457',sei:'100169231'},'luiz-antonio-22':{number:'450',sei:'100113762'},'mauro-23':{number:'451',sei:'100113792'}}[sourceKey(key,day)+'-'+day]||{number:'',sei:''}));}
 }
 const luiz=lookup.month(data,'2026-12').filter(r=>r.member==='2º SGT LUIZ ANTONIO'&&r.type==='ac4');assert.equal(luiz.length,8);assert.equal(luiz.filter(r=>r.date==='2026-12-06'&&r.start==='08h00'&&r.event.excludeFromSimulation===true).length,0);
});

test('horas individuais, cota, execução e reforços são recalculados pelas regras existentes',()=>{
 const s=f.month(data,'2026-12',3842000),rank=f.ranking(s,'2026-11-28',true,{startDate:'2026-12-01',endDate:'2026-12-31'});
 for(const[name,minutes,total,remaining]of [['2º SGT LUIZ ANTONIO',5760,313800,5760],['2º SGT MAURO',5760,304800,5760]]){const row=rank.rows.find(r=>r.member===name);assert.equal(row.monthlyMinutes,minutes);assert.equal(row.totalCents,total);assert.equal(row.remainingMinutes,remaining);assert.equal(row.monthlyLimitMinutes,11520);}
 assert.equal(s.records.length,90);assert.equal(s.committedCents,3842000);assert.equal(s.forecastCents,3842000);assert.equal(s.executedCents,0);assert.equal(s.remainingCents,0);assert.equal(s.satCents,728000);const plan=sim.plan(data,'2026-12',3842000);assert.equal(plan.addedServices,0);assert.equal(plan.summary.committedCents,0);
});

test('somente 14 inclusões alteram o calendário, preservando todas as jornadas anteriores e os outros meses',()=>{
 const before=structuredClone(data);assert.equal(newIds.size,14);for(const day of before['2026-12'].days){for(const m of day.members)m.events=m.events.filter(e=>!newIds.has(e.serviceId));day.members=day.members.filter(m=>m.events.length||m.badges.length);}
 assert.equal(createHash('sha256').update(JSON.stringify(before)).digest('hex'),'26926aeb4057b19e38acace905518bebe24ac50db4f88a129e7b99840ce9ae79');
 for(const period of ['2026-11','2027-01'])assert.equal(JSON.stringify(f.month(data,period),(key,value)=>key==='ordinal'?undefined:value),JSON.stringify(f.month(before,period),(key,value)=>key==='ordinal'?undefined:value));
 for(const day of data['2026-12'].days){const old=before['2026-12'].days.find(d=>d.day===day.day),date='2026-12-'+String(day.day).padStart(2,'0');assert.deepEqual(plain(chief.select(day)),plain(chief.select(old)));if(day.day===17)assert.equal(chief.select(day).assignments[0].name,'2º SGT WANDERSON');assert.equal(sim.coverage(day,date).resources,sim.coverage(old,date).resources+([8,9,17,21,22,23].includes(day.day)?1:0));}
});
