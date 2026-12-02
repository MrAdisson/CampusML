import {practiceLink} from './practice-cases.mjs';
import {roomGuides,chapterGuides} from './introductions.mjs';
import {networkLesson,networkLab} from './network-explorer.mjs';
import {deeperTheory,prerequisites} from './theory.mjs';
import {calculusLessons,calculusReadings} from './calculus.mjs';
import {mathLessons} from './math-path.mjs';
import {mathLabs} from './math-labs.mjs';
import {mlLessons,mlLabs} from './ml-path.mjs';
import {neuralLessons,neuralLabs} from './neural-path.mjs';
import {resources as foundationNotebooks} from './resources.mjs';
import {domains} from './domains.mjs';
const resources=[...foundationNotebooks,...Object.values(domains).flatMap(d=>d.notebooks)];
import {cover,icon,netArt,court} from './graphics.mjs';
import {surfaceSVG,mathTopics,mathExperiment,topicFor} from './math-studio.mjs';
import {regressionStudio,neuralStudio} from './model-studios.mjs';
import {bindWidget,courses} from './lessons.mjs';

export const rooms={
 math:{name:'MathClassroom',role:'Outils mathématiques',theme:'gradient',question:'Comment lire et manipuler les formules du machine learning ?',icon:'layers'},
 ml:{name:'MLClassroom',role:'Fondations du ML',theme:'policy',question:'Comment apprendre à partir de mesures et généraliser à de nouveaux exemples ?',icon:'target'},
 neural:{name:'NeuralClassroom',role:'Réseaux et deep learning',theme:'network',question:'Qu’apprend chaque couche quand on entraîne un réseau de neurones ?',icon:'chip'},
 rl:{name:'RLClassroom',role:'Apprendre par interaction',theme:'loop',question:'Comment un agent apprend-il à agir grâce aux conséquences de ses décisions ?',icon:'flask'}
};
const workshops={
 ml:{
  ajuster:{math:[],title:'Ajuster un modèle à des observations',symbol:'L = ½(ŷ − y)²',intro:'Apprendre à prédire, c’est partir de situations dont on connaît déjà la réponse pour construire une règle utilisable sur une nouvelle situation. Quand la réponse cherchée est un nombre, comme un volume ou une durée, on appelle cela une régression.',formula:'f(x) = wx     ·     e = f(x) − y     ·     L = ½e²',why:'Une droite passant par l’origine a un seul paramètre. Le poids w détermine comment la prédiction change avec x. La demi-erreur quadratique donne un score positif aux écarts des deux signes et permet de calculer une pente pour améliorer le poids.',task:'Tu mesures 4 litres après 2 minutes d’arrosage. Varie le débit supposé. Repère deux débits qui obtiennent des prédictions différentes pour la même perte.',answer:'À 1,5 et 2,5 L/min, on prédit 3 et 5 litres. Dans les deux cas, la perte vaut 0,5. Pour choisir une famille de modèles, il faudra aussi examiner des mesures différentes de celles qui servent à ajuster w.',topic:'derivee',experiment:root=>bindWidget('loss',root)},
  generaliser:{title:'Observer le surapprentissage',symbol:'MSE',intro:'Un modèle généralise quand il prédit correctement de nouvelles observations issues du même phénomène. Une courbe assez flexible peut aussi apprendre les irrégularités accidentelles de l’échantillon.',formula:'MSE = (1/n) Σᵢ (f(xᵢ) − yᵢ)²',why:'Le degré d fixe la complexité d’un polynôme. Pour chaque degré, on ajuste ses coefficients par moindres carrés sur les dix observations vertes. Les mesures orange restent à part pour choisir le degré par validation. Une évaluation finale indépendante demanderait encore un jeu de test.',task:'Commence au degré 1, puis essaie 3 et 9. Compare les erreurs et regarde ce qui se passe entre les points et près des bords. À chaque essai, les deux jeux de mesures sont identiques.',answer:'Au degré 9, dix coefficients permettent d’interpoler dix points d’abscisses distinctes. L’erreur d’entraînement peut atteindre zéro alors que les oscillations de la courbe augmentent l’erreur de validation. Le degré qui généralise le mieux dépend des données.',topic:'esperance',experiment:regressionStudio}
 },
 neural:{
  neurone:{title:'Construire une représentation',symbol:'h = tanh(w · x + b)',intro:'Une représentation est une nouvelle description de l’entrée. Un neurone combine les mesures selon ses poids, décale la somme par son biais, puis applique une activation.',formula:'z = w₁x₁ + w₂x₂ + b     ·     h = tanh(z)',why:'Le produit scalaire additionne les contributions de toutes les entrées. L’activation rend cette transformation non linéaire. Avec des transformations purement affines, composer plusieurs couches reviendrait encore à une seule transformation affine.',task:'Pour deux capteurs normalisés, garde x₁ = 0,6 et x₂ = −0,2. Déplace le poids du premier capteur. À quel réglage les contributions s’annulent-elles ?',answer:'Avec w₂ = 1 et b = 0, la somme est nulle vers w₁ = ⅓. Chaque neurone peut placer ce seuil ailleurs. Deux neurones produisent deux coordonnées cachées pour représenter le même point.',topic:'activation',experiment:root=>bindWidget('neuron',root)},
  separer:{title:'Séparer deux demi-lunes',symbol:'∂L/∂w',intro:'Un classifieur binaire donne une probabilité à la classe 1. Deux demi-lunes imbriquées sont difficiles à séparer avec une seule droite. Un réseau peut transformer l’espace pour rendre une séparation linéaire plus efficace.',formula:'h = tanh(Wx + b)     ·     p = 1 / (1 + exp(−(v · h + c)))',why:'Deux neurones cachés produisent h₁ et h₂. Dans cet espace, la frontière p = 0,5 est la droite v · h + c = 0. La perte d’un point est −ln(p) pour la classe 1 et −ln(1−p) pour la classe 0. Une erreur confiante coûte cher. La rétropropagation ajuste tous les poids à partir de cette perte.',task:'Entraîne le réseau par lots de 50 époques. Un même point apparaît dans les deux fenêtres. À gauche, ses coordonnées restent les données mesurées. À droite, sa position change avec les poids. Observe à quel moment la droite sépare mieux les couleurs.',answer:'Le réseau déplace les représentations cachées et la frontière. Une époque parcourt les 64 points une fois. Le score affiché mesure l’ajustement sur ces points. Pour évaluer la généralisation, il faudrait des points gardés à part, comme dans MLClassroom.',topic:'chaine',experiment:neuralStudio}
 }
};
export const units={math:{...mathTopics,...mathLessons,...calculusLessons},ml:{...workshops.ml,...mlLessons},neural:{architecture:networkLesson,...workshops.neural,...neuralLessons}};
export const laboratories={math:mathLabs,ml:mlLabs,neural:[networkLab,...neuralLabs]};
export const chapters={
 math:[
  ['Maths pures · Fonctions et opérations',['fonction','puissance','racine','exponentielle','logarithme']],
  ['Maths pures · Du changement à la dérivée',['secante','tangente','usuelles','linearite','produitDerive','quotient','composition','derivee','calculPartiel','gradient','chaine','pas','bilanDerive']],
  ['Maths pures · Algèbre linéaire',['produit','matrice','norme']],
  ['Maths pures · Probabilités',['esperance','variance','ecart-type']],
  ['Applications au machine learning',['perte','combinaison','activation','somme','bonus','bornes']]
 ],
 ml:[['D’une première prédiction aux données',['ajuster','partager','fuite','standardiser']],['Prédire et généraliser',['reference','generaliser','regulariser','validation']],['Décider avec un score',['seuil','precision']]],
 neural:[['Calculer une prédiction',['architecture','neurone','couche-affine','softmax']],['Entraîner le réseau',['retropropagation','initialisation','mini-lots','separer']]]
};
const roomPath=id=>id==='rl'?'accueil':id;
const introArt={
  math:()=>surfaceSVG(),ml:()=>'<svg viewBox="0 0 295 130" aria-hidden="true"><path d="M25 97 Q90 109 142 62T266 32" fill="none" stroke="#9e658e" stroke-width="2.6"/>'+[[39,94],[66,99],[89,83],[119,87],[153,54],[174,39],[200,46],[227,28],[251,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#ad799d"/>`).join('')+'</svg>',
  neural:()=>'<svg viewBox="0 0 295 130" aria-hidden="true">'+netArt()+'</svg>',rl:()=>court()
};
export function campusHome(main){
 const group=(title,ids)=>`<section><div class="section-head"><h2>${title}</h2></div><div class="campus-cards">${ids.map(id=>{
  const r=rooms[id];
  return `<a class="course-card" href="#${roomPath(id)}"><div class="cover ${r.theme} campus-art">${introArt[id]()}</div><div class="card-copy"><span class="tag ${r.theme}">${r.role}</span><h3>${r.name}</h3><p>${r.question}</p></div></a>`;
 }).join('')}</div></section>`;
 main.innerHTML=`<div class="page-head"><h1>Campus ML</h1><p>Comprendre les données, apprendre à construire un modèle et vérifier ses décisions.</p></div>
 <section class="hero campus-hero"><div class="hero-text"><div class="hero-label">${icon('book',16)} COMMENCER ICI</div><h2>Se repérer dans le machine learning</h2><p>Qu’apprend le modèle ? Où interviennent les réseaux, le RL, les images ou le texte ? Situe chaque sujet et choisis ton premier cours.</p><div class="hero-actions"><a class="hero-cta" href="#reperes">${icon('book',16)} Ouvrir le guide du campus</a></div></div><div class="hero-visual">${introArt.neural()}</div></section>
 ${group('Fondations et méthodes',['math','data','ml','neural','rl'])}
 ${group('Domaines d’application',['vision','language','timeseries'])}`;
}
const chapterDescriptions={
 math:['Lire les fonctions usuelles et comprendre ce que leurs opérations changent.','Construire la dérivée, puis suivre une direction qui réduit la perte.','Combiner des mesures et transformer leurs coordonnées.','Relier les probabilités à la moyenne et à la dispersion.','Retrouver ces outils dans les objectifs et les mises à jour des modèles.'],
 ml:['Faire une prédiction, mesurer son erreur et choisir les observations qui permettront de la vérifier.','Ajuster des paramètres et choisir la complexité à partir de nouvelles observations.','Passer des scores aux décisions et mesurer les erreurs.'],
 neural:['Suivre les calculs des entrées jusqu’aux probabilités.','Remonter les gradients et observer les représentations apprises.']
};
for(const [id,domain] of Object.entries(domains)){
 rooms[id]=domain.room;
 units[id]=domain.lessons;
 chapters[id]=domain.chapters;
 laboratories[id]=domain.labs;
 introArt[id]=domain.art;
 chapterDescriptions[id]=domain.descriptions;
}

export function roomNavigation(id,active='home'){
 const sections=[['home','Vue d’ensemble','home'],['cours','Parcours','book'],['labs','Laboratoire','flask'],['notebooks','Notebooks','note']];
 return '<div class="rl-nav">'+sections.map(([key,title,ico])=>`<a href="#${id}${key==='home'?'':'/'+key}" ${key===active?'aria-current="page"':''}>${icon(ico,15)}${title}</a>`).join('')+'</div>';
}
function pathsFor(id){
 if(id==='rl')return courses.map(c=>({name:c.title,href:'#parcours/'+c.id,guide:chapterGuides.rl[c.id]}));
 return chapters[id].map(([title,keys],index)=>({name:title.replace('Maths pures · ',''),href:'#'+id+'/cours/'+index,guide:chapterGuides[id][keys[0]]}));
}
export function introductionLink(id){
 return `<a class="text-link" href="#${id}/introduction">Introduction à ${rooms[id].name}</a>`;
}
export function roomStart(id){
 const g=roomGuides[id];
 return `<section class="panel study-start"><h2>${g.title}</h2><p>${g.lead}</p><a class="primary" href="#${id}/introduction">Commencer par l’introduction</a></section>`;
}
export function renderIntroduction(main,id){
 const g=roomGuides[id], paths=pathsFor(id);
 main.innerHTML=`<a class="text-link back" href="#${roomPath(id)}">Vue d’ensemble de ${rooms[id].name}</a>
 <article class="lesson orientation study-guide"><div class="eyebrow">${rooms[id].name} · Introduction</div><h1>${g.title}</h1>
 <p class="lead">${g.lead}</p>${g.paragraphs.map(p=>'<p>'+p+'</p>').join('')}
 <h2>Comment les parcours s’enchaînent</h2><ol class="study-paths">${paths.map(p=>`<li><a class="concept-link" href="${p.href}">${p.name}</a><p>${p.guide[0]}</p></li>`).join('')}</ol>
 <a class="primary" href="${paths[0].href}">Ouvrir le premier parcours</a>${practiceLink(id)}</article>`;
}
function chapterOpening(guide,lessonPath,label){
 const [question,concept,journey]=guide;
 return `<section class="lesson study-guide"><h2>${question}</h2><p>${concept}</p><p>${journey}</p>
 <a class="primary" href="#${lessonPath}">${label}</a></section><div class="section-head"><h2>Les leçons du parcours</h2></div>`;
}
export function rlChapter(main,course,done){
 const next=course.lessons.findIndex((_,i)=>!done.includes(course.id+'/'+i));
 const index=Math.max(0,next);
 main.innerHTML=`<a class="text-link back" href="#parcours">Tous les parcours</a>
 <div class="page-head"><div class="eyebrow">RLClassroom</div><h1>${course.title}</h1>${introductionLink('rl')}</div>
 ${chapterOpening(chapterGuides.rl[course.id],'lecon/'+course.id+'/'+index,next<0?'Relire la première leçon':next===0?'Commencer la première leçon':'Reprendre le parcours')}
 <div class="note-list">${course.lessons.map((l,i)=>`<a class="note-row" href="#lecon/${course.id}/${i}"><span class="note-icon">${icon(done.includes(course.id+'/'+i)?'check':'book',21)}</span><strong>${l.title}</strong></a>`).join('')}</div>`;
}
function sectionHead(title,ico,href,label){
 return `<div class="section-head"><div class="section-title"><span class="section-icon">${icon(ico,20)}</span><h2>${title}</h2></div>${href?`<a class="text-link" href="${href}">${label}</a>`:''}</div>`;
}
function chapterCard(id,index,isDone){
 const [title,keys]=chapters[id][index],completed=keys.filter(k=>isDone(id+'/'+k)).length;
 const tag=id==='math'?(index<4?'Maths pures':'Applications au ML'):rooms[id].name;
 const drawing=id==='math'?['gradient','gradient','network','bandits','policy'][index]:rooms[id].theme;
 return `<a class="course-card" href="#${id}/cours/${index}">${domains[id]?'<div class="cover '+drawing+' campus-art">'+introArt[id]()+'</div>':cover(drawing)}<div class="card-copy"><span class="tag ${rooms[id].theme}">${tag}</span><h3>${title.replace('Maths pures · ','')}</h3><p>${chapterDescriptions[id][index]}</p><div class="card-meta"><span>${icon('book',15)}${keys.length} leçons</span><i></i><span>${completed} / ${keys.length} terminées</span></div></div></a>`;
}
function notebookRows(id){
 return resources.filter(r=>r.room===id).map(r=>`<a class="note-row" href="#${id}/notebooks/${r.id}"><span class="note-icon">${icon('note',21)}</span><span><strong>${r.title}</strong><small>Expérience Python guidée et exercices</small></span><span class="filetype">.ipynb</span></a>`).join('');
}
export function roomHome(main,id,isDone){
 const featured={math:'relief',ml:'regression',neural:'schema'};
 const lab=laboratories[id].find(l=>l.id===featured[id])||laboratories[id][0];
 main.innerHTML=`<div class="page-head"><h1>${rooms[id].name}</h1><p>${rooms[id].question}</p></div>
 ${roomStart(id)}<section class="hero campus-hero"><div class="hero-text"><div class="hero-label">${icon('flask',15)} LABORATOIRE INTERACTIF</div><h2>${lab.title}</h2><p>${lab.description}</p><div class="hero-actions"><a class="hero-cta" href="#${id}/labs/${lab.id}">${icon('play',16)} Ouvrir le laboratoire</a></div></div><div class="hero-visual">${introArt[id]()}</div></section>
 <section>${sectionHead('Parcours d’apprentissage','book','#'+id+'/cours','Voir les parcours')}<div class="cards">${chapters[id].slice(0,3).map((_,i)=>chapterCard(id,i,isDone)).join('')}</div></section>
 <section>${sectionHead('Notebooks pratiques','note','#'+id+'/notebooks','Tous les notebooks')}<div class="note-list">${notebookRows(id)}</div></section>`;
}
export function roomIndex(main,id,isDone,selected){
 const index=Number(selected),chapter=/^\d+$/.test(selected||'')?chapters[id][index]:null;
 if(chapter){
  const [title,keys]=chapter;
  const next=keys.find(k=>!isDone(id+'/'+k));
  const opening=chapterOpening(chapterGuides[id][keys[0]],id+'/'+(next||keys[0]),!next?'Relire la première leçon':next===keys[0]?'Commencer la première leçon':'Reprendre le parcours');
  main.innerHTML=`<a class="text-link back" href="#${id}/cours">Tous les parcours</a><div class="page-head"><div class="eyebrow">${rooms[id].name}</div><h1>${title.replace('Maths pures · ','')}</h1>${introductionLink(id)}</div>${opening}<div class="note-list">${keys.map(key=>{const l=units[id][key];return `<a class="note-row" href="#${id}/${key}"><span class="note-icon">${icon(isDone(id+'/'+key)?'check':'book',21)}</span><span><strong>${l.title}</strong><small>${l.symbol}</small></span></a>`;}).join('')}</div>`;
  return;
 }
 main.innerHTML=`<div class="page-head"><h1>Parcours d’apprentissage</h1><p>${rooms[id].question}</p>${introductionLink(id)}</div>`+(id==='math'?
 `<section>${sectionHead('Maths pures','layers')}<div class="cards catalog">${chapters[id].slice(0,4).map((_,i)=>chapterCard(id,i,isDone)).join('')}</div></section><section>${sectionHead('Applications au machine learning','chip')}<div class="cards catalog">${chapterCard(id,4,isDone)}</div></section>`:
 `<div class="cards catalog">${chapters[id].map((_,i)=>chapterCard(id,i,isDone)).join('')}</div>`);
}
export function roomNotebooks(main,id,key){
 const notebook=resources.find(r=>r.room===id&&r.id===key);
 if(!notebook){main.innerHTML=`<div class="page-head"><h1>Notebooks pratiques</h1><p>Des expériences Python à télécharger et à modifier dans Jupyter ou VS Code.</p></div><div class="note-list">${notebookRows(id)}</div>`;return;}
 main.innerHTML=`<a class="text-link back" href="#${id}/notebooks">Tous les notebooks</a><div class="page-head"><h1>${notebook.title}</h1><p>Calcule, modifie les hypothèses et compare tes résultats aux cellules de vérification.</p></div><article class="panel notebook"><h2>Expérience Python guidée</h2><p>Le notebook présente la théorie, déroule un calcul puis propose des exercices et leur interprétation. Ouvre-le avec un noyau Python 3 et exécute les cellules dans l’ordre. La bibliothèque standard suffit.</p><div class="button-row"><a class="primary" href="${notebook.file}" download>${icon('download',16)} Télécharger le notebook</a><a class="text-link" href="#${id}/${notebook.lesson}">Ouvrir la leçon associée</a></div></article>`;
}
export function roomLabs(main,id,key){
 const labs=laboratories[id],lab=labs.find(l=>l.id===key)||labs[0];
 main.innerHTML=`<div class="lab-switch" role="navigation" aria-label="Expériences du laboratoire">${labs.map(l=>`<a href="#${id}/labs/${l.id}" ${l===lab?'aria-current="page"':''}>${l.title}</a>`).join('')}</div>
 <div class="page-head"><div class="eyebrow">${rooms[id].name} · LABORATOIRE</div><h1>${lab.title}</h1><p>${lab.description}</p></div>
 <article class="panel"><h2>À toi d’expérimenter</h2><p>${lab.task}</p><div id="lab-widget"></div></article>
 <section class="panel related-lessons"><h2>Leçons associées</h2><div class="button-row">${lab.lessons.map(slug=>`<a class="soft" href="#${id}/${slug}">${units[id][slug].title}</a>`).join('')}</div></section>`;
 lab.render(main.querySelector('#lab-widget'));
}
export function mathAside(topic,formula){
 const l=units.math[topic];
 return `<details class="math-aside"><summary class="formula"><span>${formula}</span><small>${icon('book',15)} Déplier la formule</small></summary><div class="math-note"><b>${l.title}</b><p>${l.intro}</p><p class="origin-calculation"></p><a class="soft detour" href="#math/${topic}">Manipuler dans MathClassroom</a></div></details>`;
}
export function renderUnit(main,id,key,{origin,context,finished,onComplete}){
 const unit=units[id][key],room=rooms[id];
 const reading=unit.reading||(id==='math'?calculusReadings[key]:null);
 const theory=deeperTheory[id]?.[key]||'';
 const prerequisiteLinks=(unit.math||prerequisites[id]?.[key]||[]).map(slug=>'<a href="#math/'+slug+'?depuis='+encodeURIComponent(id+'/'+key)+'">'+units.math[slug].title+'</a>').join(' · ');
 const chapterIndex=chapters[id].findIndex(([,keys])=>keys.includes(key));
 const [chapterTitle,chapterKeys]=chapters[id][chapterIndex];
 const originLink=origin?`<a class="soft back return-to-lesson" href="#${origin.path}">Reprendre « ${origin.title} »</a>`:'';
 main.innerHTML=`${originLink}<a class="text-link back" href="#${id}/cours/${chapterIndex}">Introduction au parcours · ${chapterTitle.replace('Maths pures · ','')}</a><div class="lesson-layout"><article class="lesson"><div class="eyebrow">${room.name}</div>
 <h1>${unit.title}</h1>${key===chapterKeys[0]?'<p class="opening-question">'+chapterGuides[id][key][3]+'</p>':''}${reading?reading:`<p class="lead">${unit.intro}</p>${theory}${unit.topic?mathAside(unit.topic,unit.formula):`<div class="formula">${unit.formula}</div>`}
 ${theory?'':`<h2>D’où vient le calcul ?</h2><p>${unit.why}</p>`}
 ${unit.steps?`<div class="lesson-example"><div class="eyebrow">Exemple</div><h2>${unit.exampleTitle}</h2><ol class="worked-example">${unit.steps.map(step=>`<li>${step}</li>`).join('')}</ol></div>`:''}`}
 ${prerequisiteLinks?'<p class="prerequisite-links">Notions à retrouver au besoin · '+prerequisiteLinks+'</p>':''}
 <div class="experiment"><h2>${icon('flask')} À toi d’expérimenter</h2><p>${unit.task}</p><div id="widget"></div></div>
 <details class="lesson-check"><summary>${unit.check||'Interpréter le résultat'}</summary><p>${unit.answer}</p></details>
 <div class="lesson-footer"><button id="finish" class="primary" ${finished?'disabled':''}>${finished?'Leçon terminée':'Marquer comme terminée'}</button>${originLink||`<a class="text-link" href="#${id}/cours/${chapterIndex}">Retour au parcours</a>`}</div></article><aside class="lesson-index panel"><div class="eyebrow">DANS CE PARCOURS</div><h3>${chapterTitle.replace('Maths pures · ','')}</h3>${chapterKeys.map(slug=>`<a class="${slug===key?'current':''}" href="#${id}/${slug}">${slug===key&&finished?icon('check',16):''}${units[id][slug].title}</a>`).join('')}</aside></div>`;
 if(id==='math'){
  const related=courses.flatMap(c=>c.lessons.flatMap((l,i)=>topicFor[l.widget]===key?[['lecon/'+c.id+'/'+i,'RLClassroom',l.title]]:[]));
  for(const [group,list] of Object.entries(units).filter(([id])=>id!=='math'))for(const [slug,l] of Object.entries(list))if(l.topic===key||l.math?.includes(key))related.push([group+'/'+slug,rooms[group].name,l.title]);
  if(related.length)main.insertAdjacentHTML('beforeend',`<section class="panel related-lessons"><h2>Où intervient cette notion ?</h2><div class="button-row">${related.map(([link,name,title])=>`<a class="soft" href="#${link}">${name} · ${title}</a>`).join('')}</div></section>`);
 }
 const following=chapterKeys[chapterKeys.indexOf(key)+1];
 const next=following?{href:id+'/'+following,label:'Leçon suivante'}:chapters[id][chapterIndex+1]?{href:id+'/cours/'+(chapterIndex+1),label:'Découvrir le parcours suivant'}:null;
 const associated=laboratories[id].filter(l=>l.lessons.includes(key));
 main.querySelector('.lesson-footer').insertAdjacentHTML('beforeend',next?`<a class="text-link" href="#${next.href}">${next.label}</a>`:'');
 if(associated.length)main.insertAdjacentHTML('beforeend',`<section class="panel related-lessons"><h2>Expérimenter dans le laboratoire</h2><div class="button-row">${associated.map(l=>`<a class="soft" href="#${id}/labs/${l.id}">${l.title}</a>`).join('')}</div></section>`);
 const widget=main.querySelector('#widget');
 if(unit.experiment)unit.experiment(widget);
 else if(id==='math')mathExperiment(key,widget,context);
 else unit.experiment(widget);
 const finish=main.querySelector('#finish');
 finish.onclick=()=>{onComplete();finish.textContent='Leçon terminée';finish.disabled=true;};
}
