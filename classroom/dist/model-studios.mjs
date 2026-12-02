import {seeded} from './agent.mjs';
import {fmt,slider} from './math-studio.mjs';

// Une base orthogonalisée sur les entrées d'entraînement évite de former XᵀX.
export function polynomialFit(samples,degree){
  const n=samples.length, cols=[],r=[];
  const basis=(x,k)=>Math.cos(k*Math.acos(Math.max(-1,Math.min(1,x))));
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  for(let k=0;k<=degree;k++){
    const v=samples.map(([x])=>basis(x,k));
    r[k]=[];
    for(let i=0;i<k;i++){
      const factor=dot(cols[i],v);r[i][k]=factor;
      for(let j=0;j<n;j++)v[j]-=factor*cols[i][j];
    }
    const length=Math.sqrt(dot(v,v));r[k][k]=length;
    cols.push(v.map(x=>x/length));
  }
  const ys=samples.map(s=>s[1]),coefficients=cols.map(q=>dot(q,ys));
  for(let i=degree;i>=0;i--){
    for(let j=i+1;j<=degree;j++)coefficients[i]-=r[i][j]*coefficients[j];
    coefficients[i]/=r[i][i];
  }
  return x=>coefficients.reduce((v,c,i)=>v+c*basis(x,i),0);
}
export function splitPoints(){
  const random=seeded(88);
  const generate=n=>Array.from({length:n},(_,i)=>{
    const x=-1+2*(i+.1+.8*random())/n;
    return [x,Math.sin(3*x)+.65*(random()-.5)];
  });
  return {train:generate(10),test:generate(34)};
}
const mse=(points,model)=>points.reduce((s,[x,y])=>s+(model(x)-y)**2,0)/points.length;
export function regressionStudio(root){
  const {train,test}=splitPoints();
  root.innerHTML=`${slider('degree','Degré du polynôme',0,9,1,1)}<div id="regression-plot"></div>
    <div class="plot-key"><span>● Entraînement · 10 mesures</span><span>◇ Validation · 34 mesures</span></div>
    <p id="fit-result" class="live-calculation" aria-live="polite"></p>`;
  const field=root.querySelector('input');
  function draw(){
    const degree=+field.value,model=polynomialFit(train,degree),px=x=>34+(x+1)*194,py=y=>95-y*42;
    const points=Array.from({length:201},(_,i)=>{const x=-1+i/100;return [px(x),py(model(x))].join(',');}).join(' ');
    root.querySelector('output').value=degree;
    root.querySelector('#regression-plot').innerHTML=`<svg viewBox="0 0 450 195" role="img" aria-label="Courbe ajustée et observations des deux jeux"><defs><clipPath id="fit-window"><rect x="34" y="12" width="388" height="158"/></clipPath></defs>
      <path d="M34 12v158h388M34 95h388" fill="none" stroke="#bfd3c6"/><g clip-path="url(#fit-window)"><polyline points="${points}" fill="none" stroke="#386f59" stroke-width="2.4"/>
      ${test.map(([x,y])=>`<path d="M${px(x)} ${py(y)-3}l3 3-3 3-3-3z" fill="#fff" stroke="#9c622f"/>`).join('')}
      ${train.map(([x,y])=>`<circle cx="${px(x)}" cy="${py(y)}" r="3.8" fill="#337657"/>`).join('')}</g><g class="plot-text"><text x="12" y="18">y</text><text x="32" y="187">−1</text><text x="417" y="187">1</text><text x="219" y="187">x</text></g></svg>`;
    root.querySelector('#fit-result').textContent=`Erreur quadratique moyenne sur l’entraînement : ${fmt(mse(train,model))}. Sur la validation : ${fmt(mse(test,model))}. Le graphique garde une échelle verticale fixe, même si la courbe en sort.`;
  }
  field.oninput=draw;draw();
}

function moonData(){
  const random=seeded(811);
  const data=[];
  for(let i=0;i<32;i++){
    const t=i*Math.PI/31;
    data.push({x:[Math.cos(t)-.5+.09*(random()-.5),Math.sin(t)-.25+.09*(random()-.5)],y:0});
    data.push({x:[.5-Math.cos(t)+.09*(random()-.5),.25-Math.sin(t)+.09*(random()-.5)],y:1});
  }
  return data;
}
export function createClassifier(){
  const random=seeded(3),weight=()=>random()*2-1;
  return {w:Array.from({length:2},()=>[weight(),weight()]),b:[weight(),weight()],v:[weight(),weight()],c:0};
}
export function classify(net,[x,y]){
  const h=net.w.map(([a,b],i)=>Math.tanh(a*x+b*y+net.b[i]));
  const logit=net.v[0]*h[0]+net.v[1]*h[1]+net.c;
  return {h,p:1/(1+Math.exp(-logit))};
}
export function trainClassifier(net,data,epochs){
  const eta=.055;
  for(let epoch=0;epoch<epochs;epoch++)for(const {x,y} of data){
    const {h,p}=classify(net,x);
    const error=p-y;
    for(let i=0;i<2;i++){
      const grad=error*net.v[i]*(1-h[i]**2);
      net.w[i][0]-=eta*grad*x[0];net.w[i][1]-=eta*grad*x[1];net.b[i]-=eta*grad;
      net.v[i]-=eta*error*h[i];
    }
    net.c-=eta*error;
  }
}
function cloud(points,boundary,extent,label){
  const pos=(n)=>94+n/extent*78;
  const py=n=>188-pos(n);
  const pointsSvg=points.map(({x:[x,y],y:cls})=>cls?`<path d="M${pos(x)} ${py(y)-3.2}l3.2 3.2-3.2 3.2-3.2-3.2z" fill="#ab6532"/>`:`<circle cx="${pos(x)}" cy="${py(y)}" r="2.8" fill="#397f68"/>`).join('');
  return `<figure><figcaption>${label}</figcaption><svg viewBox="0 0 188 188" role="img" aria-label="${label}"><path d="M12 94h164M94 12v164" stroke="#c6d6c9"/>${boundary?'<line x1="'+pos(boundary[0][0])+'" y1="'+py(boundary[0][1])+'" x2="'+pos(boundary[1][0])+'" y2="'+py(boundary[1][1])+'" stroke="#61566f" stroke-dasharray="4 3"/>':''}${pointsSvg}</svg></figure>`;
}
export function neuralStudio(root){
  let net=createClassifier(),epochs=0;
  const data=moonData();
  root.innerHTML=`<div class="diagram-pair" id="clouds"></div><div class="plot-key"><span>● Classe 0</span><span>◆ Classe 1</span></div>
    <div class="button-row"><button class="primary" data-epochs="1">Une époque</button><button class="soft" data-epochs="50">Entraîner 50 époques</button><button class="soft" id="from-start">Réinitialiser</button></div><p class="live-calculation" id="neural-result" aria-live="polite"></p>
    <details><summary>Voir la mise à jour des poids</summary><pre><code></code></pre></details>`;
  function draw(){
    let correct=0,loss=0;
    const transformed=data.map(o=>{
      const {h,p}=classify(net,o.x);
      correct+=Number(Number(p>=.5)===o.y);loss-=Math.log(Math.max(1e-12,o.y?p:1-p));
      return {x:h,y:o.y};
    });
    const [a,b]=net.v,intersections=[];
    for(const s of [-1,1]){
      const y=-(a*s+net.c)/b, x=-(b*s+net.c)/a;
      if(Math.abs(y)<=1)intersections.push([s,y]);if(Math.abs(x)<=1)intersections.push([x,s]);
    }
    root.querySelector('#clouds').innerHTML=cloud(data,null,1.6,'Entrées (x₁, x₂)')+cloud(transformed,intersections.length>=2?intersections:null,1,'Couche cachée (h₁, h₂)');
    root.querySelector('#neural-result').textContent=`${epochs} époque(s) · ${correct} / ${data.length} exemples bien classés · entropie croisée moyenne ${fmt(loss/data.length)}. La droite pointillée indique p = 0,5 lorsqu’elle traverse la fenêtre cachée.`;
  }
  root.querySelectorAll('[data-epochs]').forEach(button=>button.onclick=()=>{const n=+button.dataset.epochs;trainClassifier(net,data,n);epochs+=n;draw();});
  root.querySelector('#from-start').onclick=()=>{net=createClassifier();epochs=0;draw();};
  root.querySelector('code').textContent=trainClassifier.toString();draw();
}
