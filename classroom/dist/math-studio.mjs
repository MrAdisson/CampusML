export const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:3});
export const slider=(id,label,min,max,step,value)=>`<label class="studio-slider">${label}<output for="${id}">${fmt(value)}</output><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const linspace=(lo,hi,n)=>Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
const fixed=n=>n.toFixed(2);
export function curve({f,lo,hi,low,high,x,slope,xLabel,yLabel}){
  const px=v=>43+277*(v-lo)/(hi-lo),py=v=>124-96*(v-low)/(high-low);
  const pts=linspace(lo,hi,100).map(t=>[fixed(px(t)),fixed(py(f(t)))].join(',')).join(' ');
  let tangent='';
  if(Number.isFinite(slope)){
    const y=f(x);
    tangent=`<line x1="${px(lo)}" y1="${py(y+slope*(lo-x))}" x2="${px(hi)}" y2="${py(y+slope*(hi-x))}" stroke="#b86033" stroke-dasharray="5 3" stroke-width="2"/>`;
  }
  return `<svg viewBox="0 0 345 160" role="img" aria-label="${yLabel} en fonction de ${xLabel}, point courant (${fmt(x)}, ${fmt(f(x))})">
    <g class="plot-text"><text x="8" y="16">${yLabel}</text><text x="40" y="141">${fmt(lo)}</text><text x="320" y="141" text-anchor="end">${fmt(hi)}</text><text x="176" y="152" text-anchor="middle">${xLabel}</text></g>
    <svg x="42" y="26" width="280" height="100" viewBox="42 26 280 100" overflow="hidden"><path d="M43 28v96h277M43 ${py(0)}H320" fill="none" stroke="#bfd3c6"/><polyline points="${pts}" fill="none" stroke="#35795a" stroke-width="2.5"/>${tangent}<circle cx="${px(x)}" cy="${py(f(x))}" r="4.3" fill="#c36235" stroke="white"/></svg></svg>`;
}

// Pour deux mesures (-1,-1) et (1,1), la moyenne des demi-erreurs
// quadratiques se simplifie en ½[(w−1)²+b²]. Pour le seau, x=2 et y=4.
export function planeLoss(w,b,bucket=false){
  if(bucket){const e=2*w+b-4;return {loss:e*e/2,dw:2*e,db:e};}
  return {loss:((w-1)**2+b*b)/2,dw:w-1,db:b};
}
function meshSVG(project,shade,angle){
  const tiles=[],n=14;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const u=i/n,v=j/n,d=1/n;
    const points=[[u,v],[u+d,v],[u+d,v+d],[u,v+d]].map(([a,b])=>project(a,b).map(fixed).join(',')).join(' ');
    const light=83-30*Math.min(1,Math.max(0,shade(u+d/2,v+d/2)));
    tiles.push({depth:u*Math.sin(angle)+v*Math.cos(angle),svg:`<polygon points="${points}" fill="hsl(148 30% ${light}%)" stroke="#739f89" stroke-width=".58"/>`});
  }
  return tiles.sort((a,b)=>a.depth-b.depth).map(tile=>tile.svg).join('');
}
export function surfaceSVG({w=.1,b=.9,bucket=false,axis='w',angle=.69,trail=[]}={}){
  const height=bucket?32:4;
  const L=(a,c)=>planeLoss(a,c,bucket).loss;
  const project=(a,c,z)=>{
    const u=(a-1)/2,v=c/2;
    return [183+94*(u*Math.cos(angle)-v*Math.sin(angle)),130+39*(u*Math.sin(angle)+v*Math.cos(angle))-83*z/height];
  };
  const path=points=>points.map(([x,y])=>fixed(x)+','+fixed(y)).join(' ');
  const line=(points,color,width)=>`<polyline points="${path(points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const mesh=meshSVG((u,v)=>{const a=-1+4*u,c=-2+4*v;return project(a,c,L(a,c));},
    (u,v)=>L(-1+4*u,-2+4*v)/height,angle);
  const slice=linspace(-1,3,65).map(t=>axis==='b'?project(w,t-1,L(w,t-1)):project(t,b,L(t,b)));
  const [x,y]=project(w,b,L(w,b));
  const base=project(-1,-2,0),top=project(-1,-2,height*.65);
  const axes=[[-1,-2,3,-2,'w'],[-1,-2,-1,2,'b']];
  return `<svg class="surface-svg" viewBox="0 -6 368 218" role="img" aria-label="Surface de perte, poids ${fmt(w)}, biais ${fmt(b)}, hauteur ${fmt(L(w,b))}"><g>
    ${mesh}
    ${line([base,top],'#607f71',1)}<text class="plot-text" x="${top[0]-10}" y="${top[1]-3}">L</text>
    ${axes.map(([a,c,d,e,t])=>{const end=project(d,e,0);return line([project(a,c,0),end],'#607f71',1)+`<text class="plot-text" x="${end[0]+5}" y="${end[1]+13}">${t}</text>`;}).join('')}
    ${axis==='both'?'':line(slice,'#a95b35',2.4)}
    ${line(trail.map(([a,c])=>project(a,c,L(a,c))),'#1a5949',2.5)}
    <circle cx="${x}" cy="${y}" r="5" fill="#c66b37" stroke="#fff" stroke-width="2"/></g></svg>`;
}

export function gradientStudio(root,context={}){
  let bucket=['descent','loss'].includes(context.kind);
  const inWindow=Number.isFinite(context.w)&&context.w>=-1&&context.w<=3;
  let w=inWindow?context.w:0;
  let b=0,axis='w',angle=.69,trail=[];
  root.innerHTML=`<div class="studio-tools"><label>Mesures<select id="dataset"><option value="two">Deux observations</option><option value="bucket">Le seau de RLClassroom</option></select></label>
    <label>Direction étudiée<select id="axis"><option value="w">Varier w · b fixé</option><option value="b">Varier b · w fixé</option><option value="both">Libérer w et b</option></select></label></div>
    <p id="observations"></p>${bucket&&Number.isFinite(context.w)&&!inWindow?'<p>Le poids de la leçon est hors de la fenêtre [−1, 3]. Cette coupe commence à zéro. Le poids de la leçon sera retrouvé au retour.</p>':''}<div class="diagram-pair"><figure><figcaption>Surface de perte L(w, b)</figcaption><div id="surface"></div></figure><figure><figcaption id="slice-title"></figcaption><div id="slice"></div></figure></div>
    ${slider('weight','Poids w',-1,3,.001,w)}${slider('bias','Biais b',-2,2,.001,b)}
    <div class="button-row"><button class="primary" id="gradient-step">Faire un pas de descente</button><button class="soft" id="rotate">Tourner la surface</button></div><p class="live-calculation" id="slope-readout" aria-live="polite"></p>`;
  const el=id=>root.querySelector('#'+id);
  el('dataset').value=bucket?'bucket':'two';
  function draw(){
    const {loss,dw,db}=planeLoss(w,b,bucket);
    const alongB=axis==='b', lo=alongB?-2:-1,hi=alongB?2:3;
    const f=t=>alongB?planeLoss(w,t,bucket).loss:planeLoss(t,b,bucket).loss;
    el('observations').textContent=bucket?'Un seau mesuré à x = 2 minutes et y = 4 litres. L = ½(2w + b − 4)². Plusieurs couples (w, b) donnent exactement 4 litres.':'Deux observations (−1, −1) et (1, 1). On prédit wx + b et on moyenne les deux demi-erreurs quadratiques. Le minimum est en w = 1 et b = 0.';
    el('surface').innerHTML=surfaceSVG({w,b,bucket,axis,angle,trail});
    el('slice-title').textContent=alongB?'Coupe selon b · w fixé':'Coupe selon w · b fixé à sa valeur courante';
    el('slice').innerHTML=curve({f,lo,hi,low:0,high:Math.max(f(lo),f(hi),.5)*1.12,x:alongB?b:w,slope:alongB?db:dw,xLabel:alongB?'Biais b':'Poids w',yLabel:'Perte L'});
    for(const [id,value,disabled] of [['weight',w,axis==='b'],['bias',b,axis==='w']]){
      const input=el(id);input.value=value;input.disabled=disabled;input.parentElement.querySelector('output').value=fmt(value);
    }
    const stepW=axis==='b'?0:-.1*dw, stepB=axis==='w'?0:-.1*db;
    const outside=w+stepW < -1 || w+stepW > 3 || b+stepB < -2 || b+stepB > 2;
    el('gradient-step').disabled=outside;
    el('slope-readout').textContent=`L = ${fmt(loss)}. ∂L/∂w = ${fmt(dw)} et ∂L/∂b = ${fmt(db)}. ${axis==='both'?'Le pas suit les deux composantes du gradient.':'La droite orange en pointillés est la tangente à la coupe.'} Avec η = 0,1, le pas proposé vaut Δw = ${fmt(stepW)} et Δb = ${fmt(stepB)}.${outside?' Le point proposé sort du domaine affiché.':''}`;
  }
  el('weight').oninput=e=>{w=+e.target.value;trail=[];draw();};el('bias').oninput=e=>{b=+e.target.value;trail=[];draw();};
  el('axis').onchange=e=>{axis=e.target.value;trail=[];draw();};
  el('dataset').onchange=e=>{bucket=e.target.value==='bucket';w=b=0;trail=[];draw();};
  el('rotate').onclick=()=>{angle+=Math.PI/6;draw();};
  el('gradient-step').onclick=()=>{const {dw,db}=planeLoss(w,b,bucket);if(!trail.length)trail.push([w,b]);if(axis!=='b')w-=.1*dw;if(axis!=='w')b-=.1*db;trail.push([w,b]);draw();};
  draw();
}

export const mathTopics={
 perte:{title:'Carré, signe et perte',symbol:'½e²',intro:'Une erreur signée e indique dans quel sens une prédiction manque sa cible. Une perte attribue à cet écart un coût que l’on peut minimiser sur plusieurs exemples.',formula:'e = ŷ − y     ·     L = ½ e²',why:'Deux erreurs opposées peuvent s’annuler dans une moyenne signée. Le carré leur donne le même coût et accentue les grands écarts. C’est un choix de modélisation. La valeur absolue donnerait aussi des coûts positifs, mais doubler un écart doublerait alors son coût. Le facteur ½ simplifie la dérivée et conserve le minimum.',task:'Passe de −1 à +1, puis à +2. Observe la hauteur de la perte et le signe de la tangente.',answer:'À −1 et +1, L vaut 0,5 et les pentes ont des signes opposés. À +2 la perte vaut 2, soit quatre fois plus. Pour y = 4, ces erreurs correspondent à des prédictions de 3, 5 et 6.'},
 combinaison:{title:'Interpoler deux valeurs',symbol:'(1−α)u + αv',intro:'Une moyenne pondérée combine deux valeurs en donnant à chacune une fraction du résultat. Quand les deux poids sont positifs et totalisent 1, le résultat se situe entre ces valeurs.',formula:'u + α(v − u) = (1 − α)u + αv',why:'On part de u et l’on parcourt une fraction α de la distance signée vers v. Distribuer α dans la parenthèse et regrouper les u donne la forme en moyenne pondérée. Dans une table Q, u est l’ancienne estimation et v la cible.',task:'Avec u = 0,2 et v = 0,7, fais varier α. Quel réglage donne le milieu exact du segment ?',answer:'À α = 0,5, la nouvelle valeur vaut 0,45. Une moyenne après n observations utilise exactement la même règle avec α = 1/n.'},
 derivee:{title:'Dérivées partielles et gradient',symbol:'∂L/∂w',intro:'La dérivée mesure une sensibilité locale. Pour lire ∂L/∂w, demande-toi de combien la perte L varierait si tu augmentais très légèrement le poids w, en gardant tous les autres paramètres fixes.',formula:'∂L/∂w = limₕ→₀ [L(w+h, b) − L(w, b)] / h',why:'On mesure d’abord la différence de hauteur entre deux points de la même coupe. Diviser par leur écart horizontal donne une pente moyenne. Quand cet écart tend vers zéro, on obtient la pente de la tangente. Répéter ce calcul pour b donne la deuxième composante du gradient.',task:'Sélectionne le seau, fixe b = 0 et place w à 1,5. La pente vaut −2. Si w augmente de 0,01, la perte doit baisser d’environ 0,02. Libère ensuite les deux paramètres et suis le point pendant plusieurs pas de descente.',answer:'À w = 1,5, la perte vaut 0,5. À w = 1,51, elle vaut 0,4802. La baisse exacte de 0,0198 est proche de la prédiction locale. Le signe moins de la descente transforme une pente négative en augmentation de w.'},
 activation:{title:'tanh, saturation et tangente',symbol:'tanh(z)',intro:'Une activation transforme la somme pondérée d’un neurone. La tangente indique quelle fraction d’une petite perturbation traverse cette transformation.',formula:'h = tanh(z) = (exp(z) − exp(−z)) / (exp(z) + exp(−z))     ·     dh/dz = 1 − h²',why:'Pour z positif très grand, exp(z) domine en haut et en bas. Le rapport approche 1. La courbe s’aplatit alors. En dérivant le quotient on obtient 1 − tanh²(z), qui tend vers zéro lorsque la sortie sature.',task:'Compare z = 0 puis z = 3. Observe la tangente et prédis la variation de h si z augmente de 0,01.',answer:'À zéro, la pente vaut 1. À z = 3, elle vaut environ 0,01. La même variation de l’entrée produit une variation de sortie environ cent fois plus petite.'},
 chaine:{title:'Composer des dérivées',symbol:'∂L/∂w',intro:'Lorsqu’un poids agit sur une sortie à travers plusieurs calculs, chaque étape amplifie, inverse ou atténue la variation reçue. Leurs sensibilités se multiplient le long d’un chemin.',formula:'z = wx     ·     h = tanh(z)     ·     q = vh     ·     ∂q/∂w = v(1 − h²)x',why:'Un petit changement Δw provoque xΔw en entrée du neurone. L’activation transmet environ (1 − h²) fois cette variation. La sortie la multiplie encore par v. Pour la perte ½(q−y)², il reste à multiplier par q−y.',task:'Avec x = 1 et v = 2, change w. Compare la variation réelle de q à la prédiction de la tangente.',answer:'À w = 0,1, ∂q/∂w vaut environ 1,98. En augmentant w de 0,01, on prévoit environ +0,0198 sur q. Un neurone saturé transmettrait beaucoup moins.'},
 esperance:{title:'Moyenne, espérance et pondération',symbol:'Σ pᵢvᵢ',intro:'Une espérance est la moyenne des résultats possibles, pondérée par leurs probabilités. Une moyenne observée l’estime à partir des résultats effectivement tirés.',formula:'E[R] = Σᵢ pᵢ rᵢ     ·     moyenne = (r₁ + … + rₙ) / n',why:'Sur de nombreuses tentatives, une issue de probabilité p occupe en moyenne une fraction p des tirages. Multiplier chaque gain par sa fréquence puis additionner conduit à la somme pondérée. Les probabilités de toutes les issues doivent totaliser 1.',task:'Une livraison vaut +1 en cas de succès et −1 en cas de chute. Change la probabilité de succès p. À quelle valeur le score moyen devient-il positif ?',answer:'E[R] = p − (1−p) = 2p−1. À p = 0,5, les gains et pertes se compensent en moyenne, même si aucune livraison ne rapporte exactement zéro.'},
 somme:{title:'Sommes et puissances de γ',symbol:'Σ γᵏrₖ',intro:'La lettre Σ demande d’additionner une suite de termes. Multiplier par γ à chaque délai donne naturellement une puissance de γ.',formula:'Gₜ = rₜ₊₁ + γ Gₜ₊₁ = rₜ₊₁ + γrₜ₊₂ + γ²rₜ₊₃ + …',why:'Développe la parenthèse γ(rₜ₊₂ + γGₜ₊₂). La première récompense a le poids 1, la deuxième γ, la troisième γ². On répète le même mécanisme dans GAE, en remplaçant γ par γλ et les récompenses par les surprises temporelles.',task:'Décale un gain unique de +1 de plusieurs pas avec γ = 0,9. Lis la valeur qu’il conserve au départ.',answer:'Après quatre délais, la contribution vaut 0,9⁴ = 0,6561. Une puissance compte le nombre de facteurs appliqués.'},
 bonus:{title:'Logarithme et racine dans UCB',symbol:'√(2 ln t / N)',intro:'Un logarithme croît lentement. Une racine carrée transforme une multiplication par quatre en une multiplication par deux. Ces deux propriétés règlent le bonus d’exploration.',formula:'bonus = √(2 ln(t) / N)',why:'Pour des gains indépendants bornés entre 0 et 1, une borne de concentration donne une largeur de la forme √(ln(1/δ)/(2N)). Choisir δ = t⁻⁴ donne le bonus de UCB1. Quand une action est essayée davantage, sa moyenne devient plus précise.',task:'Garde t = 120 et passe de N = 4 à N = 16. Compare les deux bonus.',answer:'Le dénominateur est multiplié par quatre et le bonus divisé par deux. Cette incertitude peut être ajoutée à une moyenne pour classer les options.'},
 bornes:{title:'Ratios, bornes et extrêmes',symbol:'min · max · clip',intro:'Un ratio compare deux grandeurs par division. Une borne limite une valeur à un intervalle. min et max sélectionnent la plus petite ou la plus grande valeur, tandis que arg max désigne le choix qui réalise le maximum.',formula:'ρ = p / p₀     ·     clip(ρ, a, b) = max(a, min(b, ρ))',why:'À partir de p₀ = 0,4, atteindre p = 0,6 donne ρ = 1,5. C’est une hausse relative de 50 %. Clip appliqué à [0,8 ; 1,2] produit 1,2. Dans PPO, la multiplication par un avantage négatif inverse l’ordre des deux termes avant leur comparaison.',task:'Déplace p entre 0 et 0,8 et repère les deux seuils où le ratio borné forme un plateau.',answer:'Les plateaux commencent à 0,32 et 0,48. La variation de p continue alors que le ratio borné reste constant.'}
};

export const topicFor={loss:'perte',descent:'derivee',neuron:'activation',backprop:'chaine',return:'somme',bellman:'bornes',mean:'combinaison',regret:'esperance',ucb:'bonus',td:'somme',tabular:'combinaison',sarsa:'bornes',transition:'esperance',wave:'esperance',policyChoice:'bornes',gae:'somme',clip:'bornes'};
export function mathExperiment(key,root,context){
  if(key==='derivee')return gradientStudio(root,context);
  const specs={
    perte:['Erreur signée e',-3,3,.01,-1,v=>v*v/2,v=>v,0,5,'Perte L'],
    combinaison:['Fraction α',0,1,.01,.3,v=>.2+.5*v,null,0,.8,'Valeur ajustée'],
    activation:['Somme z',-4,4,.01,.5,Math.tanh,v=>1-Math.tanh(v)**2,-1.3,1.3,'Activation h'],
    chaine:['Poids w',-3,3,.01,.1,v=>2*Math.tanh(v),v=>2*(1-Math.tanh(v)**2),-2.5,2.5,'Sortie q'],
    esperance:['Probabilité de succès',0,1,.01,.65,v=>2*v-1,null,-1,1,'Espérance'],
    somme:['Nombre de délais',0,12,1,2,v=>.9**v,null,0,1.1,'Contribution'],
    bonus:['Visites N',1,120,1,4,v=>Math.sqrt(2*Math.log(120)/v),null,0,3.2,'Bonus'],
    bornes:['Probabilité actuelle p',0,.8,.01,.6,v=>Math.max(.8,Math.min(1.2,v/.4)),null,0,2,'Ratio borné']
  };
  const [name,lo,hi,step,start,f,df,low,high,title]=specs[key];
  root.innerHTML=slider('math-value',name,lo,hi,step,start)+'<div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>';
  const input=root.querySelector('input');
  function draw(){
    const x=+input.value,y=f(x);
    const calculations={combinaison:()=>`0,2 + ${fmt(x)} × (0,7 − 0,2) = ${fmt(y)}`,esperance:()=>`${fmt(x)} × 1 + ${fmt(1-x)} × (−1) = ${fmt(y)}`,somme:()=>`0,9 puissance ${x} × 1 ≈ ${fmt(y)}`,bonus:()=>`√(2 × ln(120) / ${x}) ≈ ${fmt(y)}`,bornes:()=>`ρ = ${fmt(x)} / 0,4 = ${fmt(x/.4)}. Ratio après clipping = ${fmt(y)}.`};
    root.querySelector('output').value=fmt(x);
    root.querySelector('.function-graph').innerHTML=curve({f,lo,hi,low,high,x,slope:df?.(x),xLabel:name,yLabel:title});
    root.querySelector('.live-calculation').textContent=df?`${title} ≈ ${fmt(y)}. Pente ≈ ${fmt(df(x))}. Pour +0,01, la tangente prévoit ${fmt(df(x)*.01)} et la courbe donne ${fmt(f(x+.01)-y)}.`:calculations[key]();
  }
  if(key==='perte'&&Number.isFinite(context?.w))input.value=String(2*context.w-4);
  input.oninput=draw;draw();
  if(key==='bornes')clippingStudio(root);
}

function clippingStudio(root){
  root.insertAdjacentHTML('beforeend',`<h3>Le plateau de PPO en 3D</h3><p>Un axe porte le ratio ρ, l’autre l’avantage A. La hauteur est le terme J que PPO cherche à maximiser. Passe d’un avantage positif à un avantage négatif et retrouve le plateau de l’autre côté du ratio 1.</p>${slider('advantage','Avantage A',-1,1,.05,1)}<div class="function-graph" id="clip-surface"></div><p id="clip-result" aria-live="polite"></p>`);
  const advantage=root.querySelector('#advantage'),prob=root.querySelector('#math-value');
  const J=(r,a)=>Math.min(r*a,Math.max(.8,Math.min(1.2,r))*a);
  const pos=(r,a,z)=>[175+(r-1)*80-a*64,100+(r-1)*26+a*25-z*24];
  const mesh=meshSVG((u,v)=>pos(2*u,2*v-1,J(2*u,2*v-1)),(u,v)=>(2+J(2*u,2*v-1))/4,.7);
  function paint(){
    const a=+advantage.value,r=+prob.value/.4,z=J(r,a),[x,y]=pos(r,a,z);
    const points=linspace(0,2,50).map(t=>pos(t,a,J(t,a)).map(fixed).join(',')).join(' ');
    advantage.parentElement.querySelector('output').value=fmt(a);
    root.querySelector('#clip-surface').innerHTML=`<svg viewBox="0 0 350 188" role="img" aria-label="Objectif PPO en fonction du ratio et de l’avantage">${mesh}<polyline points="${points}" fill="none" stroke="#a95b35" stroke-width="2"/><circle cx="${x}" cy="${y}" r="4" fill="#b85d30" stroke="white"/><g class="plot-text"><text x="282" y="142">ρ</text><text x="28" y="120">A</text><text x="173" y="27">J</text></g></svg>`;
    root.querySelector('#clip-result').textContent=`ρ = ${fmt(r)}, A = ${fmt(a)}. J = min(${fmt(r*a)}, ${fmt(Math.max(.8,Math.min(1.2,r))*a)}) = ${fmt(z)}.`;
  }
  advantage.oninput=paint;prob.addEventListener('input',paint);paint();
}
