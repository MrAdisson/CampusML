import {actions,seeded,serve,observe,step,createModel,predict,greedy,learn,trainEpisode,evaluate} from './agent.mjs';
import {icon} from './graphics.mjs';
let random=seeded(1), model=createModel(random), episodes=0, baseline=evaluate(model), score=baseline;
let last=null, history=[baseline], epsilon=.25, rate=.018;
let reference={x:.78,dx:.014,y:.75,paddle:.50};
let previous=predict(model,observe(reference)).q;
const num=x=>x.toLocaleString('fr-FR',{maximumFractionDigits:3});
const pct=x=>Math.round(x*100)+' %';
function scoreChart(){
 const count=history.length;
 const points=history.map((v,i)=>[35+i/Math.max(1,count-1)*550,84-v*66]);
 const path=points.map(p=>p.join(',')).join(' ');
 const end=points[count-1];
 return '<svg class="score-chart" viewBox="0 0 600 100" role="img" aria-label="Courbe des évaluations de zéro à cent pour cent"><g stroke="#d7e5d7"><path d="M35 18h550M35 51h550M35 84h550"/></g><g fill="#62766a" font-family="monospace" font-size="9"><text x="0" y="21">100 %</text><text x="7" y="54">50 %</text><text x="13" y="87">0 %</text></g><polyline points="'+path+'" fill="none" stroke="#378257" stroke-width="2.5"/><circle cx="'+end[0]+'" cy="'+end[1]+'" r="4" fill="#378257"/></svg>';
}
function neuralGraph(state){
 const {hidden,q}=predict(model,observe(state));
 const values=[observe(state),hidden,q], xs=[35,150,265];
 const py=(i,j)=>83+(j-(values[i].length-1)/2)*17.5;
 let edges='',nodes='';
 values.forEach((column,i)=>column.forEach((value,j)=>{
  if(i<2)values[i+1].forEach((_,k)=>{
   const w=(i===0?model.w1:model.w2)[k][j];
   edges+='<line x1="'+xs[i]+'" y1="'+py(i,j)+'" x2="'+xs[i+1]+'" y2="'+py(i+1,k)+'" stroke="'+(w>=0?'#27966f':'#a9764a')+'" opacity="'+Math.min(.86,.12+Math.abs(w)*.65)+'" stroke-width="'+Math.min(3,.6+Math.abs(w))+'"><title>Poids '+num(w)+'</title></line>';
  });
  nodes+='<circle cx="'+xs[i]+'" cy="'+py(i,j)+'" r="6" fill="'+(value>=0?'#5ea88c':'#dba470')+'" stroke="#355a4d"><title>Activation '+num(value)+'</title></circle>';
 }));
 return '<svg viewBox="0 0 300 167" role="img" aria-label="Réseau de 4 entrées, 8 neurones cachés et 3 sorties">'+edges+nodes+'</svg>';
}
export function renderLab(main,initialTab){
 let state=serve(seeded(23)),playing=false,manual=false,held=1,frame=0,lastTick=0,training=false,remaining=0,disposed=false,hits=0,games=0;
 main.innerHTML='<div class="page-head"><div class="eyebrow">Q-LEARNING NEURONAL</div><h1>Paddle RL</h1><p>Entraîne un agent à intercepter la balle, puis examine ses décisions.</p></div><div class="tabs" role="group" aria-label="Vues du laboratoire"><button data-tab="jeu">Terrain</button><button data-tab="reseau">Réseau et décisions</button><button data-tab="code">Sous le capot</button></div><div id="labbody"></div>';
 let lastMove=null;
 const body=main.querySelector('#labbody');
 let tab=initialTab||'jeu';
 function statusText(){return training?'Entraînement en cours':episodes?'Session en pause':'Agent initialisé';}
 function toolbar(){
  return '<div class="lab-controls panel"><h2>Entraînement</h2><p>Chaque session ajoute 200 épisodes de huit décisions.</p><label>Exploration ε <output id="epsVal">'+num(epsilon)+'</output><input id="eps" type="range" min="0" max="1" step=".05" value="'+epsilon+'"></label><label>Taux d’apprentissage η <output id="rateVal">'+num(rate)+'</output><input id="rate" type="range" min=".002" max=".04" step=".002" value="'+rate+'"></label><button class="primary" id="train"></button><div class="train-state" id="status"></div><details><summary>Recommencer l’expérience</summary><p>Repartir des poids initiaux et effacer les scores de cette session.</p><button class="soft" id="reset">Réinitialiser l’agent</button></details></div>';
 }
 function board(){
  const cx=24+state.x*452,cy=24+state.y*177,px=24+state.paddle*452;
  return '<svg viewBox="0 0 500 235" role="img" aria-label="Position de la balle et de la raquette"><rect x="22" y="21" width="456" height="191" rx="3" fill="none" stroke="#77a995"/><path d="M22 116h456" stroke="#71a38e" stroke-dasharray="6 6"/><path d="M225 23h50" stroke="#9fe2b5" stroke-width="6"/><rect x="'+(px-54)+'" y="200" width="108" height="9" rx="3" fill="#9fe2b5"/><circle cx="'+cx+'" cy="'+cy+'" r="7" fill="#e1f68a"/></svg>';
 }
 function live(){
  if(tab==='jeu'){
    body.querySelector('#board').innerHTML=board();
    body.querySelector('#capture').disabled=state.y>=1;
    body.querySelector('#gameInfo').textContent=hits+' / '+games+' balles interceptées';
    body.querySelector('#court-mode').textContent=manual?'Jeu manuel':training?'Observation · réseau en entraînement':'Observation · valeurs figées';
    body.querySelector('#court-action').textContent=lastMove?actions[lastMove.action]:'—';
    body.querySelector('#court-reward').textContent=lastMove?num(lastMove.reward):'—';
    body.querySelector('#court-tick').textContent=Math.round(state.y*8)+' / 8';
    body.querySelector('#watch').textContent=playing?'Pause':'Lecture';
  }
  if(tab==='reseau'){
   const q=predict(model,observe(reference)).q;
   body.querySelector('#weights').innerHTML=neuralGraph(reference);
   body.querySelector('#decision').innerHTML=q.map((v,i)=>'<tr><th>'+actions[i]+'</th><td>'+num(previous[i])+'</td><td>'+num(v)+(i===greedy(q)?' ✓':'')+'</td></tr>').join('');
   body.querySelector('#inputs').textContent=observe(reference).map(num).join('  ·  ');
  }
  if(tab==='code') body.querySelector('#transition').textContent=last?'Dernière transition terminale · '+actions[last.action]+' · récompense '+num(last.reward)+' · Q avant '+num(last.q[last.action])+' · cible '+num(last.target)+' · erreur '+num(last.error):'Entraîne l’agent pour observer les valeurs d’une transition réelle.';
  if(body.querySelector('#curve').dataset.points!==String(history.length)){body.querySelector('#curve').innerHTML=scoreChart();body.querySelector('#curve').dataset.points=String(history.length);}
  body.querySelector('#stats').innerHTML='<div><small>Épisodes entraînés</small><strong>'+episodes+'</strong></div><div><small>Réussite initiale</small><strong>'+pct(baseline)+'</strong></div><div><small>Réussite évaluée</small><strong>'+pct(score)+'</strong></div>';
  body.querySelector('#train').textContent=training?'Suspendre':remaining?'Reprendre ('+remaining+' épisodes)':'Entraîner · 200 épisodes';
  body.querySelector('#status').textContent=statusText();
 }
 function advanceCourt(){
  if(state.y>=1){state=serve(gameRandom);lastMove=null;return;}
  const action=manual?held:greedy(predict(model,observe(state)).q);
  const result=step(state,action);
  state=result.next;
  lastMove={action,reward:result.reward};
  if(result.done){games++;hits+=Number(result.caught);}
 }
 function tick(t){
  if(disposed)return;
  let changed=training;
  if(training){
    for(let i=0;i<2&&remaining>0;i++){last=trainEpisode(model,random,epsilon,rate);episodes++;remaining--;}
    if(episodes%20===0||remaining===0){score=evaluate(model);history.push(score);}
    if(remaining===0)training=false;
  }
  if(playing&&t-lastTick>175){
   lastTick=t;changed=true;
   advanceCourt();
  }
  if(changed)live();
  frame=0;
  if(playing||training)schedule();
 }
 const gameRandom=seeded(81);
 function schedule(){if(!frame)frame=requestAnimationFrame(tick);}
 function stop(){playing=false;training=false;held=1;if(frame)cancelAnimationFrame(frame);frame=0;}
 function draw(){
  main.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)));
  let view='';
  if(tab==='jeu')view='<article class="panel game"><div class="panel-top"><h2>Terrain de jeu</h2><span class="pill" id="court-mode"></span></div><div class="board" id="board"></div><div class="button-row drive-controls"><button class="primary" id="watch"></button><button class="soft" id="court-step">Un pas</button><button class="soft" id="human">'+(manual?'Observer l’agent':'Prendre la raquette')+'</button><button class="soft" id="capture">Inspecter cet état</button></div><div class="step-readout"><div><small>Action jouée</small><b id="court-action"></b></div><div><small>Récompense</small><b id="court-reward"></b></div><div><small>Pas du service</small><b id="court-tick"></b></div></div><p id="gameInfo"></p><details class="rules"><summary>Comment la raquette apprend-elle ?</summary><p>En lecture, l’agent joue l’action de valeur maximale. Le terrain te montre ce choix et la récompense obtenue. Se rapprocher de la balle donne un petit gain. Au huitième pas, intercepter rapporte +1 et manquer la balle −1. Le bouton Entraîner lance des services séparés où l’agent explore avec la probabilité ε et ajuste son réseau.</p></details><div id="manualKeys" '+(manual?'':'hidden')+'><p>Maintiens une direction ou utilise les flèches du clavier.</p><button class="soft" data-dir="0">Gauche</button> <button class="soft" data-dir="2">Droite</button></div></article>';
  if(tab==='reseau')view='<article class="panel"><div class="panel-top"><h2>Une décision à la loupe</h2><span class="pill">67 paramètres</span></div><p>État figé pendant l’entraînement. Vert pour les poids positifs, ocre pour les négatifs. L’épaisseur représente leur amplitude.</p><div id="weights"></div><small>Entrées · écart, hauteur, vitesse, raquette</small><p class="mono" id="inputs"></p><table><thead><tr><th>Action</th><th>À la capture</th><th>Q actuel</th></tr></thead><tbody id="decision"></tbody></table><button class="soft" id="replay">Rejouer cet état</button></article>';
  if(tab==='code')view='<article class="panel code-panel"><h2>La mise à jour exécutée</h2><p>Cette fonction JavaScript entraîne le réseau du jeu. La dernière couche prédit trois valeurs Q. Le gradient corrige la sortie de l’action jouée et ses connexions cachées.</p><p id="transition" class="callout"></p><pre><code></code></pre><a class="text-link" href="agent.mjs" download>Télécharger le moteur complet</a></article>';
  body.innerHTML='<div class="lab-grid">'+view+toolbar()+'</div><div class="panel eval-panel"><h2>Évaluation de l’agent</h2><div class="widget-result" id="stats"></div><div id="curve"></div><p>Taux de balles interceptées sur les mêmes 64 services, sans exploration. Évaluation tous les 20 épisodes. Ces services fixes permettent de comparer deux versions des poids.</p></div>';
  if(tab==='code')body.querySelector('code').textContent=learn.toString();
  body.querySelector('#eps').oninput=e=>{epsilon=+e.target.value;body.querySelector('#epsVal').value=num(epsilon);};
  body.querySelector('#rate').oninput=e=>{rate=+e.target.value;body.querySelector('#rateVal').value=num(rate);};
  body.querySelector('#train').onclick=()=>{training=!training;if(!remaining)remaining=200;schedule();live();};
  body.querySelector('#reset').onclick=()=>{stop();random=seeded(1);model=createModel(random);episodes=0;last=null;remaining=0;score=baseline=evaluate(model);history=[score];previous=predict(model,observe(reference)).q;draw();};
  if(tab==='jeu'){
   body.querySelector('#watch').onclick=()=>{playing=!playing;schedule();live();};
   body.querySelector('#court-step').onclick=()=>{playing=false;advanceCourt();live();};
   body.querySelector('#human').onclick=()=>{manual=!manual;state=serve(gameRandom);lastMove=null;held=1;hits=games=0;playing=true;draw();schedule();};
   body.querySelector('#capture').onclick=()=>{reference={...state};previous=predict(model,observe(reference)).q.slice();switchTo('reseau');};
   body.querySelectorAll('[data-dir]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held=+b.dataset.dir;};b.onlostpointercapture=()=>held=1;});
  }
  if(tab==='reseau')body.querySelector('#replay').onclick=()=>{state={...reference};lastMove=null;training=false;manual=false;hits=games=0;switchTo('jeu');playing=true;schedule();};
  live();
 }
 function switchTo(next){playing=false;held=1;tab=next;draw();}
 main.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTo(b.dataset.tab));
 function key(e){if(tab!=='jeu'||!manual||!playing||!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input'))return;e.preventDefault();held=e.type==='keyup'?1:e.key==='ArrowLeft'?0:2;}
 function hide(){if(document.hidden){stop();live();}}
 document.addEventListener('visibilitychange',hide);window.addEventListener('keydown',key);window.addEventListener('keyup',key);
 draw();return ()=>{disposed=true;stop();document.removeEventListener('visibilitychange',hide);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);};
}
