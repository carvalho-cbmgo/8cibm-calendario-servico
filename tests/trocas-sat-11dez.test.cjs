const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const scripts=[...fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
const read=id=>JSON.parse(scripts.find(s=>s[1].includes(`id="${id}"`))[2]),data=read('calendar-data'),ctx=vm.createContext({window:{}});
for(const name of ['AC4Finance','ServiceLookup','ServiceChief','ServiceSimulation'])vm.runInContext(scripts.find(s=>!s[1].includes('application/json')&&s[2].includes(`window.${name}=`))[2],ctx);
const {AC4Finance:f,ServiceLookup:lookup,ServiceChief:chief,ServiceSimulation:sim}=ctx.window,plain=v=>JSON.parse(JSON.stringify(v)),day=(s,n)=>s['2026-12'].days.find(d=>d.day===n),date=n=>`2026-12-${n}`,wanderson='2º SGT WANDERSON',tavares='ST TAVARES',selmo='1º TEN SELMO';
const oldCia=kind=>({kind,text:kind==='pay'?'TS CIA · Pagando':'TS CIA · Dispensado',hours:24,troca:{numero:null,sei:'99241650',dispensa:'2026-12-19',pagamento:'2026-12-18'}});
const removedSat={name:wanderson,ord:17,badges:[],notes:[],events:[{serviceId:'ac4-sat-07a18dez-2026-12-17-wanderson-08h',mode:'SAT',start:'08h00',end:'18h00',nextDay:false,hours:10,observation:'ATIVIDADES TÉCNICAS — SAT',document:'OS nº 421 (SEI 99354841)',status:'planned',activity:'Vistoria',startDate:'2026-12-17',endDate:'2026-12-17'}]};
const previous=()=>{
 const copy=structuredClone(data);delete day(copy,13).sat;
 const oldTavares=day(copy,17).members.find(m=>m.name===tavares);oldTavares.badges=[{kind:'ord',text:'ORDINÁRIO'}];oldTavares.notes=['Ordinário'];
 day(copy,17).members=day(copy,17).members.filter(m=>m.name!==wanderson);day(copy,17).sat.members.unshift(structuredClone(removedSat));
 day(copy,18).members=day(copy,18).members.filter(m=>m.name!==tavares);day(copy,18).members.splice(2,0,{name:wanderson,ord:17,badges:[oldCia('pay')],notes:['TS CIA — Pagando serviço em 18/12, referente à dispensa de 19/12. SEI 99241650'],events:[]});
 const oldWanderson=day(copy,19).members.find(m=>m.name===wanderson);oldWanderson.badges=[oldCia('disp')];oldWanderson.notes=['TS CIA — Dispensado em 19/12; pagamento em 18/12. SEI 99241650'];return copy;
};

test('PDFs de 11/12 geram quatro movimentos TS CIA recíprocos de 24h, seguindo o conteúdo dos documentos',()=>{
 // TAVARES17.pdf contains WANDERSON; WANDERSON19.pdf contains TAVARES.
 for(const [name,ord,sei,disp,pay]of [[wanderson,17,'99712098',19,17],[tavares,7,'99710669',17,18]]){
  const matching=Object.entries(data).flatMap(([period,s])=>s.days.flatMap(d=>d.members.flatMap(m=>m.badges.filter(b=>b.troca?.sei===sei).map(b=>({period,d,m,b})))));assert.equal(matching.length,2);
  for(const [n,kind,ala]of [[disp,'disp',disp===19?'DELTA':'BRAVO'],[pay,'pay',pay===17?'BRAVO':'CHARLIE']]){
   const d=day(data,n),members=d.members.filter(m=>m.name===name);assert.equal(members.length,1);const m=members[0];assert.equal(m.ord,ord);assert.equal(d.ala,ala);assert.equal(m.events.length,0);assert.equal(m.badges.length,1);
   assert.deepEqual(m.badges[0],{kind,text:kind==='pay'?'TS CIA · Pagando':'TS CIA · Dispensado',hours:24,troca:{numero:null,sei,dispensa:date(disp),pagamento:date(pay)}});assert(m.notes.some(n=>n.includes(sei)));
   const rows=lookup.month(data,'2026-12').filter(r=>r.member===name&&r.date===date(n)&&r.type==='ordinary');assert.equal(rows.length,kind==='pay'?1:0);if(kind==='pay'){assert.equal(rows[0].start,'08h00');assert.equal(rows[0].end,'08h00');assert.equal(rows[0].endDate,date(n+1));assert.equal(rows[0].minutes,1440);}
  }
 }
 assert(!JSON.stringify(data).includes('99241650'));assert(!day(data,18).members.some(m=>m.name===wanderson));
});

test('somente as duas TS CIA, a retirada SAT de 17/12 e a inclusão SAT de 13/12 alteram o calendário',()=>{
 assert.equal(createHash('sha256').update(JSON.stringify(previous())).digest('hex'),'504970168239a0f29bb0ff3dae83532dcf3eb1b01a548e80325521bf7776893f');
 const other=scripts.filter(s=>s[1].includes('application/json')&&!s[1].includes('id="calendar-data"')).map(s=>[s[1],s[2].replace(/\r\n/g,'\n')]);
 assert.equal(createHash('sha256').update(JSON.stringify(other)).digest('hex'),'25da3c2d3bc69159134827fe7d965f086a5a445519c0ecea152e41d6c11ed613');
 const before=previous();for(const [period,s]of Object.entries(data))for(const d of s.days)assert.deepEqual(d.confirmation,before[period].days.find(o=>o.day===d.day).confirmation);
 assert.equal(day(data,17).sat.ordinaryStatus,'informed');assert.deepEqual(day(data,17).sat.members,before['2026-12'].days.find(d=>d.day===17).sat.members.filter(m=>m.name!==wanderson));assert.deepEqual(day(data,12),day(before,12));
});

test('SELMO conserva 12/12 e recebe um AC4 SAT em 13/12, 12h/08h–20h/OS438/SEI99631077',()=>{
 const s=f.month(data,'2026-12');for(const n of [12,13]){
  const rows=s.records.filter(r=>r.member===selmo&&r.startDate===date(n));assert.equal(rows.length,1);const r=rows[0];assert.equal(r.event.serviceId,`ac4-analise-projetos-selmo-2026-12-${n}-08h`);assert.equal(r.category,'sat');assert.equal(r.minutes,720);assert.equal(r.costCents,48000);assert.equal(r.status,'forecast');assert.equal(r.start,'08h00');assert.equal(r.end,'20h00');assert.equal(r.endDate,date(n));assert.equal(r.event.activity,'Análise de Projetos');assert.equal(r.event.integrante_operacional,false);assert.deepEqual(plain(f.documentInfo(r.event)),{number:'438',sei:'99631077'});assert.equal(r.event.executionConfirmed,undefined);
 }
 assert.equal(day(data,13).sat.ordinaryStatus,'not-informed');assert.equal(day(data,13).sat.members[0].rg,'2603');assert(!day(data,13).members.some(m=>m.name===selmo));
 const rows=lookup.month(data,'2026-12').filter(r=>r.member===selmo&&['2026-12-12','2026-12-13'].includes(r.date));assert.equal(rows.length,2);assert(rows.every(r=>r.type==='ac4'&&r.minutes===720&&r.costCents===48000));
});

test('dezembro tem variação líquida de R$180: R$28722 previstos/R$6870 SAT e R$9698 disponíveis',()=>{
 const before=previous(),now=f.month(data,'2026-12',3842000),old=f.month(before,'2026-12',3842000);assert.equal(now.committedCents,3842000);assert.equal(now.forecastCents,3842000);assert.equal(now.executedCents,0);assert.equal(now.satCents,728000);assert.equal(now.operationalCents,3114000);assert.equal(now.remainingCents,0);assert.equal(now.committedCents-old.committedCents,18000);assert.equal(now.records.length,90);assert.equal(now.serviceRecords.length,89);assert.equal(now.invalidCount,0);assert.equal(now.duplicateCount,0);
 for(const d of data['2026-12'].days)assert.equal(now.daily.get(date(d.day).replace(/-(\d)$/,'-0$1')).committedCents-old.daily.get(date(d.day).replace(/-(\d)$/,'-0$1')).committedCents,d.day===13?48000:d.day===17?-30000:0);
 const canonical=v=>JSON.stringify(v,(k,x)=>k==='ordinal'?undefined:x);for(const r of old.records.filter(r=>r.event.serviceId!==removedSat.events[0].serviceId))assert.equal(canonical(now.records.find(n=>n.key===r.key)),canonical(r));
 for(const period of ['2026-11','2027-01'])assert.equal(canonical(f.month(data,period)),canonical(f.month(before,period)));assert.deepEqual(read('ac4-financial-config').monthlyQuotaCents,{'2026-11':4584000,'2026-12':3842000,'2027-01':3800000});
});

test('consulta e ranking incluem os três AC4 de SELMO e excluem somente o AC4 SAT retirado de WANDERSON',()=>{
 const s=f.month(data,'2026-12'),options={startDate:'2026-12-01',endDate:'2026-12-31'},rank=f.ranking(s,'2026-12-11',true,options);
 for(const [name,minutes,cents,count]of [[selmo,2100,140000,3],[wanderson,4740,266500,7]]){const r=rank.rows.find(r=>r.member===name);assert(r);assert.equal(r.monthlyMinutes,minutes);assert.equal(r.totalCents,cents);assert.equal(r.records.length,count);assert.equal(r.remainingMinutes,11520-minutes);}
 assert(!f.ranking(s,'2026-12-11',true,{...options,includeOfficers:false}).rows.some(r=>r.member===selmo));assert(!lookup.month(data,'2026-12').some(r=>r.member===wanderson&&r.date==='2026-12-17'&&r.type==='ac4'));
});

test('cobertura das TS CIA anteriores se conserva; chefia de17/12 atribuída expressamente a WANDERSON nas24h',()=>{
 const before=previous();for(const [period,s]of Object.entries(data))for(const d of s.days){const old=before[period].days.find(o=>o.day===d.day),iso=`${period}-${String(d.day).padStart(2,'0')}`;assert.equal(sim.coverage(d,iso).resources,sim.coverage(old,iso).resources);if(iso!=='2026-12-17')assert.deepEqual(plain(chief.select(d)),plain(chief.select(old)));}
 for(const [n,resources,aca]of [[13,6,'ST DA SILVA'],[17,6,'2º SGT WANDERSON'],[18,6,'ST PASSOS'],[19,6,'ST PASSOS']]){assert.equal(sim.coverage(day(data,n),date(n)).resources,resources);assert.deepEqual(plain(chief.select(day(data,n)).assignments),[{name:aca,start:0,end:1440}]);assert.equal(chief.select(day(data,n)).warnings.length,0);}
 for(const period of Object.keys(data))for(const target of [4,5,6,7,8]){const now=sim.plan(data,period,null,f.month(data,period),target),old=sim.plan(before,period,null,f.month(before,period),target);assert.equal(now.addedServices,old.addedServices);assert.equal(now.summary.committedCents,old.summary.committedCents);}
 const p=sim.plan(data,'2026-12',3842000);assert.equal(p.addedServices,0);assert.equal(p.summary.committedCents,0);assert.equal(f.month(data,'2026-12',3842000).remainingCents-p.summary.committedCents,0);
});
