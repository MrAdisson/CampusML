import {attachPractice} from './practice-cases.mjs';
import {attachFormulaReading} from './formula-readings.mjs';
import {chapterGuides} from './introductions.mjs';
import {renderOrientation} from './orientation.mjs';
import {linkConcepts} from './knowledge.mjs';
import {roomStart,renderIntroduction,introductionLink,rlChapter,campusHome,roomIndex,roomHome,roomNavigation,roomNotebooks,roomLabs,renderUnit,units,rooms,mathAside} from './campus.mjs';
import {topicFor} from './math-studio.mjs';
import {icon,court,cover} from './graphics.mjs';
import {courses,bindWidget} from './lessons.mjs';
import {renderLab} from './lab.mjs';
import {renderCourier} from './courier.mjs';
import {labTabs,renderBandits,renderPlanner} from './field-labs.mjs';
const main=document.querySelector('main'),nav=document.querySelector('nav');
const items=[['accueil','Vue d’ensemble','home'],['parcours','Parcours','book'],['laboratoire','Laboratoire','flask'],['notebooks','Notebooks','note']];
const storageKey='rlclassroom:lessons:v1';
let done=[];
try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(data))done=[...new Set(data)].filter(x=>courses.some(c=>c.lessons.some((_,i)=>x===c.id+'/'+i)));}catch{}
const campusKey='campus-ml:completed:v1';
const unitIds=new Set(Object.entries(units).flatMap(([room,list])=>Object.keys(list).map(id=>room+'/'+id)));
let campusDone=new Set();
try{const saved=JSON.parse(localStorage.getItem(campusKey)||'[]');if(Array.isArray(saved))campusDone=new Set(saved.filter(id=>unitIds.has(id)));}catch{}
const total=courses.reduce((count,c)=>count+c.lessons.length,0)+unitIds.size;
function progress(){
 const count=done.length+campusDone.size;
 const percent=Math.round(count/total*100);
 document.querySelector('#percent').textContent=percent+' %';
 document.querySelector('#progress').style.width=percent+'%';
 document.querySelector('#completed').textContent=count+' / '+total+' leçons terminées';
}
function navigation(room,active){
 const links=[['campus','Accueil du campus','home'],...Object.entries(rooms).map(([id,r])=>[id==='rl'?'accueil':id,r.name,r.icon])];
 nav.innerHTML=links.map(([id,label,ico])=>{
  const selected=id==='accueil'?room==='rl':room===id;
  if(id==='campus')return `<a href="#campus" data-nav="campus" ${selected?'aria-current="page"':''}>${icon(ico,19)}${label}</a>`;
  const current=selected?' class="classroom-link is-open" aria-current="location"':' class="classroom-link"';
  let children='';
  if(selected){
   children=room==='rl'?'<div class="rl-nav">'+items.map(([key,title,symbol])=>`<a href="#${key}" data-nav="${key}" ${active===key?'aria-current="page"':''}>${icon(symbol,15)}${title}</a>`).join('')+'</div>':roomNavigation(room,active);
  }
  return `<div class="classroom-group" role="group" aria-label="${label}"><a href="#${id}" data-nav="${id}"${current}>${icon(ico,19)}${label}</a>${children}</div>`;
 }).join('');
}
document.querySelector('#avatar').innerHTML=icon('user');
document.querySelector('.skip').onclick=e=>{e.preventDefault();main.focus();};
const menu=document.querySelector('#menu');menu.innerHTML=icon('menu');menu.onclick=()=>{const open=document.body.classList.toggle('menu-open');menu.setAttribute('aria-expanded',String(open));};
function card(c){
 const count=c.lessons.filter((_,i)=>done.includes(c.id+'/'+i)).length;
 return '<a class="course-card" href="#parcours/'+c.id+'">'+cover(c.id)+'<div class="card-copy"><span class="tag '+c.id+'">'+c.tag+'</span><h3>'+c.title+'</h3><p>'+c.summary+'</p><div class="card-meta"><span>'+icon('book',15)+c.lessons.length+' leçons</span><i></i><span>'+icon('clock',15)+c.time+' min</span>'+(count===c.lessons.length?icon('check',16):'')+'</div></div></a>';
}
const notebooks=[
 {id:'gradient',title:'Un gradient à la main',summary:'Comparer une dérivée analytique à une pente mesurée en Python.',file:'gradient.ipynb',tag:'Machine learning',code:'def perte(w):\n    return (2 * w - 4) ** 2 / 2\n\nw, h = 0.5, 1e-5\npente = (perte(w + h) - perte(w - h)) / (2 * h)\nprint(pente, (2 * w - 4) * 2)'},
 {id:'policy',title:'Autopsie d’un pas PPO',summary:'Recalculer les avantages et suivre le clipping sur un mini-lot.',file:'ppo.ipynb',tag:'Policy gradient',code:'def objectif(ratio, avantage, epsilon=0.2):\n    borne = min(1 + epsilon, max(1 - epsilon, ratio))\n    return min(ratio * avantage, borne * avantage)\n\nfor a in (-1, 1):\n    print([objectif(r, a) for r in (0.6, 1, 1.4)])'}
];
const head=(title,desc)=>'<div class="page-head"><h1>'+title+'</h1><p>'+desc+'</p></div>';
function noteRow(n){return '<a class="note-row" href="#notebook/'+n.id+'"><span class="note-icon">'+icon('note',21)+'</span><span><strong>'+n.title+'</strong><small>'+n.summary+'</small></span><span class="filetype">.ipynb</span></a>';}
function home(){
 main.innerHTML=head('RLClassroom','Ton espace pour comprendre et expérimenter l’apprentissage par renforcement.')+roomStart('rl')+
 '<section class="hero"><div class="hero-text"><div class="hero-label">'+icon('flask',15)+' LABORATOIRE INTERACTIF</div><h2>Paddle RL</h2><p>Entraîne un agent à rattraper une balle et observe son réseau de neurones évoluer.</p><div class="hero-actions"><a class="hero-cta" href="#laboratoire">'+icon('play',16)+'Ouvrir le laboratoire</a><a class="hero-code" href="#laboratoire/code">'+icon('code',16)+'Sous le capot</a></div></div><div class="hero-visual">'+court()+'</div></section>'+
 '<section><div class="section-head"><div class="section-title"><span class="section-icon">'+icon('book',20)+'</span><h2>Parcours d’apprentissage</h2></div><a class="text-link" href="#parcours">Voir les parcours</a></div><div class="cards">'+courses.slice(0,3).map(card).join('')+'</div></section>'+
 '<section><div class="section-head"><div class="section-title"><span class="section-icon">'+icon('note',20)+'</span><h2>Notebooks pratiques</h2></div><a class="text-link" href="#notebooks">Tous les notebooks</a></div><div class="note-list">'+notebooks.map(noteRow).join('')+'</div></section>';
}
function catalog(){
 main.innerHTML=head('Parcours d’apprentissage','Un chemin des premières prédictions aux politiques qui apprennent à agir.')+introductionLink('rl')+'<div class="cards catalog">'+courses.map(card).join('')+'</div>';
}
function lesson(c,i){
 const l=c.lessons[i],id=c.id+'/'+i,key=done.includes(id);
 const next=i+1<c.lessons.length?'lecon/'+c.id+'/'+(i+1):courses.indexOf(c)<courses.length-1?'parcours/'+courses[courses.indexOf(c)+1].id:'parcours';
 const source=l.link ? `<a class="text-link" href="${l.link[1]}" target="_blank" rel="noopener">${l.link[0]}</a>` : '';
 const contents=c.lessons.map((item,j)=>{
  const marker=done.includes(c.id+'/'+j) ? icon('check',16) : `<span>${j+1}</span>`;
  return `<a class="${j===i?'current':''}" href="#lecon/${c.id}/${j}">${marker}${item.title}</a>`;
 }).join('');
 main.innerHTML=`
  <a class="text-link back" href="#parcours/${c.id}">Introduction au parcours · ${c.title}</a>
  <div class="lesson-layout">
   <article class="lesson">
    <div class="eyebrow">${c.tag} · LEÇON ${i+1} / ${c.lessons.length}</div>
    <h1>${l.title}</h1>${i===0?'<p class="opening-question">'+chapterGuides.rl[c.id][3]+'</p>':''}
    <p class="lead">${l.theory}</p>
    ${c.id==='network'?`<p><a class="concept-link" href="#neural/architecture?depuis=${encodeURIComponent('lecon/'+id)}">Suivre les entrées, les poids et la sortie dans le schéma interactif de NeuralClassroom</a></p>`:''}
    ${mathAside(topicFor[l.widget],l.formula)}<p>${l.notation}</p>
    <div class="lesson-example"><div class="eyebrow">Exemple</div><h2>${l.exampleTitle}</h2>
    <p>${l.intro}</p><h3>${l.question}</h3><p>${l.setup}</p></div>
    <ol class="worked-example">${l.steps.map(step=>`<li>${step}</li>`).join('')}</ol>
    <div class="experiment">
     <h2>${icon('flask')} À toi d’expérimenter</h2>
     <p>${l.task}</p><div id="widget"></div>
    </div>
    <div class="lesson-check">
     <h2>${l.check}</h2>
     <details><summary>Vérifier mon raisonnement</summary><p>${l.answer}</p></details>
    </div>
    <p>${l.after}</p>${c.lab?`<p><a class="soft" href="#laboratoire/${c.lab}">Essayer dans le laboratoire</a></p>`:''}${source}
    <div class="lesson-footer">
     <button id="finish" class="primary">${key?'Leçon terminée':'Marquer comme terminée'}</button>
     <a class="text-link" href="#${next}">${next==='parcours'?'Retour aux parcours':next.startsWith('parcours/')?'Découvrir le parcours suivant':'Leçon suivante'}</a>
    </div>
   </article>
   <aside class="lesson-index panel"><div class="eyebrow">DANS CE PARCOURS</div><h3>${c.title}</h3>${contents}</aside>
  </div>`;
 bindWidget(l.widget,main.querySelector('#widget'));
 const b=main.querySelector('#finish');b.disabled=key;b.onclick=()=>{if(!done.includes(id))done.push(id);try{localStorage.setItem(storageKey,JSON.stringify(done));}catch{}progress();b.textContent='Leçon terminée';b.disabled=true;main.querySelector('.lesson-index .current').innerHTML=icon('check',16)+l.title;};
}
function notes(n){
 if(!n){main.innerHTML=head('Notebooks pratiques','Des expériences Python à télécharger et à modifier dans Jupyter ou VS Code.')+'<div class="note-list">'+notebooks.map(noteRow).join('')+'</div>';return;}
 main.innerHTML='<a class="text-link back" href="#notebooks">Tous les notebooks</a>'+head(n.title,n.summary)+'<article class="panel notebook"><span class="tag '+n.id+'">'+n.tag+'</span><h2>Extrait du notebook</h2><pre><code></code></pre><p>Ouvre le fichier avec un noyau Python 3, puis exécute les cellules dans l’ordre. Les exercices utilisent uniquement la bibliothèque standard.</p><div class="button-row"><a class="primary" download href="'+n.file+'">'+icon('download',16)+' Télécharger le notebook</a><a class="text-link" href="#lecon/'+n.id+'/0">Ouvrir la leçon associée</a></div></article>';
 main.querySelector('code').textContent=n.code;
}
let cleanup, currentPath='';
const originCache=new Map();
function identifyLesson(path){
 const [group,id,index]=path.split('/');
 if(group==='lecon'){
  const c=courses.find(item=>item.id===id);
  if(!c||!/^\d+$/.test(index)||String(Number(index))!==index||path!=='lecon/'+id+'/'+index)return null;
  const l=c.lessons[Number(index)];
  return l?{path,title:l.title,topic:topicFor[l.widget],kind:l.widget}:null;
 }
 if(Object.hasOwn(units,group)&&Object.hasOwn(units[group],id)&&path===group+'/'+id){
  const u=units[group][id];
  return {path,title:u.title,topic:u.topic||id,kind:id==='ajuster'?'loss':id};
 }
 return null;
}
function currentCalculation(){
 const widget=main.querySelector('#widget');
 if(!widget)return '';
 const readout=widget.querySelector('.live-calculation')?.textContent;
 if(readout)return readout;
 return [...widget.querySelectorAll('.field-bars>div')].map(row=>Array.from(row.querySelectorAll('span,b'),e=>e.textContent).join(' = ')).join(' · ');
}
function connectFormula(source){
 const aside=main.querySelector('.math-aside');
 if(!aside||!source)return;
 const note=aside.querySelector('.origin-calculation');
 const update=()=>{note.textContent=currentCalculation();};
 aside.addEventListener('toggle',update);
 const widget=main.querySelector('#widget');
 widget.addEventListener('input',update);widget.addEventListener('click',update);
 aside.querySelector('.detour').href='#math/'+source.topic+'?depuis='+encodeURIComponent(source.path);
}
function route(){
 if(cleanup){cleanup();cleanup=null;}
 const [pathPart,query='']=location.hash.slice(1).split('?');
 const [path,id,part]=pathPart.split('/');
 const source=identifyLesson(new URLSearchParams(query).get('depuis')||'');
 const origin=source&&identifyLesson(pathPart)&&source.path!==pathPart?source:null;
 if(origin&&currentPath===origin.path){
  const focus=document.activeElement, y=window.scrollY;
  const widget=main.querySelector('#widget');
  const w=origin.kind==='loss'?Number(widget.querySelector('input').value):Number(widget.dataset.weight);
  originCache.set(origin.path,{path:origin.path,y,focus,context:{kind:origin.kind,w},nodes:[...main.childNodes]});
 }
 const restore=originCache.get(pathPart);
 const course=courses.find(c=>c.id===id);
 let active=path,room='rl',crumb='';
 if(restore){
  main.replaceChildren(...restore.nodes);originCache.delete(pathPart);
  room=path==='lecon'?'rl':path;active=path==='lecon'?'parcours':'cours';
 }else if(Object.hasOwn(rooms,path)&&id==='introduction'){
  room=path;active=path==='rl'?'accueil':'home';renderIntroduction(main,room);
 }else if(Object.hasOwn(units,path)){
  room=path;active=id==='labs'?'labs':id==='notebooks'?'notebooks':!id?'home':'cours';
  if(id==='labs')roomLabs(main,path,part);
  else if(id==='notebooks')roomNotebooks(main,path,part);
  else if(Object.hasOwn(units[path],id)){
   const unitId=path+'/'+id;
   renderUnit(main,path,id,{origin,context:origin?originCache.get(origin.path)?.context||{}:{},finished:campusDone.has(unitId),onComplete:()=>{
    campusDone.add(unitId);try{localStorage.setItem(campusKey,JSON.stringify([...campusDone]));}catch{}progress();
   }});
   connectFormula(identifyLesson(pathPart));
  }else if(!id)roomHome(main,path,id=>campusDone.has(id));
  else roomIndex(main,path,id=>campusDone.has(id),part);
 }else if(path==='reperes'){room=active='campus';renderOrientation(main);}
 else if(path==='parcours'){if(course)rlChapter(main,course,done);else catalog();}
 else if(path==='lecon'&&course&&identifyLesson(pathPart)){active='parcours';lesson(course,Number(part));connectFormula(identifyLesson(pathPart));}
 else if(path==='laboratoire'){
  const name=['bandits','livraison','planification'].includes(id)?id:'paddle';
  main.innerHTML=labTabs(name)+'<div id="lab-experience"></div>';
  const content=main.querySelector('#lab-experience');
  if(name==='bandits')renderBandits(content);
  else if(name==='paddle')cleanup=renderLab(content,['jeu','reseau','code'].includes(id)?id:'jeu');
  else if(name==='livraison')cleanup=renderCourier(content);
  else renderPlanner(content);
  const links=courses.filter(c=>c.lab===name).flatMap(c=>c.lessons.map((l,i)=>
   `<a class="soft" href="#lecon/${c.id}/${i}">${icon('book',15)}${l.title}</a>`));
  content.insertAdjacentHTML('afterend',`<section class="panel related-lessons"><h2>Leçons associées</h2><div class="button-row">${links.join('')}</div></section>`);
 }
 else if(path==='notebooks'||path==='notebook'){active='notebooks';notes(notebooks.find(n=>n.id===id));}
 else if(path==='accueil'||path==='rl'){active='accueil';home();}
 else{room=active='campus';campusHome(main);}
 if(!restore&&identifyLesson(pathPart)){
  const article=main.querySelector('article.lesson');
  attachFormulaReading(article,pathPart);
  attachPractice(article,pathPart);
 }
 linkConcepts(main,pathPart,units.math);
 if(room==='rl')crumb=items.find(it=>it[0]===active)?.[1]||'RLClassroom';
 else crumb=active==='home'?'Vue d’ensemble':main.querySelector('h1')?.textContent||'Campus ML';
 navigation(room,active);
 document.querySelector('.crumb-root').textContent=room==='campus'?'Espace de travail':rooms[room].name;
 document.querySelector('#crumb').textContent=crumb;
 document.title=(main.querySelector('h1')?.textContent||'Atelier')+' · Campus ML';
 document.body.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');
 currentPath=pathPart;
 if(restore){restore.focus?.focus?.({preventScroll:true});window.scrollTo(0,restore.y);}
 else{
  const exercise=new URLSearchParams(query).get('exercice')==='1'&&main.querySelector('#case-title');
  if(exercise){exercise.focus({preventScroll:true});exercise.scrollIntoView();}
  else{main.focus({preventScroll:true});window.scrollTo(0,0);}
 }
}
progress();route();window.addEventListener('hashchange',route);
