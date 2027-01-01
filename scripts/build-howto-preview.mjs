// Builds a self-contained preview page of the how-to figures (for review before they go into the app).
// node scripts/build-howto-preview.mjs  ->  .dev/howto-preview.html
import fs from 'fs';
const js = ['figure', 'moves', 'moves2', 'resolve', 'grips'].map(f => fs.readFileSync('src/js/howto/' + f + '.js', 'utf8')).join('\n');
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Recomp Log · How-to figures</title>
<style>
:root{--bg:#f4f5f7;--card:#fff;--ink:#1d2127;--mut:#5d6470;--line:#e3e5e9;--chip:#eef0f3;--ac:#1f56c3}
:root.dark{--bg:#121316;--card:#1f1f1f;--ink:#ececec;--mut:#a3a8b0;--line:#2f3136;--chip:#2a2c31}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
header{padding:18px 16px 8px;max-width:980px;margin:0 auto}h1{font-size:20px;margin:0 0 4px;font-weight:600}
.sub{color:var(--mut);font-size:13px;margin:0}
.bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:12px 0 0}
.sw{width:28px;height:28px;border-radius:50%;border:0;cursor:pointer}.sw[aria-pressed=true]{outline:2px solid var(--ink);outline-offset:2px}
.tg{margin-left:auto;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}
main{max-width:980px;margin:0 auto;padding:8px 16px 40px}
.detail{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;max-width:420px;margin:8px auto 18px}
.dh{display:flex;align-items:center;justify-content:space-between;gap:8px}.dh b{font-size:16px}
.x{border:0;background:none;color:var(--ink);font-size:22px;line-height:1;cursor:pointer;padding:4px 8px}
.cue{text-align:center;color:var(--mut);font-size:14px;min-height:21px;margin:2px 0 6px}
.chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:26px}
.chip{font-size:12px;padding:3px 10px;border-radius:999px;background:var(--chip);color:var(--mut)}
.dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:5px;vertical-align:0}
.dots{display:flex;justify-content:center;gap:12px;margin:10px 0 4px}
.dots button{width:11px;height:11px;border-radius:50%;border:1.5px solid var(--mut);background:transparent;padding:0;cursor:pointer}
.dots button[aria-current=true]{background:var(--ink);border-color:var(--ink)}
.nav{display:flex;justify-content:space-between;margin-top:8px}.nav button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:8px 14px;font:inherit;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.tile{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px 6px 8px;cursor:pointer;text-align:left;color:var(--ink);font:inherit}
.tile[aria-current=true]{outline:2px solid var(--ac)}.tile span{display:block;font-size:12.5px;padding:0 4px;line-height:1.3}
.tile small{display:block;font-size:11px;color:var(--mut);padding:2px 4px 0}
h2{font-size:14px;color:var(--mut);font-weight:600;margin:18px 0 8px}
svg{display:block;width:100%;height:auto}
</style></head><body>
<header><h1>How-to figures · all exercises</h1><p class="sub">Every exercise in the library. Tap one to open its card: motion, then grip. Colour follows the app theme.</p>
<div class="bar" id="sws"></div></header>
<main>
<section class="detail" aria-live="polite">
<div class="dh"><b id="name"></b><button class="x" aria-label="Close" type="button">×</button></div>
<div id="s1"><svg id="fig" role="img"></svg><p class="cue" id="cue"></p><div class="chips" id="mus"></div></div>
<div id="s2" hidden><svg id="grip" role="img"></svg><div class="chips" id="gch"></div></div>
<div class="dots"><button type="button" data-d="1" aria-label="Motion" aria-current="true"></button><button type="button" data-d="2" aria-label="Grip" aria-current="false"></button></div>
<div class="nav"><button type="button" id="prev">‹ Previous</button><button type="button" id="next">Next ›</button></div>
</section>
<div id="groups"></div>
</main>
<script>${js}</script>
<script>
const TH={Blue:['#1f56c3','#7ea4ff'],Indigo:['#2c4a78','#a9c0e4'],Burgundy:['#8c1d3a','#f3a0b7'],Orange:['#a94405','#ffa970'],Emerald:['#0f7a55','#62d6a6'],Black:['#1d1d1f','#f2f2f2']};
let theme='Blue',dark=matchMedia('(prefers-color-scheme: dark)').matches,cur=0,stop=null,slide=1;
const M=HowToMoves,keys=Object.keys(M),F=HowToFigure,G=HowToGrip;

const opts=()=>({accent:TH[theme][dark?1:0],dark});
const NSv='http://www.w3.org/2000/svg';
function tiles(){const host=document.getElementById('groups');host.innerHTML='';[['Batch 1',0,40],['Batches 2–4',40,keys.length]].forEach(([g,a,b])=>{const h=document.createElement('h2');h.textContent=g+' ('+(b-a)+')';host.appendChild(h);const grid=document.createElement('div');grid.className='grid';host.appendChild(grid);keys.slice(a,b).forEach((k,i)=>{const idx=a+i,bt=document.createElement('button');bt.type='button';bt.className='tile';bt.dataset.i=idx;const s=document.createElementNS(NSv,'svg');bt.appendChild(s);grid.appendChild(bt);F.render(s,M[k],1,Object.assign(opts(),{ghosts:false}));const sp=document.createElement('span');sp.textContent=M[k].name;bt.appendChild(sp);const sm=document.createElement('small');sm.textContent=M[k].viewName||(M[k].view==='front'?'Front view':'Side view');bt.appendChild(sm);bt.onclick=()=>{open(idx);window.scrollTo({top:0,behavior:'smooth'})}})})}
function open(i){cur=(i+keys.length)%keys.length;const mv=M[keys[cur]];document.getElementById('name').textContent='How to · '+mv.name;if(stop)stop();
stop=F.play(document.getElementById('fig'),mv,opts(),c=>{document.getElementById('cue').textContent=c});
const ac=TH[theme][dark?1:0];document.getElementById('mus').innerHTML=(mv.mus.primary||[]).map(m=>'<span class="chip"><span class="dot" style="background:'+ac+';opacity:.7"></span>'+F.MUSCLE_NAMES[m]+'</span>').join('')+(mv.mus.secondary||[]).map(m=>'<span class="chip"><span class="dot" style="background:'+ac+';opacity:.3"></span>'+F.MUSCLE_NAMES[m]+'</span>').join('');
document.querySelector('.dots').hidden=!mv.grip;if(!mv.grip&&slide===2)slide=1;if(mv.grip){const ch=G.draw(document.getElementById('grip'),mv.grip,opts());document.getElementById('gch').innerHTML=ch.map(c=>'<span class="chip">'+c+'</span>').join('');}
document.querySelectorAll('.tile').forEach(t=>t.setAttribute('aria-current',String(+t.dataset.i===cur)));show(slide)}
function show(n){slide=n;document.getElementById('s1').hidden=n!==1;document.getElementById('s2').hidden=n!==2;document.querySelectorAll('[data-d]').forEach(d=>d.setAttribute('aria-current',String(+d.dataset.d===n)))}
document.querySelectorAll('[data-d]').forEach(d=>d.onclick=()=>show(+d.dataset.d));
document.getElementById('prev').onclick=()=>open(cur-1);document.getElementById('next').onclick=()=>open(cur+1);
document.querySelector('.x').onclick=()=>show(1);
let sx=null;const det=document.querySelector('.detail');det.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});det.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>50)show(dx<0?2:1);sx=null});
const sws=document.getElementById('sws');Object.keys(TH).forEach(n=>{const b=document.createElement('button');b.type='button';b.className='sw';b.style.background=TH[n][0];b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',String(n===theme));b.onclick=()=>{theme=n;[...sws.querySelectorAll('.sw')].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));apply()};sws.appendChild(b)});
const tg=document.createElement('button');tg.className='tg';tg.type='button';sws.appendChild(tg);tg.onclick=()=>{dark=!dark;apply()};
function apply(){document.documentElement.classList.toggle('dark',dark);document.documentElement.style.setProperty('--ac',TH[theme][dark?1:0]);tg.textContent=dark?'Light mode':'Dark mode';tiles();open(cur)}
apply();
</script></body></html>`;
fs.mkdirSync('.dev', { recursive: true });
fs.writeFileSync('.dev/howto-preview.html', html);
console.log('wrote .dev/howto-preview.html', Math.round(html.length / 1024) + ' KB');
