import {vectorLab} from './math-labs.mjs';
import {curve, fmt, slider} from './math-studio.mjs';
import {neuralStudio} from './model-studios.mjs';

const sigmoid = z => 1 / (1 + Math.exp(-z));
const relu = z => Math.max(0, z);

function softmax(logits) {
  const peak = Math.max(...logits);
  const weights = logits.map(z => Math.exp(z - peak));
  const sum = weights.reduce((s, weight) => s + weight, 0);
  return weights.map(weight => weight / sum);
}

function nodeTrace({x, w, v, target}) {
  const z = x * w;
  const h = Math.tanh(z);
  const q = v * h;
  const error = q - target;
  const loss = error * error / 2;
  const hiddenSlope = 1 - h * h;
  const dw = error * v * hiddenSlope * x;
  const dv = error * h;
  return {z, h, q, loss, error, hiddenSlope, dw, dv};
}

function rows(entries, heading = 'Grandeur') {
  return `<table><thead><tr><th>${heading}</th><th>Valeur</th></tr></thead><tbody>${entries.map(([key,value])=>`<tr><th>${key}</th><td>${fmt(value)}</td></tr>`).join('')}</tbody></table>`;
}

function sweep(root, {name, lo, hi, step, start, f, low, high, yLabel, report}) {
  root.innerHTML=slider('neural-value',name,lo,hi,step,start)+'<div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>';
  const input=root.querySelector('input');
  function draw(){
    const x=+input.value;
    root.querySelector('output').value=fmt(x);
    root.querySelector('.function-graph').innerHTML=curve({f,lo,hi,low,high,x,xLabel:name,yLabel});
    root.querySelector('.live-calculation').textContent=report(x);
  }
  input.oninput=draw;draw();
}

function softmaxStudio(root){
  root.innerHTML=slider('logit-a','Logit de la classe A',-4,4,.05,Math.log(3))
    +slider('logit-offset','Décalage commun',-10,10,.5,0)
    +'<div class="field-bars"></div><p class="live-calculation" aria-live="polite"></p>';
  const inputs=[...root.querySelectorAll('input')];
  function draw(){
    const [a,c]=inputs.map(el=>+el.value);
    const logits=[a+c,c,c];
    const probs=softmax(logits);
    inputs.forEach(el=>el.parentElement.querySelector('output').value=fmt(+el.value));
    root.querySelector('.field-bars').innerHTML=probs.map((p,i)=>`<div><span>Classe ${'ABC'[i]}</span><div class="bar-track"><i style="left:0;width:${100*p}%"></i></div><b>${fmt(100*p)} %</b></div>`).join('');
    root.querySelector('.live-calculation').textContent=`Logits (${logits.map(fmt).join(' ; ')}). La probabilité de A vaut ${fmt(probs[0])}. La somme des trois probabilités vaut ${fmt(probs.reduce((s,v)=>s+v,0))}.`;
  }
  root.oninput=draw;draw();
}

function inspectPass(root){
  const weights={x:1,w:0,v:2,target:1};
  const controls=[['x','Entrée x',-2,2,.05],['w','Poids caché w',-3,3,.001],['v','Poids de sortie v',-3,3,.001],['target','Cible y',-1,1,.05]];
  root.innerHTML=`<div class="studio-tools">${controls.map(([id,label,min,max,step])=>slider('trace-'+id,label,min,max,step,weights[id])).join('')}</div>
    <div class="diagram-pair"><figure><figcaption>Propagation avant</figcaption><div id="trace-forward"></div></figure><figure><figcaption>Sensibilités locales</figcaption><div id="trace-back"></div></figure></div>
    <div class="button-row"><button id="trace-step" class="primary">Corriger les deux poids</button><button id="trace-reset" class="soft">Valeurs de départ</button></div>
    <p class="live-calculation" aria-live="polite"></p><details><summary>Lire le calcul exécuté</summary><pre><code></code></pre></details>`;
  root.querySelector('code').textContent=nodeTrace.toString();
  function draw(previousLoss){
    const t=nodeTrace(weights);
    const H=.00001;
    const measured=(nodeTrace({...weights,w:weights.w+H}).loss-nodeTrace({...weights,w:weights.w-H}).loss)/(2*H);
    root.querySelector('#trace-forward').innerHTML=rows([['Somme wx',t.z],['Activation tanh(z)',t.h],['Sortie q = vh',t.q],['Perte L',t.loss]]);
    root.querySelector('#trace-back').innerHTML=rows([['∂L/∂q = q − y',t.error],['∂h/∂z = 1 − h²',t.hiddenSlope],['∂L/∂w',t.dw],['∂L/∂v',t.dv]]);
    for(const [id] of controls){
      const input=root.querySelector('#trace-'+id);
      input.value=weights[id];input.parentElement.querySelector('output').value=fmt(weights[id]);
    }
    const proposedW=weights.w-.1*t.dw,proposedV=weights.v-.1*t.dv;
    const outside=Math.abs(proposedW)>3||Math.abs(proposedV)>3;
    root.querySelector('#trace-step').disabled=outside;
    const prefix=previousLoss===undefined?'':`Perte avant le pas ${fmt(previousLoss)}, après le pas ${fmt(t.loss)}. `;
    root.querySelector('.live-calculation').textContent=prefix+`En perturbant seulement w de ±0,00001, la pente mesurée vaut ${fmt(measured)}. Le produit des dérivées donne ${fmt(t.dw)}. Avec η = 0,1, les poids proposés sont w ≈ ${fmt(proposedW)} et v ≈ ${fmt(proposedV)}.`+(outside?' Le pas proposé sort de la fenêtre des poids.':'');
  }
  for(const [id] of controls)root.querySelector('#trace-'+id).oninput=e=>{weights[id]=+e.target.value;draw();};
  root.querySelector('#trace-step').onclick=()=>{
    const {dw,dv,loss}=nodeTrace(weights);
    weights.w-=.1*dw;weights.v-=.1*dv;draw(loss);
  };
  root.querySelector('#trace-reset').onclick=()=>{Object.assign(weights,{x:1,w:0,v:2,target:1});draw();};
  draw();
}

function batchStudio(root){
  const targets=[0,0,2,2];
  root.innerHTML=slider('batch-weight','Poids courant w',-1,3,.1,1)+
    '<label class="control-label">Observations du lot<select id="batch-group"><option value="0">Deux cibles 0</option><option value="1">Deux cibles 2</option><option value="2">Une cible de chaque</option><option value="3">Les quatre observations</option></select></label><div class="field-bars"></div><p class="live-calculation" aria-live="polite"></p>';
  const input=root.querySelector('input'),select=root.querySelector('select');
  const groups=[[0,1],[2,3],[0,2],[0,1,2,3]];
  function draw(){
    const w=+input.value,indices=groups[+select.value];
    const gradients=indices.map(i=>w-targets[i]);
    const mean=gradients.reduce((s,g)=>s+g,0)/indices.length;
    const full=w-1;
    root.querySelector('output').value=fmt(w);
    const bars=([...gradients.map((g,i)=>['Exemple '+(1+indices[i]),g]),['Gradient du lot',mean],['Gradient global',full]]);
    root.querySelector('.field-bars').innerHTML=bars.map(([label,g])=>`<div><span>${label}</span><div class="bar-track"><em style="left:50%"></em><i style="left:${50+Math.min(g,0)*100/6}%;width:${Math.abs(g)*100/6}%"></i></div><b>${fmt(g)}</b></div>`).join('');
    root.querySelector('.live-calculation').textContent=`La moyenne des gradients du lot vaut ${fmt(mean)}. Un pas de taux 0,1 emmènerait w de ${fmt(w)} à ${fmt(w-.1*mean)}. Sur toutes les données, il arriverait à ${fmt(w-.1*full)}.`;
  }
  input.oninput=draw;select.onchange=draw;draw();
}

function symmetryStudio(root){
  // Deux neurones linéaires sont sommés. On isole l'effet d'une symétrie exacte.
  let weights,stepCount;
  root.innerHTML=slider('starting-gap','Écart initial entre les poids cachés',0,1,.05,0)+
    '<div class="button-row"><button class="primary" data-steps="1">Un pas</button><button class="soft" data-steps="10">Dix pas</button><button class="soft" id="restart-pair">Recommencer</button></div><div class="parameter-table"></div><p class="live-calculation" aria-live="polite"></p>';
  const input=root.querySelector('input');
  function draw(){
    const [a,b]=weights,z=a+b;
    root.querySelector('output').value=fmt(+input.value);
    root.querySelector('.parameter-table').innerHTML=rows([['Poids 1',a],['Poids 2',b],['Écart w₂ − w₁',b-a],['Prédiction des deux chemins',z],['Perte',.5*(z-1)**2]]);
    root.querySelector('.live-calculation').textContent=`${stepCount} pas. Les deux poids reçoivent chacun le gradient ${fmt(z-1)} pour x = 1. La prochaine correction individuelle vaut ${fmt(-.1*(z-1))}.`;
  }
  function reset(){
    const gap=+input.value;
    weights=[-gap/2,gap/2];stepCount=0;draw();
  }
  root.querySelectorAll('[data-steps]').forEach(button=>button.onclick=()=>{
    for(let i=0;i<+button.dataset.steps;i++){
      const delta=-.1*(weights[0]+weights[1]-1);
      weights[0]+=delta;weights[1]+=delta;
    }
    stepCount+=+button.dataset.steps;draw();
  });
  input.oninput=reset;root.querySelector('#restart-pair').onclick=reset;reset();
}

export const neuralLessons={"couche-affine":{"title": "Lire une couche affine", "symbol": "z = Wx + b", "intro": "Une couche affine transforme un vecteur en un autre par une matrice puis un biais.", "why": "Chaque ligne de poids produit une sortie. Le biais décale cette sortie indépendamment de l’entrée. Les dimensions permettent de vérifier quels produits sont possibles.", "formula": "z = Wx + b", "exampleTitle": "Deux sorties pour deux capteurs", "steps": ["Une matrice 2 × 2 multiplie un vecteur à deux composantes.", "La première sortie utilise la première ligne. La seconde utilise la deuxième. Deux neurones peuvent donc réagir différemment à la même mesure."], "task": "Dans cette transformation à biais nul, choisis la rotation et le vecteur (1,1). Reconstitue les deux produits scalaires et prédis la sortie.", "check": "Combien de paramètres pour 2 entrées et 3 sorties ?", "answer": "Six poids et trois biais, soit neuf paramètres.", "topic": "matrice",experiment:vectorLab},
"softmax":{"title": "Transformer des logits en probabilités", "symbol": "pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)", "intro": "Softmax transforme des scores réels en nombres positifs dont la somme vaut un.", "why": "On exponentie chaque logit puis on divise par la somme. Soustraire un même nombre aux logits conserve le résultat et permet de stabiliser les calculs.", "formula": "pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)", "exampleTitle": "Trois choix possibles", "steps": ["Les logits ln(3), 0 et 0 produisent des poids 3, 1 et 1.", "Leurs probabilités valent 0,6, 0,2 et 0,2. Ajouter le même décalage aux scores ne change pas ces proportions."], "task": "Déplace le premier logit puis applique un décalage commun.", "check": "Pourquoi soustraire le maximum avant exp ?", "answer": "Cela empêche les exponentielles de devenir très grandes. La normalisation annule le facteur commun.", "topic": "exponentielle",experiment:softmaxStudio},
"retropropagation":{"title": "Vérifier une rétropropagation", "symbol": "∂L/∂w = (q−y)v(1−h²)x", "intro": "La rétropropagation applique la règle de la chaîne pour calculer les gradients des poids.", "why": "On utilise les valeurs intermédiaires produites par le passage avant. Les gradients sont évalués pour le même état du réseau avant sa correction.", "formula": "∂L/∂w = (q−y)v(1−h²)x", "exampleTitle": "Un chemin jusqu’à la perte", "steps": ["Le poids w influence z = wx, puis h = tanh(z), puis q = vh.", "Les quatre sensibilités se multiplient. Une différence finie permet de contrôler le résultat sur un poids."], "task": "Inspecte les valeurs et fais un pas. Observe si la perte baisse.", "check": "Pourquoi conserver les poids du passage avant ?", "answer": "Changer un poids avant de calculer les autres gradients ferait dériver les calculs vers un autre état du réseau.", "topic": "chaine",experiment:inspectPass},
"initialisation":{"title": "Briser la symétrie des neurones", "symbol": "w nouveau = w − ηg", "intro": "L’initialisation définit les poids avant le premier apprentissage.", "why": "Des neurones strictement identiques, recevant les mêmes mises à jour, restent identiques. Une différence initiale leur permet de suivre des chemins distincts.", "formula": "w nouveau = w − ηg", "exampleTitle": "Deux contributions identiques", "steps": ["Dans le modèle simplifié q = w₁ + w₂, la perte donne le même gradient aux deux poids.", "Leur différence initiale reste constante après les corrections. On observe ici directement cette symétrie."], "task": "Change l’écart initial puis avance les mises à jour.", "check": "Deux neurones identiques apprennent-ils forcément des fonctions différentes ?", "answer": "S’ils partagent toutes les conditions et le même gradient, leur identité est conservée.", "topic": "derivee",experiment:symmetryStudio},
"mini-lots":{"title": "Moyenner les gradients", "symbol": "g lot = (g₁ + … + gₙ)/n", "intro": "Un mini-lot combine plusieurs exemples avant une mise à jour.", "why": "On calcule la perte moyenne du lot. Sa dérivée est la moyenne des dérivées individuelles. Des exemples peuvent demander des corrections en sens opposés.", "formula": "g lot = (g₁ + … + gₙ)/n", "exampleTitle": "Deux observations en désaccord", "steps": ["Un exemple peut demander une hausse du poids et un autre une baisse.", "Le gradient moyen reflète leur équilibre pour la perte choisie. Le lot complet coûte plus de calcul qu’un seul exemple."], "task": "Manipule le lot et compare les contributions à leur moyenne.", "check": "Une moyenne de gradient nulle signifie-t-elle chaque perte nulle ?", "answer": "Des gradients opposés peuvent se compenser alors que chaque exemple garde une erreur.", "topic": "combinaison",experiment:batchStudio}};
export const neuralLabs=[{id:'autopsie',title:'Autopsie d’un gradient',description:'Inspecter le passage avant et le gradient de chaque poids.',task:'Prédis le signe de la correction avant de faire un pas.',lessons:['couche-affine','retropropagation'],render:inspectPass},{id:'demi-lunes',title:'Atelier des représentations',description:'Entraîner le réseau et suivre les coordonnées cachées.',task:'Observe la séparation après 50 puis 100 époques.',lessons:['neurone','separer'],render:neuralStudio},{id:'symetrie',title:'Deux poids face à la même erreur',description:'Observer les effets de l’initialisation sur une mise à jour commune.',task:'Compare poids initiaux identiques et différents.',lessons:['initialisation','mini-lots'],render:symmetryStudio}];
