import {fmt, slider} from './math-studio.mjs';
import {regressionStudio} from './model-studios.mjs';

const mean = values => values.reduce((sum,value)=>sum+value,0)/values.length;
const mae = (truth,predicted) => mean(truth.map((v,i)=>Math.abs(v-predicted[i])));
const pct = value => value === null ? 'indéfinie' : fmt(value*100)+' %';

function table(headers, rows){
  return `<table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function linePlot(points,curves,xMax,yMax,xLabel,yLabel){
  const px=x=>36+382*x/xMax, py=y=>148-116*y/yMax;
  const lines=curves.map(({values,color})=>`<polyline fill="none" stroke="${color}" stroke-width="2" points="${values.map(([x,y])=>px(x)+','+py(y)).join(' ')}"/>`).join('');
  const marks=points.map(([x,y,held])=>held?`<path d="M${px(x)} ${py(y)-4}l4 4-4 4-4-4z" fill="#fff3df" stroke="#925926"/>`:`<circle cx="${px(x)}" cy="${py(y)}" r="3.5" fill="#25664e"/>`).join('');
  return `<svg viewBox="0 0 450 184" role="img" aria-label="${yLabel} en fonction de ${xLabel}"><path d="M36 24v124h383" stroke="#a9bcae" fill="none"/><g class="plot-text"><text x="8" y="16">${yLabel}</text><text x="8" y="36">${fmt(yMax)}</text><text x="27" y="165">0</text><text x="414" y="165">${fmt(xMax)}</text><text x="220" y="178" text-anchor="middle">${xLabel}</text></g>${lines}${marks}</svg>`;
}
function sliderExample(root,{label,min,max,step,start,draw}){
  root.innerHTML=slider('ml-control',label,min,max,step,start)+'<div class="ml-result"></div>';
  const input=root.querySelector('input'), output=root.querySelector('output'),result=root.querySelector('.ml-result');
  function paint(){const v=+input.value;output.value=fmt(v);result.innerHTML=draw(v);}
  input.oninput=paint;paint();
}

const days=[4,4,5,5,8,10];
function splitDemo(root){
  sliderExample(root,{label:'Dernier jour connu à l’ajustement',min:2,max:5,step:1,start:4,draw:n=>{
    const prediction=mean(days.slice(0,n)),remaining=days.slice(n);
    const marks=days.map((y,i)=>[i+1,y,i>=n]);
    return `<div class="function-graph">${linePlot(marks,[{values:[[1,prediction],[6,prediction]],color:'#65608a'}],6,12,'Jour','Nombre de colis')}</div>
      <p class="plot-key">● Passé utilisé pour ajuster · ◇ Jours gardés à part · Trait horizontal pour la prévision</p>
      <p class="live-calculation" aria-live="polite">Moyenne des ${n} premiers jours = ${fmt(prediction)} colis. Sur ces jours connus, l’erreur absolue moyenne vaut ${fmt(mae(days.slice(0,n),Array(n).fill(prediction)))} colis. Sur les ${remaining.length} jour(s) suivants, l’erreur absolue moyenne vaut ${fmt(mae(remaining,remaining.map(()=>prediction)))} colis.</p>`;
  }});
}
const devices=[['A',1],['B',0],['C',1],['D',0]];
function leakageDemo(root){
  root.innerHTML='<label class="control-label">Découpage des mesures<select><option value="row">Une mesure de chaque machine dans chaque lot</option><option value="device">Deux machines entières réservées au test</option></select></label><div class="ml-result"></div>';
  const field=root.querySelector('select');
  function draw(){
    const byDevice=field.value==='device';
    const train=byDevice?devices.slice(0,2).flatMap(d=>[d,d]):devices;
    const test=byDevice?devices.slice(2).flatMap(d=>[d,d]):devices;
    const known=new Map(train);
    const rows=test.map(([id,y])=>{const guess=known.get(id)??0;return [id,known.has(id)?'Oui':'Non',guess,y,Number(guess===y)];});
    root.querySelector('.ml-result').innerHTML=table(['Machine testée','ID vu','Prédiction','Cible'],rows.map(r=>r.slice(0,4)))+
     `<p class="live-calculation" aria-live="polite">Identifiants appris · ${[...known.keys()].join(', ')}. Le modèle a ${rows.reduce((s,r)=>s+r[4],0)} réponses justes sur ${rows.length} lectures testées.</p>`;
  }
  field.onchange=draw;draw();
}
function scaleDemo(root){
  root.innerHTML=slider('ml-current','Courant du nouveau moteur (mA)',30,50,1,44)+
    '<label><input type="checkbox" class="normalize"> Standardiser avec les références d’entraînement</label><div class="ml-result"></div>';
  const field=root.querySelector('input[type=range]'),checkbox=root.querySelector('.normalize');
  function draw(){
    const y=+field.value;
    const divide=checkbox.checked?[5,10]:[1,1];
    const distance=(x0,y0)=>Math.hypot((1-x0)/divide[0],(y-y0)/divide[1]);
    const a=distance(0,30),b=distance(10,50);
    root.querySelector('output').value=fmt(y);
    root.querySelector('.ml-result').innerHTML=table(['Référence','Écart horizontal','Écart vertical','Distance'],[['A',fmt(1/divide[0]),fmt((y-30)/divide[1]),fmt(a)],['B',fmt(-9/divide[0]),fmt((y-50)/divide[1]),fmt(b)]])+
      `<p class="live-calculation" aria-live="polite">Le moteur (1 ms, ${y} mA) est ${a===b?'à égale distance des références':'plus proche de '+(a<b?'A':'B')}. ${checkbox.checked?'Chaque écart est exprimé en écarts-types du capteur.':'Le calcul utilise les valeurs numériques en ms et en mA.'}</p>`;
  }
  field.oninput=draw;checkbox.onchange=draw;draw();
}
function baselineDemo(root){
 sliderExample(root,{label:'Prédiction constante c (min)',min:0,max:10,step:.1,start:5,draw:c=>{
  const y=[2,4,9],prediction=y.map(()=>c),mse=mean(y.map(v=>(v-c)**2));
  return table(['Observation','Mesure','Prévision'],y.map((v,i)=>[i+1,v,fmt(c)]))+
   '<p class="live-calculation" aria-live="polite">Erreur absolue moyenne : '+fmt(mae(y,prediction))+' min. Erreur quadratique moyenne : '+fmt(mse)+' min². La moyenne des mesures vaut 5 et la médiane 4.</p>';
 }});
}
function ridgeDemo(root){
  sliderExample(root,{label:'Force de la pénalisation λ',min:0,max:10,step:.25,start:1,draw:lambda=>{
    const w=10/(5+lambda),res=(w-2)**2+(2*w-4)**2,penalty=lambda*w*w;
    return `<div class="function-graph">${linePlot([[1,2,false],[2,4,false]],[{values:[[0,0],[2,w*2]],color:'#367759'}],2,5,'Durée (min)','Volume (L)')}</div>
      <p class="live-calculation" aria-live="polite">w = 10 / (5 + ${fmt(lambda)}) ≈ ${fmt(w)} L/min. Somme des erreurs au carré ≈ ${fmt(res)}. Pénalité λw² ≈ ${fmt(penalty)}. Objectif total ≈ ${fmt(res+penalty)}.</p>`;
  }});
}

// Labels connus après examen humain. Une alerte est émise si score >= seuil.
const tickets=[[.08,0],[.16,0],[.26,1],[.32,0],[.38,1],[.50,0],[.55,1],[.61,0],[.70,1],[.78,1],[.88,0],[.94,1]];
export function evaluateThreshold(threshold){
  let tp=0,fp=0,tn=0,fn=0;
  for(const [score,y] of tickets){
    if(score>=threshold){if(y)tp++;else fp++;}
    else if(y)fn++;
    else tn++;
  }
  return {tp,fp,tn,fn,precision:tp+fp?tp/(tp+fp):null,recall:tp/(tp+fn)};
}
function thresholdExperiment(root,withCost){
  root.innerHTML=slider('ml-threshold','Seuil pour déclencher une alerte',0,1,.01,.5)+
    (withCost?slider('ml-miss-cost','Coût d’une urgence manquée (unités)',1,8,1,3):'')+
    '<div class="function-graph"></div><p class="plot-key">◆ Ticket urgent · ● Ticket ordinaire · Trait vertical pour le seuil</p><div class="ml-matrix"></div><p class="live-calculation" aria-live="polite"></p>';
  const field=root.querySelector('#ml-threshold'),cost=root.querySelector('#ml-miss-cost');
  function draw(){
    const t=+field.value,m=evaluateThreshold(t),x=score=>30+370*score;
    field.parentElement.querySelector('output').value=fmt(t);
    if(cost)cost.parentElement.querySelector('output').value=cost.value;
    const points=tickets.map(([score,y])=>y?`<path d="M${x(score)} 52l5 5-5 5-5-5z" fill="#975025"/>`:`<circle cx="${x(score)}" cy="82" r="4" fill="#326e5a"/>`).join('');
    root.querySelector('.function-graph').innerHTML=`<svg role="img" aria-label="Scores de douze tickets, seuil à ${fmt(t)}" viewBox="0 0 430 126"><rect x="${x(t)}" y="26" width="${400-x(t)}" height="73" fill="#f3e7d2"/><path d="M30 99h370" stroke="#b6c8bc"/><line x1="${x(t)}" y1="26" x2="${x(t)}" y2="99" stroke="#835b31" stroke-width="2"/>${points}<g class="plot-text"><text x="30" y="18">Au seuil et à droite · alerte</text><text x="28" y="116">0</text><text x="190" y="116">Score</text><text x="395" y="116">1</text></g></svg>`;
    root.querySelector('.ml-matrix').innerHTML=table(['Décision','Vraiment urgent','Vraiment ordinaire'],[['Alerte',m.tp+' VP',m.fp+' FP'],['Sans alerte',m.fn+' FN',m.tn+' VN']]);
    root.querySelector('.live-calculation').textContent=`Précision · ${pct(m.precision)}. Rappel · ${pct(m.recall)}.${cost?' Coût = '+m.fp+' × 1 + '+m.fn+' × '+cost.value+' = '+(m.fp+m.fn*Number(cost.value))+' unités.':''}`;
  }
  field.oninput=draw;if(cost)cost.oninput=draw;draw();
}

// Régression locale. Les égalités de distance sont départagées par la masse croissante.
const parcels=[5,5,6,6,9,7,9,9,12,10,12,13].map((time,i)=>[i+1,time]);
const externalParcels=[[1.5,5],[3.5,6],[6.5,8],[9.5,10],[11.5,13]];
function neighbors(train,x,k){
  return [...train].sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x)||a[0]-b[0]).slice(0,k);
}
function predictTime(train,x,k){return mean(neighbors(train,x,k).map(d=>d[1]));}
export function validationFolds(k){
  return [0,1,2].map(fold=>{
    const train=parcels.filter((_,i)=>i%3!==fold),held=parcels.filter((_,i)=>i%3===fold);
    return {train,held,error:mae(held.map(d=>d[1]),held.map(([x])=>predictTime(train,x,k)))};
  });
}
function validationExperiment(root,withTest){
  root.innerHTML='<div class="studio-tools"><label>Nombre de voisins k<select class="ml-k"><option>1</option><option>3</option><option>5</option></select></label><label>Pli affiché<select class="ml-fold"><option value="0">Premier pli</option><option value="1">Deuxième pli</option><option value="2">Troisième pli</option></select></label></div><div class="function-graph"></div><p class="plot-key">● Ajustement dans ce pli · ◇ Validation dans ce pli · Courbe de prédiction</p><div class="ml-fold-table"></div><p class="live-calculation" aria-live="polite"></p>'+
      (withTest?'<button class="soft ml-reveal">Figer k et évaluer sur 5 nouveaux colis</button><p class="ml-test" aria-live="polite"></p>':'');
  const kField=root.querySelector('.ml-k'),foldField=root.querySelector('.ml-fold');
  function draw(){
    const k=+kField.value,fold=+foldField.value,folds=validationFolds(k),{train,held}=folds[fold];
    const values=Array.from({length:251},(_,i)=>{const x=1+i*11/250;return [x,predictTime(train,x,k)];});
    const marks=parcels.map(([x,y],i)=>[x,y,i%3===fold]);
    root.querySelector('.function-graph').innerHTML=linePlot(marks,[{values,color:'#6e6490'}],12,14,'Masse (kg)','Temps (min)');
    root.querySelector('.ml-fold-table').innerHTML=table(['Pli','Colis réservés (kg)','Erreur moyenne'],folds.map((g,i)=>[i+1,g.held.map(d=>d[0]).join(', '),fmt(g.error)+' min']));
    const [x,y]=held[0],close=neighbors(train,x,k),p=predictTime(train,x,k);
    root.querySelector('.live-calculation').textContent=`Pour ${x} kg, les ${k} voisin(s) d’entraînement pèsent ${close.map(d=>d[0]).join(', ')} kg. Temps prédit ≈ ${fmt(p)} min, temps mesuré = ${y} min. L’erreur moyenne sur les trois plis vaut ${fmt(mean(folds.map(g=>g.error)))} min.`;
  }
  kField.onchange=draw;foldField.onchange=draw;
  if(withTest){
    const button=root.querySelector('.ml-reveal');
    button.onclick=()=>{
      if(kField.disabled){kField.disabled=false;button.textContent='Figer k et évaluer sur 5 nouveaux colis';root.querySelector('.ml-test').textContent='Le même lot final a déjà été observé. Un nouveau choix de k demanderait un autre lot pour une estimation indépendante.';return;}
      const k=+kField.value,predictions=externalParcels.map(([x])=>predictTime(parcels,x,k));
      kField.disabled=true;button.textContent='Rouvrir la comparaison';
      root.querySelector('.ml-test').textContent=`Après réajustement sur les 12 colis avec k = ${k}, l’erreur absolue moyenne vaut ${fmt(mae(externalParcels.map(d=>d[1]),predictions))} min sur les 5 nouveaux colis.`;
    };
  }
  draw();
}

export const mlLessons={"partager":{"title": "Séparer entraînement, validation et test", "symbol": "Erreur moyenne = somme des écarts absolus / nombre de mesures", "intro": "Une règle peut très bien retrouver les réponses qui ont servi à la construire. Comment savoir si elle sera encore utile quand la réponse sera inconnue ? Pour l’essayer, on met certaines observations de côté avant de régler le modèle.", "why": "Le modèle ajuste ses paramètres sur l’entraînement. La validation aide à choisir une configuration. Le test fournit une estimation finale une fois ces choix terminés.", "formula": "Erreur moyenne = somme des écarts absolus / nombre de mesures", "task": "Au soir du quatrième jour, compare l’erreur sur les jours connus à celle des jours réservés. Avance au soir du cinquième jour. Quelle mesure vient de changer de rôle ? Quelle prévision aurait-on réellement pu émettre ce soir-là ?", "check": "Que peux-tu annoncer le soir du cinquième jour ?", "answer": "Les 8 colis du cinquième jour font désormais partie du passé. La moyenne devient 26 ÷ 5 = 5,2 colis. Le dernier jour en apporte 10, soit un écart de 4,8. Cette seule journée donne encore peu de recul.", "topic": "esperance",experiment:splitDemo},
"fuite":{"title": "Repérer une fuite de données", "symbol": "score = réponses correctes / observations", "intro": "Évaluer exige que les informations réservées ne participent pas aux décisions d’entraînement.", "why": "Des mesures du même appareil peuvent partager des caractéristiques propres à son identité. Répartir les lignes au hasard peut laisser cette identité dans les deux lots.", "formula": "score = réponses correctes / observations", "exampleTitle": "Reconnaître les appareils", "steps": ["Un modèle mémorise la classe des identifiants A et B.", "Retrouver A au test mesure sa mémoire. Tester C demande de généraliser à une nouvelle identité."], "task": "Change le découpage et inspecte les identifiants vus.", "check": "Quel découpage convient pour de nouveaux appareils ?", "answer": "Réserver des appareils entiers correspond à cette question. Le bon découpage dépend du futur usage.", "topic": "esperance",experiment:leakageDemo},
"standardiser":{"title": "Mettre les mesures à une échelle comparable", "symbol": "z = (x−μ) / σ", "intro": "La géométrie d’un modèle dépend des unités des entrées.", "why": "Les distances additionnent des écarts par caractéristique. Une mesure exprimée avec de grands nombres peut dominer le choix même si son unité est arbitraire.", "formula": "z = (x−μ) / σ", "exampleTitle": "Diagnostiquer un moteur", "steps": ["Un écart de 10 mA et un écart de 1 degré ne sont pas directement comparables.", "Standardiser les deux entrées avec les références du lot d’entraînement rend leur échelle explicite."], "task": "Active puis désactive la standardisation et compare les voisins.", "check": "Faut-il recalculer la moyenne sur le test ?", "answer": "On réutilise la moyenne et la dispersion d’entraînement pour garder la même transformation et éviter une fuite.", "topic": "ecart-type",experiment:scaleDemo},
"reference":{"title": "Construire une prédiction de référence", "symbol": "MSE(c) = moyenne de (y−c)²", "intro": "Une référence simple donne une première performance à dépasser.", "why": "Prédire la même constante pour chaque entrée permet de juger si les caractéristiques ajoutent réellement de l’information. La meilleure constante dépend de la perte choisie.", "formula": "MSE(c) = moyenne de (y−c)²", "exampleTitle": "Un délai fixe", "steps": ["Pour 2, 4 et 9 minutes, la moyenne vaut 5.", "La médiane vaut 4. La moyenne minimise la somme des carrés, tandis que la médiane minimise la somme des valeurs absolues."], "task": "Déplace la prédiction constante. Compare les deux erreurs.", "check": "Pourquoi le meilleur réglage diffère-t-il selon la perte ?", "answer": "L’erreur quadratique donne plus de poids au délai extrême de 9 minutes. L’objectif définit ce que signifie améliorer.", "topic": "perte",experiment:baselineDemo},
"regulariser":{"title": "Limiter la taille des paramètres", "symbol": "Objectif = erreur + λw²", "intro": "La régularisation ajoute une préférence sur les paramètres à l’objectif d’ajustement.", "why": "Une pénalité quadratique favorise des poids plus petits. Elle peut réduire la sensibilité à un petit échantillon, en acceptant une erreur d’entraînement plus élevée.", "formula": "Objectif = erreur + λw²", "exampleTitle": "Choisir une pente plus modérée", "steps": ["À λ = 0, on minimise seulement l’erreur sur les mesures.", "Quand λ augmente, un même écart de poids coûte davantage. Le minimum de l’objectif se rapproche de zéro."], "task": "Change λ et observe la pente ajustée.", "check": "λ est-il appris comme w ?", "answer": "Dans cette expérience, λ est une configuration choisie par validation. w est réajusté pour chaque λ.", "topic": "derivee",experiment:ridgeDemo},
"seuil":{"title": "Transformer un score en décision", "symbol": "alerte = score ≥ seuil", "intro": "Un score de classification devient une décision lorsqu’on choisit un seuil.", "why": "Le seuil dépend du coût des erreurs. Déclencher plus facilement une alerte capture plus de cas positifs et peut augmenter les fausses alertes.", "formula": "alerte = score ≥ seuil", "exampleTitle": "Trier des tickets", "steps": ["Un ticket de score 0,61 est déclaré positif avec un seuil de 0,5.", "Avec un seuil de 0,7, il passe parmi les négatifs. Son étiquette réelle reste la même."], "task": "Déplace le seuil et suis les erreurs et leur coût.", "check": "Le score fixe-t-il le coût d’une fausse alerte ?", "answer": "Le coût vient du contexte d’usage. Il doit être choisi avant de sélectionner un seuil sur les données.", "topic": "bornes",experiment:root=>thresholdExperiment(root,true)},
"precision":{"title": "Lire précision et rappel", "symbol": "précision = VP/(VP+FP) ; rappel = VP/(VP+FN)", "intro": "Une matrice de confusion compte les quatre combinaisons entre prédiction et vérité.", "why": "La précision répond à la fiabilité des alertes émises. Le rappel répond à la fraction des positifs retrouvés. Leurs dénominateurs décrivent deux questions différentes.", "formula": "précision = VP/(VP+FP) ; rappel = VP/(VP+FN)", "exampleTitle": "Un filtre d’alertes", "steps": ["Si 3 alertes sur 4 sont justes, la précision vaut 75 %.", "S’il existe 6 cas positifs, ces mêmes 3 réussites donnent un rappel de 50 %."], "task": "Change le seuil et reconstruis les deux rapports à partir des comptes.", "check": "Que signifie la précision si aucune alerte n’est émise ?", "answer": "Son dénominateur est nul et la mesure est indéfinie. L’interface l’indique explicitement.", "topic": "esperance",experiment:root=>thresholdExperiment(root,false)},
"validation":{"title": "Comparer avec des plis de validation", "symbol": "erreur CV = moyenne des erreurs des plis", "intro": "La validation croisée réutilise plusieurs sous-ensembles pour mesurer l’effet d’un choix de modèle.", "why": "Pour chaque pli, on ajuste sur les autres plis et on mesure sur celui tenu à part. On moyenne ensuite les erreurs. Une évaluation finale utilise encore des données nouvelles.", "formula": "erreur CV = moyenne des erreurs des plis", "exampleTitle": "Combien de voisins pour prévoir un délai ?", "steps": ["Avec un voisin, une mesure isolée influence beaucoup la prédiction.", "Avec davantage de voisins, la moyenne est plus lisse mais peut perdre un détail utile. Les plis confrontent ces choix aux mêmes données."], "task": "Choisis k par validation, puis fige-le avant de révéler le lot final.", "check": "Peut-on choisir à nouveau k après avoir regardé le test ?", "answer": "Cela ferait du test un nouveau lot de validation. Une autre évaluation indépendante serait nécessaire.", "topic": "esperance",experiment:root=>validationExperiment(root,true)}};
export const mlLabs=[{id:'regression',title:'Atelier de régression',description:'Ajuster des polynômes et comparer entraînement et validation.',task:'Compare les degrés 1, 3 et 9.',lessons:['ajuster','generaliser','regulariser'],render:regressionStudio},{id:'triage',title:'Salle de tri des alertes',description:'Choisir un seuil selon les erreurs et leur coût.',task:'Cherche un seuil en examinant les faux positifs et les faux négatifs.',lessons:['seuil','precision'],render:root=>thresholdExperiment(root,true)},{id:'validation',title:'Banc de validation croisée',description:'Choisir un nombre de voisins puis consulter le test final.',task:'Fige k avant de révéler les nouveaux colis.',lessons:['validation','partager'],render:root=>validationExperiment(root,true)}];
