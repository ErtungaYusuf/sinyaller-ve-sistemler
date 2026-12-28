(function(){
const N=v=>(Math.abs(v)<.005?0:v).toFixed(2).replace('.',',').replace('-','−');
// Basit çizim: veri koordinatlarını SVG'ye çevirir
function plot(o){const W=400,H=o.h||150,P=14,B=24,sx=v=>P+(v-o.x0)/(o.x1-o.x0)*(W-2*P),sy=v=>H-B-(v-o.y0)/(o.y1-o.y0)*(H-B-P);
 const path=(p)=>p.map((q,i)=>(i?'L':'M')+sx(q[0]).toFixed(1)+' '+sy(q[1]).toFixed(1)).join('');
 let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label}"><path d="M${P} ${sy(0)}H${W-P}M${sx(0)} ${P}V${H-B}" stroke="var(--line)" stroke-width="1.5"/>`;
 for(const v of o.ticks)s+=`<text x="${sx(v)}" y="${H-5}" text-anchor="middle">${String(v).replace('-','−').replace('.',',')}</text>`;
 for(const f of o.fills||[])if(f.length)s+=`<path d="${path([[f[0][0],0],...f,[f[f.length-1][0],0]])}Z" fill="var(--y)" opacity=".35"/>`;
 for(const l of o.lines)s+=`<path d="${path(l.p)}" fill="none" stroke="var(--${l.c})" stroke-width="${l.w||3}" stroke-linejoin="round"${l.d?' stroke-dasharray="5 5"':''}/>`;
 for(const d of o.dots||[])s+=`<circle cx="${sx(d[0])}" cy="${sy(d[1])}" r="5.5" fill="var(--y)"/>`;
 return s+'</svg>'}
const samp=(f,a,b,n=800)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[t,f(t)]});
const slider=(id,l,a,b,v,st)=>`<label for="${id}"><span id="${id}-l">${l}</span><input type="range" id="${id}" min="${a}" max="${b}" step="${st}" value="${v}"></label>`;
const W={};
W.konv=el=>{
 const D={kutu:{n:'Kutu ∗ kutu',x:t=>t>=0&&t<3?2:0,h:t=>t>=0&&t<1?1:0,ym:2.4},rampa:{n:'Kutu ∗ rampa',x:t=>t>=0&&t<2?1:0,h:t=>t>=0&&t<1?t:0,ym:1.2},ustel:{n:'Kutu ∗ sönen üstel',x:t=>t>=0&&t<2?1:0,h:t=>t>=0?Math.exp(-1.5*t):0,ym:1.2}};
 let k='kutu',t=1.2;const A=-2,B=6,n=1600,d=(B-A)/n;
 const y=(s,T)=>{let r=0;for(let i=0;i<n;i++){const u=A+(i+.5)*d;r+=s.x(u)*s.h(T-u)}return r*d};
 let cv;
 el.innerHTML=`<h4>Pencereyi kendin kaydır</h4><p>Üstte <span class="cx">x(τ)</span> sabit durur, çevrilmiş <span class="ch">h(t−τ)</span> kayar. Boyalı alan (çarpımın alanı) alttaki <span class="cy">y(t)</span> noktasının yüksekliğidir.</p><div class="seg">${Object.keys(D).map(q=>`<button type="button" data-k="${q}">${D[q].n}</button>`).join('')}</div><div class="g"></div>${slider('kt','',-1,5,t,.05)}<output for="kt"></output>`;
 const draw=()=>{const s=D[k];el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
  const v=y(s,t);el.querySelector('.g').innerHTML=plot({label:'x ve kayan h',x0:A,x1:B,y0:0,y1:s.ym,ticks:[-1,0,1,2,3,4,5],fills:[samp(u=>s.x(u)*s.h(t-u),A,B)],lines:[{c:'x',p:samp(s.x,A,B)},{c:'h',p:samp(u=>s.h(t-u),A,B)}]})+plot({label:'çıkış y',h:140,x0:A,x1:B,y0:0,y1:s.ym,ticks:[-1,0,1,2,3,4,5],lines:[{c:'line',w:2,p:cv},{c:'y',p:cv.filter(q=>q[0]<=t)}],dots:[[t,v]]});
  document.getElementById('kt-l').textContent='t = '+N(t);el.querySelector('output').textContent='y('+N(t)+') = '+N(v)};
 const set=q=>{k=q;cv=samp(T=>y(D[k],T),A,B,160);draw()};
 el.addEventListener('click',e=>{if(e.target.dataset.k)set(e.target.dataset.k)});el.querySelector('input').addEventListener('input',e=>{t=+e.target.value;draw()});set(k)};
W.sinc=el=>{let T=2;
 el.innerHTML=`<h4>Darbeyi daralt, spektrumu izle</h4><div class="g"></div>${slider('st','',.5,5,T,.1)}<output for="st"></output>`;
 const draw=()=>{el.querySelector('.g').innerHTML='<p class="cx">Zaman: rect(t/τ)</p>'+plot({label:'darbe',h:110,x0:-4,x1:4,y0:0,y1:1.2,ticks:[-3,-2,-1,0,1,2,3],lines:[{c:'x',p:[[-4,0],[-T/2,0],[-T/2,1],[T/2,1],[T/2,0],[4,0]]}]})+'<p class="cy">Frekans: X(ω)</p>'+plot({label:'spektrum',h:170,x0:-20,x1:20,y0:-1.2,y1:5.2,ticks:[-15,-10,-5,0,5,10,15],lines:[{c:'y',p:samp(w=>Math.abs(w)<1e-9?T:2*Math.sin(w*T/2)/w,-20,20)}],dots:[[2*Math.PI/T,0],[-2*Math.PI/T,0]]});
  document.getElementById('st-l').textContent='τ = '+N(T);el.querySelector('output').textContent='Tepe X(0) = '+N(T)+', ilk sıfır ω = 2π/τ = '+N(2*Math.PI/T)};
 el.querySelector('input').addEventListener('input',e=>{T=+e.target.value;draw()});draw()};
W.donusum=el=>{let a=1,b=0;const x=t=>t>=0&&t<=2?t:0;
 el.innerHTML=`<h4>x(at+b) ile oyna</h4><p>Soluk çizgi <span class="cx">x(t)</span>, kalın çizgi x(at+b). Aşağıdaki örneği görmek için a = −2, b = 4 yap.</p><div class="g"></div>${slider('da','',-3,3,a,.5)}${slider('db','',-4,4,b,.5)}<output></output>`;
 const draw=()=>{el.querySelector('.g').innerHTML=plot({label:'dönüştürülmüş sinyal',x0:-6,x1:6,y0:0,y1:2.4,ticks:[-6,-4,-2,0,2,4,6],lines:[{c:'mut',w:2,d:1,p:samp(x,-6,6,1200)},{c:'x',p:samp(t=>x(a*t+b),-6,6,1200)}]});
  document.getElementById('da-l').textContent='a = '+N(a);document.getElementById('db-l').textContent='b = '+N(b);
  let m;if(a===0)m='a = 0: zaman durdu, çıkış hep x(b) = '+N(x(b));else{const p=[-b/a,(2-b)/a].sort((q,r)=>q-r);m='Sinyalin aralığı: ['+N(p[0])+' ; '+N(p[1])+']'}el.querySelector('output').textContent=m};
 el.querySelector('#da').addEventListener('input',e=>{a=+e.target.value;draw()});el.querySelector('#db').addEventListener('input',e=>{b=+e.target.value;draw()});draw()};
document.querySelectorAll('[data-w]').forEach(e=>W[e.dataset.w](e));
const td=document.querySelector('.toc details'),mq=matchMedia('(min-width:64rem)');
if(td){const f=()=>{td.open=mq.matches};f();mq.addEventListener('change',f);td.addEventListener('click',e=>{if(e.target.tagName==='A'&&!mq.matches)td.open=false})}
addEventListener('beforeprint',()=>document.querySelectorAll('details').forEach(d=>d.open=true));
})();
