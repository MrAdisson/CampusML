import {seeded} from './agent.mjs';
import {width,size,start,goal,isPit,terminal,directions,arrows,newCourier,courierStep,trialStep,outcomes,actionValue,sweep} from './tabular.mjs';
import {fmt,coord,choices,scoreTable,sourcePanel,mountSource} from './field-labs.mjs';

const games = {q:newCourier(), sarsa:newCourier()};
let method = 'q';
const slip = .1, epsilon = .15, limit = 80;
const iconRobot = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <ellipse cx="32" cy="53" rx="23" ry="5" fill="#102b30" opacity=".27"/>
  <g stroke="#183d44" stroke-width="2.4" stroke-linejoin="round">
    <g fill="#234a50"><rect x="7" y="23" width="9" height="25" rx="4"/><rect x="48" y="23" width="9" height="25" rx="4"/></g>
    <rect x="12" y="18" width="40" height="32" rx="9" fill="#85d4be"/>
    <path d="M17 25h30v11H17z" fill="#204b50"/>
    <path d="M22 30h5m10 0h5" stroke="#dcffc7" stroke-width="3.5" stroke-linecap="round"/>
    <path d="m22 13 10-5 11 5v10l-11 5-10-5z" fill="#efb776"/><path d="m22 13 10 5 11-5m-11 5v10" fill="none"/>
    <path d="M27 42h10" stroke-linecap="round"/>
  </g></svg>`;
const center = cell => [cell%width+.5, Math.floor(cell/width)+.5];
const polyline = cells => cells.map(c=>center(c).join(',')).join(' ');
const shortcut=[start,12,13,14,15,16,17,goal], detour=[start,12,6,7,8,9,10,11,17,goal];

function referenceScores(risk){
  let values=Array(size).fill(0);
  for(let i=0;i<80;i++)values=sweep(values,risk);
  return [1,0].map(action=>fmt(actionValue(values,12,action,risk)));
}
function warehouse(){
  const cells=Array.from({length:size},(_,cell)=>{
    const feature=isPit(cell)?'pit':cell===goal?'dock':cell===start?'base':'floor';
    const name=isPit(cell)?'Fosse':cell===goal?'Quai':cell===start?'Départ':'';
    return `<button class="bay ${feature}" data-cell="${cell}" aria-label="Inspecter ${coord(cell)} ${name}"><small>${coord(cell)}</small><span>${name}</span></button>`;
  }).join('');
  return `<div class="warehouse"><div class="warehouse-floor">${cells}</div>
    <svg class="route-lines" viewBox="0 0 6 4" preserveAspectRatio="none" aria-hidden="true">
      <g id="guide-lines" hidden><polyline class="detour-line" points="${polyline(detour)}"/><polyline class="shortcut-line" points="${polyline(shortcut)}"/></g>
      <polyline id="driven-line" points=""/></svg><div class="courier-token">${iconRobot}</div></div>`;
}

export function renderCourier(root){
  const functions=[courierStep,trialStep,outcomes];
  const dry=referenceScores(0), wet=referenceScores(slip);
  root.innerHTML=`<div class="page-head"><div class="eyebrow">CONTRÔLE TABULAIRE</div><h1>Robot livreur</h1><p>Accompagne le robot de A4 jusqu’au quai F4. Suis les roues du robot quand sa commande le mène au bord du vide.</p></div>
    <div class="courier-layout"><section class="panel courier-stage"><div class="panel-top"><h2>Entrepôt</h2><span class="pill" id="run-state"></span></div>
    ${warehouse()}
    <div class="drive-controls"><button class="primary" id="drive"></button><button class="soft" data-run="1">Un pas</button>
    <label>Cadence <select id="pace"><option value="800">Normale</option><option value="1400">Lente</option><option value="350">Rapide</option></select></label></div>
    <div class="step-readout"><div><small>Préférence apprise</small><b id="preference"></b></div><div><small>Commande envoyée</small><b id="command"></b></div><div><small>Mouvement réel</small><b id="actual"></b></div></div>
    <p class="trip-story" id="trip-story" aria-live="polite"></p><details class="rules" id="update-panel" hidden><summary>Mise à jour de la valeur Q</summary><p id="update-values"></p></details></section>
    <aside class="panel courier-console"><h2>Entraîner et tester</h2>${choices('courier-method',['q','sarsa'],method)}
    <p>Pendant l’entraînement, 15 % des décisions essaient une direction au hasard. Le robot corrige ses valeurs après chaque pas.</p>
    <button class="soft" id="resume-training" hidden>Observer l’entraînement</button><button class="soft" data-run="500">Entraîner sur 500 pas</button>
    <div class="trip-counts" id="depot-stats"></div>
    <button class="soft" id="trial-run">Tester un trajet</button><p>Le test repart de A4 avec les valeurs actuelles. L’exploration est coupée et le sol garde sa glissade de 10 %.</p>
    <button class="text-button" data-reset>Réinitialiser cette méthode</button></aside></div>
    <section class="panel eval-panel"><div class="panel-top"><h2>Pourquoi s’éloigner des fosses ?</h2></div>
    <p>En A3, partir à l’est longe les fosses. Ce chemin prend 7 pas depuis le départ si tout se passe comme prévu. Monter jusqu’à la rangée 2 en prend 9. Un pas ordinaire coûte 0,02, une chute rapporte −1 et termine le trajet, une livraison rapporte +1.</p>
    <button class="soft" id="guides" aria-pressed="false">Afficher les deux chemins sur la carte</button>
    <p>Depuis B3, une commande Est atteint C3 dans 90 % des cas. Elle peut aussi conduire en B2 (5 %) ou dans la fosse B4 (5 %). Sur la rangée 2, la même glissade vers le sud laisse une rangée de sol sous les roues.</p>
    <details class="rules"><summary>Comparer les deux décisions en A3</summary>
    <p>Le planificateur calcule le retour attendu de la première commande, en supposant la meilleure suite possible et γ = 0,9. Les valeurs sont arrondies.</p>
    <table><thead><tr><th>Terrain</th><th>Est, vers le bord</th><th>Nord, vers le détour</th></tr></thead><tbody><tr><th>Sans glissade</th><td>${dry[0]}</td><td>${dry[1]}</td></tr><tr><th>10 % de glissade</th><td>${wet[0]}</td><td>${wet[1]}</td></tr></tbody></table>
    <p>Sur ce sol glissant, Nord gagne de peu en A3. Le robot apprend ses propres valeurs par essais. Une table encore peu entraînée, des actions ex æquo ou une décision exploratoire peuvent aussi expliquer un détour. SARSA intègre dans sa cible l’action suivante effectivement choisie pendant l’entraînement.</p></details></section>
    <section class="panel eval-panel"><h2 id="inspect-title"></h2><p>Sélectionne une case du terrain pour y examiner une commande.</p><div id="inspection"></div></section>
    ${sourcePanel(functions)}`;

  const el=sel=>root.querySelector(sel);
  let mode='learn', timer=null, selected=13, inspectAction=1, showGuides=false;
  let cell, sequence, last, random, ended, status;
  const game=()=>games[method];

  function place(instant=false){
    const token=el('.courier-token');
    if(instant)token.classList.add('teleport');
    token.style.transform=`translate(${cell%width*100}%,${Math.floor(cell/width)*100}%)`;
    if(instant){token.getBoundingClientRect();token.classList.remove('teleport');}
    el('#driven-line').setAttribute('points',polyline(sequence));
    el('.warehouse').dataset.robot=coord(cell);
  }
  function stop(){
    clearInterval(timer);timer=null;
  }
  function begin(nextMode){
    stop();
    mode=nextMode;cell=mode==='learn'?game().cell:start;
    sequence=[cell];last=null;ended=false;status='';
    if(mode==='test')random=seeded(9017);
    place(true);
    if(el('.odds'))inspect();
  }
  function inspect(){
    el('#inspect-title').textContent='Case '+coord(selected);
    root.querySelectorAll('[data-cell]').forEach(tile=>{
      tile.setAttribute('aria-pressed',String(+tile.dataset.cell===selected));
      tile.querySelector('.odds')?.remove();
    });
    if(terminal(selected)){
      el('#inspection').textContent=isPit(selected)?'Fosse. Une arrivée ici rapporte −1 et termine la livraison.':'Quai. Une arrivée ici rapporte +1 et termine la livraison.';return;
    }
    const results=outcomes(selected,inspectAction,slip);
    const opts=directions.map((d,i)=>`<option value="${i}" ${i===inspectAction?'selected':''}>${d}</option>`).join('');
    el('#inspection').innerHTML=`<label class="control-label">Si le robot commande<select id="action-choice">${opts}</select></label>
      <div class="outcome-list">${results.map(o=>`<div class="${isPit(o.next)?'risky':''}"><b>${fmt(100*o.probability)} %</b><span>${directions[o.direction]} · ${coord(o.next)}${o.next===selected?' · mur':isPit(o.next)?' · fosse':o.next===goal?' · quai':''}</span></div>`).join('')}</div>
      <button class="soft odds-button" aria-pressed="false">Projeter ces probabilités sur la carte</button><details class="rules"><summary>Valeurs apprises en ${coord(selected)}</summary><div id="q-values"></div></details>`;
    el('.odds-button').onclick=e=>{
      const visible=e.currentTarget.getAttribute('aria-pressed')==='false';
      e.currentTarget.setAttribute('aria-pressed',String(visible));
      e.currentTarget.textContent=visible?'Masquer les probabilités':'Projeter ces probabilités sur la carte';
      root.querySelectorAll('.odds').forEach(label=>label.remove());
      if(visible){
        stop();draw();
        const probabilities=new Map();
        for(const o of results)probabilities.set(o.next,(probabilities.get(o.next)||0)+o.probability);
        for(const [next,p] of probabilities){
          const label=document.createElement('b');
          label.className='odds';label.textContent=fmt(p*100)+' %';
          root.querySelector('[data-cell="'+next+'"]').append(label);
        }
        el('.warehouse').scrollIntoView({block:'nearest'});
      }
    };
    el('#q-values').innerHTML=scoreTable(game().table[selected]);
    el('#action-choice').onchange=e=>{inspectAction=+e.target.value;inspect();el('#action-choice').focus();};
  }
  function draw(){
    const state=game();
    el('#run-state').textContent=mode==='test'?'Test · valeurs figées':'Entraînement';
    el('#drive').textContent=timer?'Pause':ended?(mode==='test'?'Rejouer le test':(terminal(cell)?'Nouvelle livraison':'Poursuivre')):'Lecture';
    el('[data-run="1"]').disabled=ended;
    el('#resume-training').hidden=mode!=='test';
    el('#update-panel').hidden=!last||mode!=='learn';
    if(last && mode==='learn')el('#update-values').textContent=`En ${coord(last.cell)}, Q(${directions[last.action]}) valait ${fmt(last.before)}. La cible vaut ${fmt(last.target)}. Avec α = 0,3, la nouvelle valeur est ${fmt(last.after)} (valeurs arrondies).`;
    el('#depot-stats').innerHTML=`<span><strong>${state.steps}</strong> déplacements appris</span><span><strong>${state.wins} / ${state.episodes}</strong> livraisons réussies / trajets terminés</span>`;
    el('#preference').textContent=last?(last.preferred.length===4?'4 ex æquo':last.preferred.map(a=>directions[a]).join(' / ')):'—';
    el('#command').textContent=last?directions[last.action]:'—';
    el('#actual').textContent=last?(last.next===last.cell?'Mur':directions[last.direction])+' · '+coord(last.next):'—';
    let story=status||(mode==='test'?'Test depuis A4. À égalité, le robot départage les commandes au hasard.':'Lance la lecture pour voir le robot apprendre, ou avance d’un pas.');
    if(last){
      const choice=last.exploring?'Exploration · commande tirée au hasard.':last.preferred.length>1?'Égalité · choix parmi les meilleures commandes.':'Choix de la meilleure valeur apprise.';
      const motion=last.direction===last.action?'Les roues suivent la commande.':`Glissade vers le ${directions[last.direction].toLowerCase()}.`;
      const finish=last.next===goal?' Colis livré (+1).':isPit(last.next)?' Chute dans la fosse (−1).':last.next===last.cell?' Le mur le maintient sur place (−0,02).':' Coût du pas −0,02.';
      story=`Depuis ${coord(last.cell)}. ${choice} ${motion}${finish}`;
      if(ended&&!terminal(cell))story+=' Observation arrêtée après 80 pas.';
    }
    el('#trip-story').textContent=story;
    if(el('#q-values'))el('#q-values').innerHTML=scoreTable(state.table[selected]);
  }
  function step(){
    if(ended)return;
    if(el('.odds'))inspect();
    if(mode==='test')last=trialStep(c=>game().table[c],cell,slip,random);
    else{courierStep(game(),method,epsilon,slip);last=game().last;}
    cell=last.next;sequence.push(cell);
    ended=terminal(cell)||sequence.length>limit;
    if(ended)stop();
    place();draw();
  }
  function play(){
    stop();
    timer=setInterval(step,Number(el('#pace').value));draw();
  }
  el('#drive').onclick=()=>{
    if(timer){stop();draw();return;}
    if(ended)begin(mode);
    play();
  };
  el('[data-run="1"]').onclick=()=>{stop();step();};
  el('#resume-training').onclick=()=>{begin('learn');play();};
  el('#trial-run').onclick=()=>{begin('test');play();};
  el('#pace').onchange=()=>{if(timer)play();};
  el('[data-run="500"]').onclick=()=>{
    stop();
    for(let i=0;i<500;i++)courierStep(game(),method,epsilon,slip);
    begin('learn');status='500 déplacements appris. Teste un trajet pour observer cette politique depuis A4.';draw();
  };
  el('#courier-method').onchange=e=>{method=e.target.value;begin('learn');inspect();draw();};
  el('[data-reset]').onclick=()=>{games[method]=newCourier();begin('learn');inspect();draw();};
  el('#guides').onclick=()=>{
    showGuides=!showGuides;el('#guide-lines').toggleAttribute('hidden',!showGuides);
    el('#guides').setAttribute('aria-pressed',String(showGuides));
    el('#guides').textContent=showGuides?'Masquer le raccourci orange et le détour bleu':'Afficher les deux chemins sur la carte';
    if(showGuides)el('.warehouse').scrollIntoView({block:'nearest'});
  };
  root.querySelectorAll('[data-cell]').forEach(tile=>tile.onclick=()=>{selected=+tile.dataset.cell;inspect();});
  const onHide=()=>{if(document.hidden){stop();draw();}};
  document.addEventListener('visibilitychange',onHide);
  begin('learn');inspect();draw();mountSource(root,functions);
  return ()=>{stop();document.removeEventListener('visibilitychange',onHide);};
}
