import {newBandit,chooseArm,pull,ucbScore,width,size,start,goal,terminal,isPit,directions,arrows,actionValue,sweep,outcomes,testRoute} from './tabular.mjs';

export const fmt = value => value.toLocaleString('fr-FR',{maximumFractionDigits:3});
export const coord = cell => String.fromCharCode(65+cell%width)+(1+Math.floor(cell/width));
const names = ['A','B','C'];
const bestAction = row => row.indexOf(Math.max(...row));
const strategies = {epsilon:'ε-greedy',ucb:'UCB1',q:'Q-learning',sarsa:'SARSA'};
const bandits = {epsilon:newBandit(),ucb:newBandit()};
let banditStrategy='epsilon', epsilon=.15;
const planner = {values:Array(size).fill(0), passes:0, slip:.1, change:0};
const labMenu = [
  ['paddle','Paddle RL'],['bandits','Trois bornes'],['livraison','Robot livreur'],['planification','Planificateur']
];
export function labTabs(id){
  return `<div class="lab-switch" role="navigation" aria-label="Expériences du laboratoire">${labMenu.map(([key,title])=>
    `<a href="#laboratoire/${key}" ${key===id?'aria-current="page"':''}>${title}</a>`).join('')}</div>`;
}
export function sourcePanel(functions){
  return `<div class="panel source-panel"><details><summary>Sous le capot</summary><p>Fonctions JavaScript exécutées par cette expérience.</p>${functions.map(()=>'<pre><code></code></pre>').join('')}</details>
    </div>`;
}
export function mountSource(root,functions){
  root.querySelectorAll('.source-panel code').forEach((el,i)=>el.textContent=functions[i].toString());
}
function metric(label,value){return `<div><small>${label}</small><strong>${value}</strong></div>`;}
export function choices(id,keys,selected){
  return `<label class="control-label">Méthode<select id="${id}">${keys.map(k=>`<option value="${k}" ${k===selected?'selected':''}>${strategies[k]}</option>`).join('')}</select></label>`;
}
function buttons(first,batch){
  return `<div class="button-row sim-actions"><button class="soft" data-run="1">${first}</button><button class="primary" data-run="${batch[0]}">${batch[1]}</button></div><button class="text-button" data-reset>Repartir de zéro</button>`;
}

export function renderBandits(root){
  const functions=[chooseArm,ucbScore,pull];
  root.innerHTML=`<div class="page-head"><div class="eyebrow">EXPLORATION</div><h1>Trois bornes</h1><p>Chaque borne distribue parfois un jeton. Joue toi-même, puis confie les choix à un agent.</p></div>
   <div class="lab-grid"><article class="panel"><h2>Salle d’arcade</h2><p>Un clic sur une borne joue un tirage. Observe comment un succès ou un échec déplace sa moyenne.</p>
   <div class="arcade">${names.map((name,i)=>`<button class="machine machine-${i}" data-arm="${i}" aria-label="Jouer sur la borne ${name}"><span>Borne ${name}</span><b class="readout"></b><small></small></button>`).join('')}</div>
   <p id="bandit-trace" class="callout" aria-live="polite"></p><details class="rules"><summary>Révéler les probabilités du simulateur</summary><p>A gagne dans 35 % des tirages, B dans 65 % et C dans 50 %. L’agent accède aux résultats des tirages. Le simulateur utilise aussi ces probabilités pour calculer le regret.</p></details></article>
   <aside class="panel lab-controls"><h2>Choisir une stratégie</h2>${choices('bandit-method',['epsilon','ucb'],banditStrategy)}<label id="epsilon-control">Exploration ε <output></output><input id="explore" type="range" min="0" max="1" step=".05" value="${epsilon}"></label>
   <p id="bandit-hint"></p>${buttons('Un tirage',[100,'Jouer 100 tirages'])}<p>Chaque méthode garde ses compteurs. Repartir de zéro rejoue la même suite de gains pour chaque borne.</p></aside></div>
   <section class="panel eval-panel"><h2>Bilan des choix</h2><div class="widget-result" id="bandit-stats"></div><p>Le pseudo-regret additionne l’écart entre le gain moyen de la meilleure borne et celui de chaque borne choisie.</p></section>${sourcePanel(functions)}`;
  function draw(){
    const game=bandits[banditStrategy];
    root.querySelector('#epsilon-control').hidden=banditStrategy==='ucb';
    root.querySelector('output').value=fmt(epsilon);
    root.querySelector('#bandit-hint').textContent=banditStrategy==='ucb'?'UCB1 essaie les bornes inconnues puis maximise la moyenne augmentée d’un bonus pour les bornes peu visitées.':'Avec probabilité ε, tire une borne au hasard. Sinon, joue une borne de moyenne maximale.';
    root.querySelectorAll('[data-arm]').forEach((button,i)=>{
      button.querySelector('b').textContent=game.counts[i]?fmt(game.means[i]):'—';
      button.querySelector('small').textContent='Moyenne · '+game.counts[i]+' tirage'+(game.counts[i]>1?'s':'');
      button.classList.toggle('recent',game.last?.arm===i);
    });
    const h=game.last;
    root.querySelector('#bandit-trace').textContent=h?`Borne ${names[h.arm]} · gain ${h.reward}. Moyenne après ${h.count} tirage(s) sur cette borne ≈ ${fmt(h.before)} + (${h.reward} − ${fmt(h.before)}) / ${h.count} ≈ ${fmt(h.after)}.`:'Aucun tirage. Quelle borne aimerais-tu tester en premier ?';
    root.querySelector('#bandit-stats').innerHTML=metric('Tirages',game.turns)+metric('Jetons gagnés',game.wins)+metric('Pseudo-regret',fmt(game.regret));
  }
  root.querySelector('#bandit-method').onchange=e=>{banditStrategy=e.target.value;draw();};
  root.querySelector('#explore').oninput=e=>{epsilon=+e.target.value;draw();};
  root.querySelectorAll('[data-arm]').forEach(b=>b.onclick=()=>{pull(bandits[banditStrategy],+b.dataset.arm);draw();});
  root.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{
    const game=bandits[banditStrategy];
    for(let i=0;i<Number(b.dataset.run);i++)pull(game,chooseArm(game,banditStrategy,epsilon));
    draw();
  });
  root.querySelector('[data-reset]').onclick=()=>{bandits[banditStrategy]=newBandit();draw();};
  mountSource(root,functions);draw();
}

function gridMarkup(){
  return `<div class="depot-grid" role="group" aria-label="Cases de l’entrepôt">${Array.from({length:size},(_,i)=>
    `<button class="tile" data-cell="${i}"><small>${coord(i)}</small><b></b><span></span></button>`).join('')}</div>`;
}
function paintGrid(root,selected,position,read){
  root.querySelectorAll('[data-cell]').forEach((tile,cell)=>{
    const info=read(cell);
    const isRobot=position===cell;
    const label=cell===goal?'Quai':isPit(cell)?'Fosse':cell===start?'Départ':'';
    tile.className='tile '+(cell===goal?'destination':isPit(cell)?'pit':isRobot?'occupied':'');
    tile.style.setProperty('--value-tint',`rgba(${info.value<0?'157,104,75':'43,133,91'},${.05+.28*Math.min(1,Math.abs(info.value))})`);
    tile.setAttribute('aria-pressed',String(selected===cell));
    const symbol=isRobot?'●':cell===goal?'⚑':isPit(cell)?'×':info.symbol;
    tile.querySelector('b').textContent=symbol;
    tile.querySelector('span').textContent=label||info.caption;
    tile.setAttribute('aria-label',`${coord(cell)} ${label} ${isRobot?'robot présent':''} ${terminal(cell)?'':info.description}`);
  });
}
export function scoreTable(row){
  return `<table><thead><tr><th>Commande</th><th>Valeur</th></tr></thead><tbody>${row.map((v,i)=>`<tr><th>${directions[i]}</th><td>${fmt(v)}</td></tr>`).join('')}</tbody></table>`;
}
function resetPlanner(){
  planner.values=Array(size).fill(0);planner.passes=0;planner.change=0;
}

export function renderPlanner(root){
  const functions=[outcomes,actionValue,sweep];
  let selected=start, inspectAction=0, trial=null;
  const title='Planificateur';
  const intro='Donne au robot les règles du dépôt et regarde la valeur du quai se propager à chaque balayage.';
  root.innerHTML=`<div class="page-head"><div class="eyebrow">PLANIFICATION</div><h1>${title}</h1><p>${intro}</p></div>
   <div class="lab-grid"><article class="panel"><div class="panel-top"><h2>Entrepôt</h2><span class="pill">6 × 4 cases</span></div>
   <p>Départ en A4, livraison en F4 (+1). Une fosse termine le trajet (−1). Chaque déplacement ordinaire coûte 0,02. Sélectionne une case pour l’inspecter.</p>
   ${gridMarkup()}<p class="grid-key">Les nombres donnent V. Les flèches indiquent la meilleure commande calculée à partir de cette carte. ≋ Plusieurs commandes ex æquo.</p>
   <button class="soft" id="trial-run">Tester un trajet</button><p id="trial-report" aria-live="polite"></p>
   <p class="callout" id="depot-trace" aria-live="polite"></p></article>
   <aside class="panel lab-controls"><h2>Calculer la carte</h2>
   <label class="control-label">Glissade totale <output id="slip-value"></output><input type="range" id="slip" min="0" max=".5" step=".05" value="${planner.slip}"></label><p>La moitié des glissades part de chaque côté. Changer ce réglage reprend le calcul avec une carte à zéro.</p>${buttons('Un balayage',[25,'Calculer 25 balayages'])}
   <div class="widget-result" id="depot-stats"></div></aside></div>
   <article class="panel eval-panel"><h2 id="inspect-title"></h2><div id="inspection"></div></article>${sourcePanel(functions)}`;
  const scores=cell=>directions.map((_,a)=>actionValue(planner.values,cell,a,planner.slip));
  root.querySelector('#trial-run').onclick=()=>{
    trial=testRoute(scores,planner.slip);
    draw();
  };
  function draw(){
    paintGrid(root,selected,null,cell=>{
      const row=scores(cell),best=bestAction(row);
      const value=planner.values[cell];
      const ties=row.filter(v=>Math.abs(v-row[best])<1e-10).length;
      const symbol=ties>1?'≋':arrows[best];
      return {value,symbol,caption:fmt(value),description:'Valeur '+fmt(value)};
    });
    let report='Un essai utilise une graine fixe et des commandes gloutonnes. Les valeurs sont figées pendant le trajet.';
    if(trial){
      const end=trial.at(-1), result=end===goal?'Livré au quai':isPit(end)?'Chute dans une fosse':'Limite de 80 pas atteinte';
      report=`${result} · ${trial.length-1} pas. Les cases traversées sont soulignées. Début du trajet : ${trial.slice(0,12).map(coord).join(' → ')}${trial.length>12?' …':''}.`;
      for(const cell of new Set(trial))root.querySelector('[data-cell="'+cell+'"]').classList.add('on-trial');
    }
    root.querySelector('#trial-report').textContent=report;
    root.querySelector('#inspect-title').textContent='Case '+coord(selected);
    let inspection='';
    if(terminal(selected)){
      inspection='Entrer ici termine le trajet avec '+(selected===goal?'+1':'−1')+'. La valeur future est nulle.';
    }else{
      const row=scores(selected);
      inspection=scoreTable(row);
        const options=outcomes(selected,inspectAction,planner.slip);
        inspection+=`<label class="control-label">Décomposer une commande<select id="action-choice">${directions.map((d,i)=>`<option value="${i}" ${i===inspectAction?'selected':''}>${d}</option>`).join('')}</select></label><p>${options.map(o=>`${fmt(o.probability*100)} % vers ${coord(o.next)} (r = ${fmt(o.reward)})`).join(' · ')}.</p><p>Score de ${directions[inspectAction]} ≈ ${fmt(row[inspectAction])}. Le meilleur score deviendra V(${coord(selected)}) au prochain balayage.</p>`;

    }
    const inspector=root.querySelector('#inspection');inspector.innerHTML=inspection;
    const actionChoice=inspector.querySelector('select');
    if(actionChoice)actionChoice.onchange=e=>{inspectAction=+e.target.value;draw();root.querySelector('#action-choice').focus();};
    const trace=planner.passes?`Balayage ${planner.passes} · variation maximale de V ≈ ${fmt(planner.change)}. Le calcul utilise les valeurs du balayage précédent.`:'Carte initiale à zéro. Où apparaîtra le premier gain positif ?' ;
    root.querySelector('#depot-trace').textContent=trace;
    root.querySelector('#depot-stats').innerHTML=metric('Balayages',planner.passes)+metric('V au départ',fmt(planner.values[start]));
    root.querySelector('#slip-value').value=fmt(planner.slip*100)+' %';
  }
  root.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{selected=+b.dataset.cell;draw();});
  root.querySelector('#slip').oninput=e=>{planner.slip=+e.target.value;trial=null;resetPlanner();draw();};
  root.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>{
    trial=null;
    for(let i=0;i<Number(b.dataset.run);i++){
        const next=sweep(planner.values,planner.slip);
        planner.change=Math.max(...next.map((v,cell)=>Math.abs(v-planner.values[cell])));
        planner.values=next;planner.passes++;
    }
    draw();
  });
  root.querySelector('[data-reset]').onclick=()=>{trial=null;resetPlanner();draw();};
  mountSource(root,functions);draw();
}
