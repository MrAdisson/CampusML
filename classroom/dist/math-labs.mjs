import {fmt,slider,curve,gradientStudio} from './math-studio.mjs';
import {seeded} from './agent.mjs';

export const bowl=x=>x*x;
export function slopeAt(a,h){return (bowl(a+h)-bowl(a))/h;}
export function secantLab(root){
  root.innerHTML=`${slider('abscisse','Position a',-1.5,1.5,.05,1)}${slider('intervalle','Écart h',.01,1,.01,.8)}
    <div class="function-graph" data-plot></div><div class="plot-key"><span>● Point de départ</span><span>◆ Point déplacé</span><span>Pointillés orange · tangente</span></div>
    <div class="button-row"><button class="soft" data-half>Diviser h par deux</button></div><p class="live-calculation" aria-live="polite"></p>`;
  const position=root.querySelector('#abscisse'),gap=root.querySelector('#intervalle');
  function draw(){
    const a=+position.value,h=+gap.value,b=a+h,s=slopeAt(a,h);
    for(const input of [position,gap])input.parentElement.querySelector('output').value=fmt(+input.value);
    const px=x=>36+(x+2)*75, py=y=>151-y*18;
    const points=Array.from({length:101},(_,i)=>{const x=-2+4.5*i/100;return [px(x),py(bowl(x))].join(',');}).join(' ');
    const line=(x1,y1,x2,y2,attrs)=>`<line x1="${px(x1)}" y1="${py(y1)}" x2="${px(x2)}" y2="${py(y2)}" ${attrs}/>`;
    root.querySelector('[data-plot]').innerHTML=`<svg viewBox="0 0 405 182" role="img" aria-label="Parabole, sécante entre a et a+h, et tangente en a"><defs><clipPath id="slope-window"><rect x="34" y="12" width="342" height="142"/></clipPath></defs><g clip-path="url(#slope-window)"><path d="M36 151h337M186 13v138" stroke="#b3c9b9"/>
      <polyline points="${points}" fill="none" stroke="#35795a" stroke-width="2.8"/>
      ${line(-2,bowl(a)+2*a*(-2-a),2.5,bowl(a)+2*a*(2.5-a),'stroke="#ae652f" stroke-dasharray="5 4" stroke-width="2"')}
      ${line(-2,bowl(a)+s*(-2-a),2.5,bowl(a)+s*(2.5-a),'stroke="#526992" stroke-width="1.7"')}
      <path d="M${px(a)} ${py(bowl(a))}H${px(b)}V${py(bowl(b))}" stroke="#536f79" fill="none" stroke-dasharray="2 2"/>
      <circle cx="${px(a)}" cy="${py(bowl(a))}" r="4" fill="#276b4f"/><path d="M${px(b)} ${py(bowl(b))-4}l4 4-4 4-4-4z" fill="#526992"/></g>
      <g class="plot-text"><text x="5" y="18">f(x)</text><text x="381" y="156">x</text><text x="31" y="173">−2</text><text x="359" y="173">2,5</text></g></svg>`;
    root.querySelector('.live-calculation').textContent=`De ${fmt(a)} à ${fmt(b)}, Δx = ${fmt(h)} et Δf = ${fmt(bowl(b)-bowl(a))}. Pente sécante = Δf / Δx = ${fmt(s)}. Pente tangente = 2a = ${fmt(2*a)}. Écart entre les pentes = ${fmt(s-2*a)}.`;
    root.querySelector('[data-half]').disabled=h<=.01;
  }
  position.oninput=gap.oninput=draw;
  root.querySelector('[data-half]').onclick=()=>{gap.value=Math.max(.01,Number(gap.value)/2);draw();};draw();
}

export function distributionLab(root){
  root.innerHTML=`${slider('amplitude','Amplitude du bruit a',0,4,.25,2)}${slider('tail','Probabilité totale des deux extrêmes p',0,1,.05,.5)}
    <p>Un capteur vise 10. Les lectures possibles sont 10 − a, 10 et 10 + a, avec des probabilités p/2, 1 − p et p/2.</p>
    <div class="button-row"><button class="primary" data-n="1">Une mesure</button><button class="soft" data-n="100">100 mesures</button><button class="soft" data-reset>Rejouer les tirages</button></div>
    <div data-histogram></div><p class="live-calculation" aria-live="polite"></p>`;
  let counts,random;
  const amp=root.querySelector('#amplitude'),tail=root.querySelector('#tail');
  function reset(){counts=[0,0,0];random=seeded(92);draw();}
  function draw(){
    const a=+amp.value,p=+tail.value,prob=[p/2,1-p,p/2],values=[10-a,10,10+a],n=counts.reduce((s,v)=>s+v,0);
    for(const input of [amp,tail])input.parentElement.querySelector('output').value=fmt(+input.value);
    root.querySelector('[data-histogram]').innerHTML=`<table><thead><tr><th>Issue</th><th>Probabilité</th><th>Fréquence observée</th></tr></thead><tbody>${values.map((v,i)=>`<tr><th>${['Basse','Centrale','Haute'][i]} · ${fmt(v)}</th><td>${fmt(100*prob[i])} %</td><td><meter aria-label="Fréquence observée" min="0" max="1" value="${n?counts[i]/n:0}"></meter> ${n?fmt(100*counts[i]/n)+' %':'—'}</td></tr>`).join('')}</tbody></table>`;
    const mean=n?values.reduce((s,v,i)=>s+v*counts[i],0)/n:0;
    const variance=n?values.reduce((s,v,i)=>s+counts[i]*(v-mean)**2,0)/n:0;
    root.querySelector('.live-calculation').textContent=`Modèle : E[X] = 10, Var(X) = p × a² = ${fmt(p*a*a)}. ${n?n+' mesures · moyenne '+fmt(mean)+' · variance empirique (diviseur n) '+fmt(variance)+'.':'Tire quelques mesures pour confronter la prévision aux observations.'}`;
  }
  amp.oninput=tail.oninput=reset;
  root.querySelectorAll('[data-n]').forEach(button=>button.onclick=()=>{
    for(let i=0;i<+button.dataset.n;i++){const u=random(),p=+tail.value;counts[u<p/2?0:u<1-p/2?1:2]++;}
    draw();
  });
  root.querySelector('[data-reset]').onclick=reset;reset();
}

export function vectorLab(root){
  root.innerHTML=`${slider('vx','Composante horizontale x₁',-2,2,.1,1)}${slider('vy','Composante verticale x₂',-2,2,.1,1)}
    <label class="control-label">Transformation A<select><option value="scale">Étirer horizontalement</option><option value="turn">Tourner de 90°</option><option value="shear">Cisailler</option></select></label>
    <div class="function-graph" data-vector></div><p class="live-calculation" aria-live="polite"></p>`;
  const matrices={scale:[[2,0],[0,1]],turn:[[0,-1],[1,0]],shear:[[1,1],[0,1]]};
  const fields=[...root.querySelectorAll('input')],select=root.querySelector('select');
  function draw(){
    const [x,y]=fields.map(f=>+f.value),m=matrices[select.value];
    const [u,v]=m.map(([a,b])=>a*x+b*y);
    fields.forEach(f=>f.parentElement.querySelector('output').value=fmt(+f.value));
    const point=(a,b)=>[170+31*a,148-31*b];
    const vector=(a,b,color,offset,name)=>{const [X,Y]=point(a,b);return `<path d="M170 148L${X} ${Y}" stroke="${color}" stroke-width="3"/><circle cx="${X}" cy="${Y}" r="4" fill="${color}"/><text x="${X+5}" y="${Y+offset}" fill="${color}" font-family="monospace">${name}</text>`;};
    const grid=Array.from({length:9},(_,i)=>`<path d="M46 ${24+31*i}h248M${46+31*i} 24v248" stroke="#e1e9e2"/>`).join('');
    root.querySelector('[data-vector]').innerHTML=`<svg viewBox="0 0 340 292" role="img" aria-label="Vecteur initial et vecteur transformé">${grid}<path d="M40 148h263M170 18v262" stroke="#819e8d"/>${vector(x,y,'#387859',-7,'x')}${vector(u,v,'#a25d33',17,'Ax')}</svg>`;
    root.querySelector('.live-calculation').textContent=`Ligne 1 : ${m[0][0]} × ${fmt(x)} + ${m[0][1]} × ${fmt(y)} = ${fmt(u)}. Ligne 2 : ${m[1][0]} × ${fmt(x)} + ${m[1][1]} × ${fmt(y)} = ${fmt(v)}. Longueur avant : ${fmt(Math.hypot(x,y))} ; après : ${fmt(Math.hypot(u,v))}.`;
  }
  fields.forEach(f=>f.oninput=draw);select.onchange=draw;draw();
}

export function graphExercise({label,lo,hi,step,start,f,low,high,yLabel,slope,read}){
  return root=>{
    root.innerHTML=slider('variable',label,lo,hi,step,start)+'<div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>';
    const input=root.querySelector('input');
    const draw=()=>{const x=+input.value;root.querySelector('output').value=fmt(x);
      root.querySelector('.function-graph').innerHTML=curve({f,lo,hi,low,high,x,slope:slope?.(x),xLabel:label,yLabel});
      root.querySelector('p').textContent=read(x);};
    input.oninput=draw;draw();
  };
}

export const mathLabs=[
 {id:'pentes',title:'Microscope à pentes',description:'Rapprocher deux points de la parabole et comparer sécante et tangente.',task:'Place a à 1. Divise h par deux à plusieurs reprises. Prédis la prochaine pente avant de cliquer.',lessons:['secante','tangente','derivee'],render:secantLab},
 {id:'relief',title:'Atelier du gradient en 3D',description:'Suivre une coupe ou libérer les deux paramètres sur une surface de perte.',task:'Compare les deux jeux de mesures. Sur le seau seul, peux-tu déplacer le point vers un autre minimum en changeant w et b ?',lessons:['derivee','gradient','pas'],render:gradientStudio},
 {id:'vecteurs',title:'Table à transformations',description:'Observer comment une matrice tourne, étire ou cisaille un vecteur.',task:'Choisis un vecteur avec deux composantes non nulles. Compare sa longueur avant et après chaque transformation.',lessons:['produit','matrice','norme'],render:vectorLab},
 {id:'capteur',title:'Banc de mesures aléatoires',description:'Simuler des mesures de capteur et confronter fréquences, moyenne et dispersion au modèle.',task:'Avant de tirer 100 mesures, prédis le résultat si tu doubles l’amplitude du bruit. Modifier le capteur recommence la série.',lessons:['esperance','variance','ecart-type'],render:distributionLab}
];
