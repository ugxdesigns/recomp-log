// Suggestion engine tests. Run with: npm test
const E=require('./load-engine.cjs');
const H=(date,sets,extra)=>Object.assign({key:date+'_d1',date,deload:false,light:false,rating:null,hurt:false,sets:sets.map(([w,r])=>({w,r,done:true}))},extra||{});
const ex={id:'pull-up',name:'Assisted pull-up',load:'machine',kind:'straight',sets:3,lo:6,hi:10,step:2.5};
const o=(x)=>Object.assign({unit:'kg',step:2.5,fine:2.5,goal:{direction:'lose'},date:'2026-12-30',actual:[]},x||{});
let fails=0; const ok=(c,m,p)=>{ if(!c){fails++; console.log('FAIL',m, JSON.stringify(p&&{tag:p.tag,text:p.text,sets:p.sets.map(s=>s.w+'x'+s.r)}));} else console.log('ok  ',m); };
E.setBodyKg(78);
ok(E.isAssist(ex)&&E.isAssist({load:'assist',name:'Pull-up'})&&!E.isAssist({load:'machine',name:'Leg press'}),'assisted machines are detected');
let p=E.planAssist(ex,[H('2026-12-21',[[40,10],[40,10],[40,10]])],o()); ok(p.sets.every(s=>s.w===37.5)&&p.tag==='up'&&/Every set/.test(p.text),'all sets at top -> 2.5 less help everywhere',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,7],[30,7]])],o()); ok(p.sets.every(s=>s.w===30)&&p.tag==='stay','mid-range -> same help, more reps',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,7],[30,5],[30,3]])],o()); ok(p.sets[0].w===30 && p.sets[2].w>30,'fatigue on set 3 -> more help on set 3 only',p);
p=E.planAssist(ex,[H('2026-12-14',[[20,4],[20,3],[20,3]]),H('2026-12-21',[[20,3],[20,3],[20,2]])],o()); ok(p.sets.every(s=>s.w>20)&&p.label==='More help','way too hard twice -> more help',p);
p=E.planAssist(ex,[],o()); ok(p.tag==='new'&&/Less assistance is harder/.test(p.text),'first time',p);
p=E.planAssist(ex,[H('2026-12-21',[[2.5,10],[2.5,10],[2.5,10]])],o()); ok(p.sets.every(s=>s.w===0)&&/outgrown/.test(p.text),'help reaches 0 -> outgrown the machine',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({deload:true})); ok(p.sets.every(s=>s.w>30)&&p.tag==='deload','deload -> more help',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({light:true})); ok(p.sets.every(s=>s.w>30)&&p.tag==='light','light day -> more help',p);
p=E.planAssist(ex,[H('2026-11-01',[[30,8],[30,8],[30,8]])],o({date:'2026-12-30'})); ok(p.sets.every(s=>s.w>30)&&p.tag==='back','comeback after 2 months -> more help',p);
p=E.planAssist(ex,[H('2026-12-21',[[80,10],[80,10],[80,10]])],o({unit:'lb',step:5,fine:5})); ok(p.sets.every(s=>s.w===75),'lb: 80 lb x10 all -> 75 lb',p);
p=E.planAssist(ex,[H('2026-12-21',[[50,8],[50,10],[40,8]])],o()); ok(p.sets[0].w===50&&p.sets[1].w===47.5&&p.sets[2].w===40,'your real last session',p);
p=E.planAssist(ex,[H('2026-12-21',[[30,8],[30,8],[30,8]])],o({actual:[{w:30,r:3,done:true}]})); ok(p.sets[1].w>30,'today: set 1 way short -> more help on set 2',p);
E.setBodyKg(null);
p=E.planAssist(ex,[H('2026-12-21',[[40,10],[40,10],[40,10]])],o()); ok(p.sets.every(s=>s.w===37.5)&&/weigh-in/.test(p.text),'no body weight: simple rule still lowers help',p);
p=E.planAssist(ex,[H('2026-12-21',[[40,8],[40,8],[40,8]])],o()); ok(p.sets.every(s=>s.w===40),'no body weight: stay',p);
E.setBodyKg(78);
// metric: less help = higher strength
const m1=E.sessionMetric(ex,[{w:50,r:8,u:'kg',done:true}]), m2=E.sessionMetric(ex,[{w:40,r:8,u:'kg',done:true}]);
ok(m2.value>m1.value,'progress: 40 kg help scores higher than 50 kg help');
ok(E.sessionMetric(ex,[{w:78,r:8,u:'kg',done:true}])==null,'progress: help ~ body weight ignored');
// other types still behave
const reg={id:'lp',name:'Leg press',load:'machine',kind:'straight',sets:3,lo:10,hi:12,step:5};
p=E.planSession(reg,[H('2026-12-21',[[100,12],[100,12],[100,12]])],o({step:5,fine:5})); ok(p.sets.every(s=>s.w===105)&&p.tag==='up','normal machine still goes up',p);
const main={id:'sq',name:'Squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:2.5};
p=E.planSession(main,[H('2026-12-21',[[100,7],[90,9],[80,11]])],o()); ok(p.sets[0].w>100&&p.tag==='up','main lift top set at top -> up',p);
const bw={id:'pu',name:'Pull-up',load:'bw',kind:'straight',sets:3,lo:6,hi:10,step:2.5};
p=E.planSession(bw,[H('2026-12-21',[[0,10],[0,10],[0,10]])],o()); ok(p.sets.every(s=>s.w===2.5),'bodyweight all at top -> add 2.5 on a belt',p);
const tm={id:'pl',name:'Plank',load:'time',kind:'straight',sets:3,lo:30,hi:60,step:0};
p=E.planSession(tm,[H('2026-12-21',[[0,60],[0,60],[0,60]])],o({step:0,fine:1})); ok(p.tag==='up'&&/harder|Raise/i.test(p.text),'timed hold at top -> make it harder',p);

{
const sq={id:'sq',name:'Squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:5};
let q=E.planSession(sq,[H('2026-12-24',[[165,8],[165,3],[135,10]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets[1].w<165&&q.sets[1].r>=q.sets[1].lo,'squat back-off way short -> lighter, in range',q);
const bs={id:'bss',name:'Bulgarian split squat',load:'db',kind:'straight',sets:3,lo:8,hi:10,step:5};
q=E.planSession(bs,[H('2026-11-30',[[20,9],[20,9],[20,9]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets.every(x=>x.w===20&&x.r===8)&&/same weight/.test(q.text),'comeback with coarse step keeps 20 lb, fewer reps',q);
q=E.planSession(bs,[H('2026-11-30',[[100,9],[100,9],[100,9]])],o({unit:'lb',step:5,fine:5,date:'2026-12-30'}));
ok(q.sets.every(x=>x.w===90)&&/lighter/.test(q.text),'comeback with fine steps still 10% lighter',q);
}

// ---- Starting weights (first time, from body weight 80 kg) ----
E.setBodyKg(80);
const sq={id:'sq',name:'Barbell back squat',load:'barbell',kind:'main',sets:3,lo:5,hi:7,step:2.5};
p=E.planSession(sq,[],o()); ok(p.sets[0].w===40&&p.label==='Starting guess'&&p.sets[1].w<40,'first squat: 40 kg guess, lighter back-offs',p);
p=E.planSession(sq,[],o({unit:'lb',step:5,fine:5})); ok(p.sets[0].w===85,'first squat in lb: 85 lb',p);
const lat={id:'lr',name:'Dumbbell lateral raise',load:'db',kind:'straight',sets:3,lo:12,hi:15,step:2};
p=E.planSession(lat,[],o({step:2,fine:2})); ok(p.sets.every(x=>x.w===2),'first lateral raise: 2 kg dumbbells',p);
p=E.planSession(sq,[],o({actual:[{w:60,r:5,done:true}]})); ok(p.label!=='Starting guess'&&p.sets[1].w>45,'typed weight wins over the guess (back-offs follow 60 kg)',p);
E.setBodyKg(null);
p=E.planSession(sq,[],o()); ok(p.sets[0].w===30&&/Add a weigh-in/.test(p.text),'no body weight: a light guess (as if 60 kg) that asks for a weigh-in',p);
const fc={id:'fc',name:'Farmer carry',load:'carry',kind:'straight',sets:3,lo:30,hi:40,step:2.5};
p=E.planSession(fc,[],o()); ok(p.sets[0].w===10,'carries get a first guess too (per hand)',p);
E.setBodyKg(80); p=E.planSession({id:'po',name:'Dumbbell pullover',load:'db',kind:'straight',sets:3,lo:10,hi:15,step:2.5},[],o()); ok(p.sets[0].w===7.5,'pullover: one heavier dumbbell',p); E.setBodyKg(null);
const ohp={id:'pu',name:'Push-up',load:'bw',kind:'straight',sets:3,lo:8,hi:20,step:2.5};
ok(E.starterWeight(ohp,'kg',2.5)===null,'bodyweight exercises get no guess');
// ---- Warm-up sets ----
let wu=E.warmupSets(Object.assign({},sq),100,'kg',2.5); ok(wu.length===4&&wu[0].w===20&&wu[0].r===10&&wu[3].w===85,'100 kg squat: bar, 50%, 70%, 85%',{tag:'',text:'',sets:wu});
wu=E.warmupSets(Object.assign({},sq),40,'kg',2.5); ok(wu.length===2&&wu[0].w===20,'light squat: just the bar and one more',{tag:'',text:'',sets:wu});
wu=E.warmupSets({name:'Machine chest press',load:'machine',kind:'main'},60,'kg',2.5); ok(wu.length===2&&wu[0].w===30&&wu[1].w===45,'machine main: 50% and 75%',{tag:'',text:'',sets:wu});
ok(E.warmupSets({name:'Curl',load:'db',kind:'straight'},12,'kg',2).length===0,'no warm-ups for accessories');
E.setBodyKg(78);

// ---- 1.5.0: kettlebells snap to real bells ----
{
const kb={id:'kbs',name:'Kettlebell goblet squat',load:'kb',kind:'straight',sets:3,lo:8,hi:12,step:4};
const ko=x=>o(Object.assign({step:4,fine:2},x||{}));
let q=E.planSession(kb,[H('2026-12-21',[[16,12],[16,12],[16,12]])],ko()); ok(q.sets.every(s=>s.w===20)&&q.tag==='up','kettlebell: all sets at top of range -> next bell (16 -> 20)',q);
q=E.planSession(kb,[H('2026-12-21',[[24,12],[24,12],[24,12]])],ko({step:2})); ok(q.sets.every(s=>s.w===26),'kettlebell: a 2 kg jump from 24 lands on 26',q);
q=E.planSession(kb,[H('2026-12-21',[[28,12],[28,12],[28,12]])],ko({step:2})); ok(q.sets.every(s=>s.w===32),'kettlebell: above 28 the next bell is 32, even with a 2 kg jump',q);
q=E.planSession(kb,[H('2026-12-21',[[16,10],[16,9],[16,8]])],ko()); ok(q.sets.every(s=>s.w===16),'kettlebell: in range -> same bell',q);
q=E.planSession(kb,[H('2026-12-21',[[20,10],[20,10],[20,10]])],ko({deload:true})); ok(q.sets.every(s=>[16,18].indexOf(s.w)!==-1),'kettlebell deload: a lighter real bell',q);
ok(E.snapBell(17,'kg',-1)===16&&E.snapBell(17,'kg',1)===18&&E.snapBell(30,'kg',1)===32&&E.snapBell(33,'lb',-1)===30,'snapBell finds real bells in kg and lb');
E.setBodyKg(80); q=E.planSession(Object.assign({},kb,{name:'Kettlebell swing'}),[],ko()); ok(q.sets[0].w===16&&q.label==='Starting guess','first kettlebell swing: 16 kg guess at 80 kg body weight',q); E.setBodyKg(78);
}
// ---- 1.5.0: bands and intervals ----
{
const band={id:'br',name:'Band row',load:'band',kind:'straight',sets:3,lo:12,hi:20,step:0};
let q=E.planSession(band,[H('2026-12-21',[[0,20],[0,20],[0,20]])],o({step:0,fine:1})); ok(q.tag==='up'&&/stronger band/.test(q.text),'band: every set at top -> stronger band',q);
const hi={id:'bs',name:'Bike sprints',load:'hiit',kind:'straight',sets:1,lo:6,hi:10,on:30,off:60,step:0};
q=E.planSession(hi,[],o({step:0})); ok(q.sets.length===1&&q.sets[0].r===6&&/30 s hard, 60 s easy/.test(q.text),'HIIT first time: bottom of the range, with work and easy times',q);
q=E.planSession(hi,[H('2026-12-21',[[null,7]])],o({step:0})); ok(q.sets[0].r===8&&q.label==='One more round','HIIT: one more round than last time',q);
q=E.planSession(hi,[H('2026-12-21',[[null,10]])],o({step:0})); ok(q.sets[0].r===10&&/harder/.test(q.text),'HIIT: at the top -> push harder, not more rounds',q);
q=E.planSession(hi,[H('2026-12-21',[[null,8]])],o({step:0,deload:true})); ok(q.sets[0].r===5&&q.tag==='deload','HIIT deload: about half the rounds',q);
ok(E.sessionMetric(hi,[{r:9,done:true}]).value===9,'HIIT progress is rounds');
ok(E.guessMuscle(hi)==='cardio','HIIT counts as cardio');
}
// ---- 1.5.0: heart-rate zones ----
{
ok(E.maxHrFor(40)===180&&E.maxHrFor(null,190)===190&&E.maxHrFor(null)===null,'max heart rate: 208 - 0.7 × age, or your own number');
const z2=E.zoneRange(2,180); ok(z2[0]===108&&z2[1]===126,'Zone 2 at max 180 is 108–126 bpm');
ok(E.zoneOf(120,180)===2&&E.zoneOf(170,180)===5&&E.zoneOf(80,180)===0,'zoneOf puts beats into zones');
const t0=1e12, xs=[]; for(let i=0;i<=600;i+=5) xs.push({t:t0+i*1000,bpm:i<300?115:150});
const sm=E.hrSummary(xs,t0,t0+600000,180); ok(sm&&Math.abs(sm.zones[2]-300)<=5&&Math.abs(sm.zones[4]-300)<=10&&sm.max===150,'hrSummary: 5 min in Zone 2, 5 in Zone 4',{tag:'',text:JSON.stringify(sm),sets:[]});
ok(E.hrSummary([],t0,t0+1000,180)===null,'hrSummary: no samples -> nothing');
}
// ---- 1.5.0: plan builder ----
{
let bad=[];
['recomp','muscle','strength','endurance','health'].forEach(g=>[2,3,4,5,6].forEach(d=>['gym','db','kb','bw'].forEach(w=>[30,45,60,75].forEach(m=>['none','z2','hiit','mix'].forEach(c=>{
  const days=E.buildPlan({goal:g,days:d,where:w,mins:m,cardio:c});
  const ids={}; const why=[];
  if(days.length!==d) why.push('days');
  days.forEach(dy=>{ const names={}; dy.ex.forEach(e=>{ if(ids[e.id]) why.push('dup id '+e.id); ids[e.id]=1; if(names[e.name]) why.push('same exercise twice in '+dy.name+': '+e.name); names[e.name]=1;
    if(!E.TYPES[e.load]) why.push('type '+e.load); if(!(e.lo<=e.hi)) why.push('range '+e.name);
    if(w!=='gym'&&['barbell','machine','cable'].indexOf(e.load)!==-1) why.push('gym kit at home: '+e.name);
    if(w==='bw'&&['db','kb','carry'].indexOf(e.load)!==-1) why.push('weights in a bodyweight plan: '+e.name);
    if(w==='db'&&e.load==='kb') why.push('kettlebell in a dumbbell plan'); if(w==='kb'&&e.load==='db') why.push('dumbbell in a kettlebell plan'); });
    const lift=dy.ex.filter(e=>e.load!=='cardio'&&e.load!=='hiit').length; if(lift<3) why.push('too few lifts '+dy.name); });
  if(c==='none'&&days.some(dy=>dy.ex.some(e=>e.load==='cardio'||e.load==='hiit'))) why.push('cardio when none asked');
  if((c==='hiit'||c==='mix')&&!days.some(dy=>dy.ex.some(e=>e.load==='hiit'))) why.push('no HIIT');
  if((c==='z2'||c==='mix')&&!days.some(dy=>dy.ex.some(e=>e.zone===2))) why.push('no Zone 2');
  if(why.length) bad.push(g+'/'+d+'/'+w+'/'+m+'/'+c+': '+why.join(', '));
})))));
ok(!bad.length,'plan builder: all 1,600 combinations give valid plans ('+(bad.slice(0,3).join(' | ')||'none bad')+')');
const st=E.buildPlan({goal:'strength',days:3,where:'gym',mins:60,cardio:'none'}); ok(st[0].ex[0].kind==='main'&&st[0].ex[0].lo===3&&st[0].ex[0].sets===4,'strength plans: main lifts 4 × 3–6');
const en=E.buildPlan({goal:'endurance',days:4,where:'gym',mins:60,cardio:'none'}); ok(en[0].ex.filter(e=>e.kind!=='main').every(e=>e.rest===60),'endurance plans: 60 s rest on accessories');
const t30=E.buildPlan({goal:'recomp',days:4,where:'gym',mins:30,cardio:'none'}), t75=E.buildPlan({goal:'recomp',days:4,where:'gym',mins:75,cardio:'none'}); ok(t30.every(d=>E.dayMinutes(d)<=33)&&t75.every(d=>E.dayMinutes(d)<=78&&E.dayMinutes(d)>=50)&&t30[0].ex.length<t75[0].ex.length,'days fit the time picked (warm-up included): 30 min stays near 30, 75 min near 75');
const a=E.buildPlan({goal:'recomp',days:4,where:'gym',mins:60,cardio:'none'}), b=E.buildPlan({goal:'muscle',days:4,where:'gym',mins:60,cardio:'z2'}); ok(a[0].ex[0].id===b[0].ex[0].id,'rebuilding keeps exercise ids, so history carries over');
ok(/^4 days: Upper A, Lower A, Upper B, Lower B\. About (55|60)(–(60|65))? min each with the warm-up, with 2 Zone 2 walks\.$/.test(E.buildSummary({goal:'recomp',days:4,where:'gym',mins:60,cardio:'z2'})),'summary line reads well');
// comeback ramp and pacing
{ const lp={id:'lp',name:'Leg press',load:'machine',kind:'straight',sets:3,lo:10,hi:12,step:5};
  const h=[H('2026-12-20',[[100,10],[100,10],[100,10]])];
  let q=E.planSession(lp,h,o({step:5,fine:5,ramp:{f:0.8,fewer:1,text:'Back after 30 days off: workout 1 of 3.'}}));
  ok(q.sets.length===2&&q.sets.every(s=>s.w===80&&s.r===10)&&q.tag==='back'&&/workout 1 of 3/.test(q.text),'ramp stage 1: 80% and 1 set fewer',q);
  q=E.planSession(lp,h,o({step:5,fine:5,ramp:{f:0.95,fewer:0,text:'x'}}));
  ok(q.sets.length===3&&q.sets.every(s=>s.w===95),'ramp last stage: 95%',q);
  q=E.planSession(lp,h,o({step:5,fine:5,ramp:null,layoff:20}));
  ok(q.tag!=='back','no ramp from the app: a layoff alone doesn’t ease back again',q);
  q=E.planSession(lp,h,o({step:5,fine:5,pace:true,fewer:1}));
  ok(q.sets.length===2&&q.sets.every(s=>s.w===100)&&q.tag==='hold','pace: same weights, 1 set fewer',q);
}
}
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);

// ---- Plan builder: fewer core sets, no-bench swaps ----
{ const d6=E.buildPlan({goal:'recomp',days:6,where:'gym',mins:75,cardio:'none'}); const core=d6.reduce((a,d)=>a+d.ex.filter(e=>E.muscleOf(e)==='core').reduce((b,e)=>b+e.sets,0),0); ok(core<=15,'6-day plans: core stays around 12 sets a week',core);
  const nb=E.buildPlan({goal:'recomp',days:4,where:'db',mins:60,cardio:'none',bench:false}), names=nb.flatMap(d=>d.ex.map(e=>e.name)).join('|'); ok(!/Incline|Bulgarian|step-up|hip thrust|Seated/i.test(names),'no bench: no incline, Bulgarian, step-up, hip thrust or seated moves',names);
  const wb=E.buildPlan({goal:'recomp',days:4,where:'db',mins:60,cardio:'none'}); ok(/Incline dumbbell press/.test(wb.flatMap(d=>d.ex.map(e=>e.name)).join('|')),'with a bench (the default): incline press stays'); }

// ---- Recovery check ----
{ const D='2027-01-10', back=n=>{const o=[];for(let i=1;i<=n;i++){const x=new Date(D+'T12:00:00');x.setDate(x.getDate()-i);o.push(x.toISOString().slice(0,10));}return o;};
  const fill=(v,n)=>back(n).reduce((m,d)=>(m[d]=v,m),{});
  ok(E.recoveryCheck({},D)===null,'recovery: no data, no check');
  let r=E.recoveryCheck({sleep:Object.assign(fill(450,7),{[D]:440}),rhr:Object.assign(fill(55,30),{[D]:56}),hrv:Object.assign(fill(60,30),{[D]:58})},D);
  ok(r.level==='good','recovery: normal night and heart → good',r);
  r=E.recoveryCheck({sleep:Object.assign(fill(450,7),{[D]:350})},D); ok(r.level==='easy'&&r.flags.sleep===1,'recovery: short night alone → take it easier',r);
  r=E.recoveryCheck({sleep:Object.assign(fill(450,7),{[D]:280}),rhr:Object.assign(fill(55,30),{[D]:64})},D); ok(r.level==='rest','recovery: very short night and high resting HR → rest',r);
  r=E.recoveryCheck({rhr:Object.assign(fill(55,3),{[D]:70})},D); ok(r===null,'recovery: too few days for a heart baseline → no check');
  r=E.recoveryCheck({hrv:Object.assign(fill(60,30),{[D]:42})},D); ok(r.level==='easy'&&r.flags.hrv===2,'recovery: HRV well below normal alone → take it easier',r); }
