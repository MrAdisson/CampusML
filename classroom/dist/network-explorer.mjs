const initialModel=()=>({
  hiddenWeights:[[1,-.5,.5],[-.5,1,.5],[1,.5,-1],[0,-1,.5]],
  hiddenBias:[0,0,.25,0],
  outputWeights:[[1,-.5,.5,.5],[-.5,1,-.5,0]],
  outputBias:[0,.25]
});
function affine(inputs,weights,bias){
  return weights.reduce((sum,weight,i)=>sum+weight*inputs[i],bias);
}
function forward(inputs,model){
  const sums=model.hiddenWeights.map((row,j)=>affine(inputs,row,model.hiddenBias[j]));
  const hidden=sums.map(z=>Math.tanh(z));
  const scores=model.outputWeights.map((row,k)=>affine(hidden,row,model.outputBias[k]));
  const exp=scores.map(s=>Math.exp(s-Math.max(...scores)));
  const probabilities=exp.map(v=>v/(exp[0]+exp[1]));
  return {sums,hidden,scores,probabilities};
}
const format=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:3}).format(Math.abs(n)<.00001?0:n);
const levels=[
  {x:56,ys:[77,138,199],prefix:'x',name:'Entrée'},
  {x:184,ys:[48,107,166,225],prefix:'h',name:'Caché'},
  {x:312,ys:[96,179],prefix:'s',name:'Score'}
];
function nodeLabel(level,i){return levels[level].prefix+(i+1);}
const nodeKey=(level,i)=>level+'-'+i;
export function networkExplorer(root) {
  let inputs=[.5,0,1],model=initialModel(),selected=[1,0];
  root.classList.add('network-explorer');
  root.innerHTML=`<fieldset class="network-inputs"><legend>Mesures présentées au réseau</legend>${['luminosité','contraste','texture'].map((name,i)=>`<label>x${i+1} · ${name} <output></output><input type="range" min="0" max="1" step=".05" value="${inputs[i]}" data-input="${i}"></label>`).join('')}</fieldset>
  <div class="network-view"><svg viewBox="0 0 368 264" role="group" aria-label="Réseau dense, trois entrées, quatre neurones cachés et deux scores"></svg></div>
  <p class="network-key">Sélectionne un disque pour lire son calcul. Les liens entrants du disque choisi indiquent le signe du poids par leur couleur (vert positif, violet négatif) et sa valeur absolue par leur épaisseur.</p>
  <section class="network-probe" aria-label="Calcul du disque sélectionné"><h3></h3><div class="network-inspect"></div><p class="live-calculation"></p></section>
  <div class="network-result"><strong>Probabilités de sortie</strong><div></div></div>
  <button class="soft" type="button" data-reset>Rétablir l’exemple</button>
  <details class="lesson-check"><summary>Sous le capot · propagation avant</summary><pre><code></code></pre></details>`;
  root.querySelector('code').textContent=affine.toString()+'\n\n'+forward.toString();
  const drawing=root.querySelector('svg');
  const edgeMarkup=[],nodes=[];
  levels.forEach(({x,ys},level)=>ys.forEach((y,i)=>{
    if(level>0)levels[level-1].ys.forEach((prev,j)=>{
      edgeMarkup.push(`<line data-edge="${level}-${i}-${j}" x1="${levels[level-1].x}" y1="${prev}" x2="${x}" y2="${y}"/>`);
    });
    nodes.push(`<g role="button" tabindex="0" data-node="${nodeKey(level,i)}" transform="translate(${x} ${y})"><circle r="19"/><text class="node-name" text-anchor="middle" y="-1">${nodeLabel(level,i)}</text><text class="node-value" text-anchor="middle" y="12"></text></g>`);
  }));
  drawing.innerHTML='<g class="network-edges">'+edgeMarkup.join('')+'</g>'+['Entrées','Couche cachée','Scores'].map((s,i)=>`<text class="network-heading" x="${levels[i].x}" y="15" text-anchor="middle">${s}</text>`).join('')+nodes.join('');
  function inspect(){
    const [level,index]=selected;
    const source=level===1?model.hiddenWeights:model.outputWeights;
    root.querySelector('.network-probe h3').textContent=levels[level].name+' · '+nodeLabel(level,index);
    const panel=root.querySelector('.network-inspect');
    if(level===0){panel.innerHTML='<p>Cette valeur provient de la mesure. Elle est envoyée aux quatre neurones cachés. Modifie-la avec le curseur correspondant au-dessus du schéma.</p>';return;}
    panel.innerHTML='<div class="network-weights">'+source[index].map((w,j)=>`<label>Poids ${nodeLabel(level-1,j)} → ${nodeLabel(level,index)} <output></output><input type="range" min="-2" max="2" step=".05" data-weight="${j}" value="${w}"></label>`).join('')+`<label>Biais <output></output><input type="range" name="bias" min="-2" max="2" step=".05" value="${(level===1?model.hiddenBias:model.outputBias)[index]}"></label></div>`;
  }
  function draw(){
    const trace=forward(inputs,model),vectors=[inputs,trace.hidden,trace.scores];
    const [level,index]=selected;
    root.querySelectorAll('input').forEach(slider=>{slider.previousElementSibling.textContent=format(Number(slider.value));});
    drawing.querySelectorAll('line').forEach(edge=>{
      const [l,i,j]=edge.dataset.edge.split('-').map(Number);
      const w=(l===1?model.hiddenWeights:model.outputWeights)[i][j],on=l===level&&i===index;
      edge.style.stroke=on?(w<0?'#875e91':w>0?'#247358':'#8c9793'):'#b9c9d2';
      edge.style.strokeWidth=on?1.5+2*Math.abs(w):1;
      edge.style.strokeDasharray=w===0?'3 3':'none';
    });
    drawing.querySelectorAll('[data-node]').forEach(node=>{
      const [l,i]=node.dataset.node.split('-').map(Number);
      const number=format(vectors[l][i]);
      node.setAttribute('aria-pressed',String(l===level&&i===index));
      node.setAttribute('aria-label',levels[l].name+' '+nodeLabel(l,i)+', valeur '+number);
      node.querySelector('.node-value').textContent=number;
    });
    let text;
    if(level===0)text=nodeLabel(0,index)+' = '+format(inputs[index]);
    else {
      const row=(level===1?model.hiddenWeights:model.outputWeights)[index];
      const b=(level===1?model.hiddenBias:model.outputBias)[index];
      const sum=(level===1?trace.sums:trace.scores)[index];
      const terms=row.map((w,j)=>'('+format(w)+' × '+format(vectors[level-1][j])+')');
      text=(level===1?'Somme':'Score')+' = '+terms.join(' + ')+' + ('+format(b)+') ≈ '+format(sum)+'. ';
      text+=level===1?'Activation = tanh('+format(sum)+') ≈ '+format(trace.hidden[index])+'.':'Après softmax, P(classe '+(index===0?'A':'B')+') ≈ '+format(trace.probabilities[index])+'.';
    }
    root.querySelector('.live-calculation').textContent=text;
    root.querySelector('.network-result div').innerHTML=trace.probabilities.map((p,i)=>`<label>Classe ${i===0?'A':'B'} <meter min="0" max="1" value="${p}"></meter> ${format(100*p)} %</label>`).join('');
  }
  drawing.querySelectorAll('[data-node]').forEach(node=>{
    const choose=()=>{selected=node.dataset.node.split('-').map(Number);inspect();draw();};
    node.onclick=choose;
    node.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();choose();}};
  });
  root.oninput=e=>{
    const el=e.target,[level,index]=selected;
    if(el.hasAttribute('data-input'))inputs[+el.dataset.input]=Number(el.value);
    else if(el.hasAttribute('data-weight'))(level===1?model.hiddenWeights:model.outputWeights)[index][+el.dataset.weight]=Number(el.value);
    else if(el.name==='bias')(level===1?model.hiddenBias:model.outputBias)[index]=Number(el.value);
    draw();
  };
  root.querySelector('[data-reset]').onclick=()=>{
    inputs=[.5,0,1];model=initialModel();selected=[1,0];
    root.querySelectorAll('[data-input]').forEach((el,i)=>{el.value=inputs[i];});
    inspect();draw();
  };
  inspect();draw();
}

export const networkLesson={
  title:'Du neurone au réseau, suivre une prédiction',symbol:'3 entrées → 4 neurones cachés → 2 scores',math:['produit','activation'],
  reading:`<p class="lead">Un neurone artificiel est une petite fonction avec des paramètres. Il reçoit des nombres, pondère chacun, ajoute un biais, puis applique une fonction d’activation. Un réseau assemble de telles fonctions. Pour le lire, suis une observation de gauche à droite et demande-toi à chaque disque d’où vient sa valeur.</p>
  <h2>Lire les disques et les traits</h2><p>Imaginons un capteur qui décrit une surface par trois mesures normalisées : luminosité, contraste et texture. Dans la colonne de gauche, x₁, x₂ et x₃ sont simplement les nombres mesurés. Au milieu, chaque disque est un neurone avec sa propre liste de trois poids et son propre biais. Sur un trait, le poids reste un paramètre du modèle. La quantité qu’il transmet pour cet exemple vaut poids × valeur de départ. Le même poids peut donc apporter une grande contribution pour une pièce, et zéro pour une autre.</p>
  <div class="formula">z₁ = w₁₁x₁ + w₁₂x₂ + w₁₃x₃ + b₁　·　h₁ = tanh(z₁)</div><p>Lis le premier indice comme le numéro du neurone qui reçoit le signal, le second comme le numéro de l’entrée. Pour x = (0,5 ; 0 ; 1), les poids (1 ; −0,5 ; 0,5) et un biais nul, le premier neurone obtient z₁ = 0,5 + 0 + 0,5 = 1. Son activation vaut tanh(1) ≈ 0,762. Le deuxième neurone peut avoir une réponse tout autre à la même pièce, car il effectue un autre mélange des trois mesures.</p>
  <h2>Pourquoi une couche cachée ?</h2><p>Les quatre neurones du milieu lisent les mêmes entrées et peuvent travailler en parallèle. Ils produisent ensemble un nouveau vecteur h à quatre coordonnées : une représentation de la pièce construite par le réseau. « Cachée » signifie que cette couche se situe entre l’entrée et la réponse demandée. On peut parfaitement l’inspecter. L’activation non linéaire tanh permet à la sensibilité de chaque neurone de varier selon son entrée. Si toutes les couches étaient affines, leur composition se réduirait à une seule transformation affine, quelle que soit la largeur du dessin.</p>
  <h2>Des activations à la décision</h2><p>Chacun des deux neurones de sortie combine les quatre activations avec quatre nouveaux poids et un biais. Ici chaque sortie est un score pour une classe de surface, A ou B. Softmax transforme les deux scores en probabilités dont la somme vaut un. Augmenter un score à l’autre fixé augmente la part de sa classe. Dans le jeu Paddle, la sortie représente plutôt une estimation de récompenses futures pour une action. Le choix de la dernière opération dépend de la question posée au réseau.</p>
  <p>Le dessin comporte 12 connexions vers la couche cachée et 8 vers la sortie. Ajoute 4 + 2 biais pour obtenir 26 paramètres. Les trois entrées et les activations changent avec la pièce observée. Les 26 paramètres changent quand on les règle ou qu’un optimiseur les entraîne. Les poids de départ du schéma sont choisis pour que tu puisses vérifier les calculs à la main.</p>`,
  task:'Sélectionne h1 et retrouve 0,762. Mets son poids venant de x3 à zéro. Prédis la nouvelle somme puis sélectionne s1 pour suivre cette modification jusqu’aux deux probabilités.',
  answer:'Avec le troisième poids nul, z₁ passe à 0,5 et h₁ à environ 0,462. Les trois autres neurones cachés gardent leurs valeurs. Le score s₁ perd environ 0,300 puisque son poids venant de h₁ vaut 1. Le score s₂ augmente d’environ 0,150 puisque son poids venant de h₁ vaut −0,5. Softmax accorde alors moins de probabilité à A.',experiment:networkExplorer
};
export const networkLab={id:'schema',title:'Explorer un réseau de neurones',description:'Des entrées à la sortie, sélectionne chaque neurone et suis les contributions de ses connexions.',task:networkLesson.task,lessons:['architecture','neurone','couche-affine','softmax','retropropagation'],render:networkExplorer};
