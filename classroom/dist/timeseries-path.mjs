import {fmt, slider} from './math-studio.mjs';

const week = [0, 3, 5, 6, 8, -9, -13];
const days = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];

// Le simulateur produit les observations. Les trois prévisionnistes ne reçoivent qu'un préfixe.
function makeSeries() {
  let seed = 41;
  return Array.from({length: 70}, (_, t) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = Math.round(6 * (seed / 4294967296 - .5));
    return Math.round(36 + .45 * t + week[t % 7] + (t >= 43 ? 9 : 0) + noise);
  });
}

const traffic = makeSeries();
const stamp = t => 'J' + (t + 1) + ' (' + days[t % 7] + ')';
const average = values => values.reduce((s, v) => s + v, 0) / values.length;
const mae = (actual, predicted) => average(actual.map((v, i) => Math.abs(v - predicted[i])));

// Les différences entre jours homologues éliminent un effet hebdomadaire fixe.
export function fitWeekly(history) {
  if (history.length < 14) throw new RangeError('Deux semaines de mesures sont nécessaires.');
  const drift = average(history.slice(7).map((value, i) => (value - history[i]) / 7));
  const levels = Array.from({length: 7}, (_, weekday) =>
    average(history.flatMap((value, t) => t % 7 === weekday ? [value - drift * t] : []))
  );
  return {drift, levels};
}
export function forecast(history, horizon, method) {
  const count = history.length;
  const model = method === 'fit' ? fitWeekly(history) : null;
  return Array.from({length: horizon}, (_, k) => {
    const t = count + k;
    if (method === 'last') return history[count - 1];
    if (method === 'week') return history[count - 7 + k % 7];
    return model.levels[t % 7] + model.drift * t;
  });
}
function crossCheck(h, method) {
  const origins = [27, 34, 41, 48, 55];
  return origins.map(origin => {
    const from = origin + 1, pred = forecast(traffic.slice(0, from), h, method)[h - 1];
    return {origin, forecast: pred, actual: traffic[origin + h], error: Math.abs(traffic[origin + h] - pred)};
  });
}
function seriesGraph(observed, origin, predicted = [], reveal = false, focus = null) {
  const to = origin + predicted.length, from = Math.max(0, origin - 21);
  const known = observed.slice(from, origin + 1);
  const samples = [...known, ...predicted];
  if (reveal) samples.push(...observed.slice(origin + 1, to + 1));
  const low = Math.floor((Math.min(...samples) - 2) / 5) * 5;
  const high = Math.ceil((Math.max(...samples) + 2) / 5) * 5;
  const x = t => 37 + (t - from) / Math.max(1, to - from) * 385;
  const y = v => 146 - 119 * (v - low) / (high - low);
  const coord = (slice, offset) => slice.map((value, i) => x(i + offset).toFixed(2) + ',' + y(value).toFixed(2)).join(' ');
  let extra = '';
  if (predicted.length) {
    extra = `<rect x="${x(origin)}" y="24" width="${x(to)-x(origin)}" height="122" fill="#ecf1f5"/><path d="M${x(origin)} 23V146" stroke="#71839a" stroke-dasharray="2 3"/>`;
    if (reveal) extra += `<polyline points="${coord(observed.slice(origin, to + 1), origin)}" fill="none" stroke="#a76533" stroke-width="2"/>`;
    extra += `<polyline points="${coord([observed[origin], ...predicted], origin)}" fill="none" stroke="#595a91" stroke-width="2.4" stroke-dasharray="5 3"/>`;
  }
  const dot = Number.isInteger(focus) && focus >= from && focus <= origin
    ? `<circle cx="${x(focus)}" cy="${y(observed[focus])}" r="5" fill="#c56238" stroke="#fff"/>` : '';
  return `<svg viewBox="0 0 450 175" role="img" aria-label="Nombre de trajets de J${from+1} à J${to+1}, dernière observation disponible le jour ${origin+1}"><path d="M37 24v122h385" fill="none" stroke="#b3c7b9"/>${extra}<polyline points="${coord(known,from)}" fill="none" stroke="#347658" stroke-width="2.4"/>${dot}<g class="plot-text"><text x="5" y="15">Trajets</text><text x="8" y="30">${high}</text><text x="8" y="148">${low}</text><text x="37" y="165">J${from+1}</text><text x="422" y="165" text-anchor="end">J${to+1}</text></g></svg>`;
}

function inspectCalendar(root) {
  root.innerHTML = slider('ts-day','Dernier jour observé',14,63,1,28) +
    '<div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>';
  const input = root.querySelector('input');
  function draw() {
    const t = +input.value - 1;
    root.querySelector('output').value = stamp(t);
    root.querySelector('.function-graph').innerHTML = seriesGraph(traffic,t,[],false,t-7);
    root.querySelector('.live-calculation').textContent = `${stamp(t)} compte ${traffic[t]} trajets. La veille en compte ${traffic[t-1]}. Le point orange marque ${stamp(t-7)}, même jour de la semaine précédente, avec ${traffic[t-7]} trajets.`;
  }
  input.oninput=draw; draw();
}
function patternStudio(root) {
  root.innerHTML = slider('ts-trend','Croissance quotidienne',0,1,.05,.4) + slider('ts-amp','Amplitude hebdomadaire',0,2,.1,1) +
    '<div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>';
  const inputs=[...root.querySelectorAll('input')];
  function draw() {
    const [growth, scale] = inputs.map(el=>+el.value);
    const data=Array.from({length:21},(_,t)=>36+growth*t+scale*week[t%7]);
    inputs.forEach(el=>el.parentElement.querySelector('output').value=fmt(+el.value));
    root.querySelector('.function-graph').innerHTML=seriesGraph(data,20,[],false,13);
    root.querySelector('.live-calculation').textContent=`Dimanche J14 puis dimanche J21 : ${fmt(data[13])} et ${fmt(data[20])} trajets attendus. L’écart ${fmt(data[20]-data[13])} vaut 7 × ${fmt(growth)}. L’effet du dimanche est le même aux deux dates.`;
  }
  root.oninput=draw;draw();
}
function lagStudio(root){
  root.innerHTML=slider('ts-lead','Horizon h (jours après J28)',1,14,1,3)+slider('ts-lag','Retard k compté depuis la cible',0,14,1,1)+
    '<div class="parameter-table"></div><p class="live-calculation" aria-live="polite"></p>';
  const inputs=[...root.querySelectorAll('input')];
  function draw(){
    const [h,k]=inputs.map(el=>+el.value),target=27+h,inputDate=target-k,available=inputDate<=27;
    inputs.forEach(el=>el.parentElement.querySelector('output').value=+el.value);
    root.querySelector('.parameter-table').innerHTML=`<table><thead><tr><th>Origine</th><th>Cible</th><th>Mesure demandée</th></tr></thead><tbody><tr><td>J28</td><td>${stamp(target)}</td><td>${stamp(inputDate)}</td></tr></tbody></table>`;
    root.querySelector('.live-calculation').textContent=available?`Le retard k = ${k} est accessible. À la fin de J28, on connaît déjà les ${traffic[inputDate]} trajets de ${stamp(inputDate)}.`:`Cette entrée demanderait la mesure de ${stamp(inputDate)}, qui arrivera après J28. Pour cette mesure quotidienne, choisis k ≥ ${h} ou construis une prévision intermédiaire.`;
  }
  root.oninput=draw;draw();
}
const methods=[['last','Dernière mesure'],['week','Même jour de semaine'],['fit','Niveau hebdomadaire et tendance']];
function modelMenu(selected){
  return `<label class="control-label">Méthode<select>${methods.map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${label}</option>`).join('')}</select></label>`;
}
function forecastStudio(root,selected='fit'){
  root.innerHTML=`${modelMenu(selected)}${slider('ts-origin','Dernier jour connu',21,56,1,35)}${slider('ts-horizon','Nombre de jours à prévoir',1,14,1,7)}
    <label><input type="checkbox" class="ts-truth"> Révéler les mesures futures pour évaluer la prévision</label><div class="function-graph"></div>
    <p class="plot-key">Vert · passé disponible. Violet pointillé · prévision. Ocre · futur révélé.</p><p class="live-calculation" aria-live="polite"></p>
    <details><summary>Lire le calcul exécuté</summary><pre><code></code></pre></details>`;
  const inputs=[...root.querySelectorAll('input[type="range"]')],select=root.querySelector('select'),truth=root.querySelector('.ts-truth');
  root.querySelector('code').textContent=fitWeekly.toString()+'\n\n'+forecast.toString();
  function draw(){
    const [n,h]=inputs.map(el=>+el.value),history=traffic.slice(0,n);
    const predicted=forecast(history,h,select.value);
    inputs.forEach(el=>el.parentElement.querySelector('output').value=+el.value);
    root.querySelector('.function-graph').innerHTML=seriesGraph(traffic,n-1,predicted,truth.checked);
    const target=n+h-1;
    let message=`À la clôture de J${n}, la méthode prévoit ${fmt(predicted[h-1])} trajets pour ${stamp(target)}.`;
    if(select.value==='fit')message+=` La tendance ajustée sur les ${n} premiers jours vaut ${fmt(fitWeekly(history).drift)} trajet(s) par jour.`;
    if(truth.checked)message+=` Mesure à cette date : ${traffic[target]}. Erreur absolue moyenne sur les ${h} jours annoncés : ${fmt(mae(traffic.slice(n,n+h),predicted))} trajet(s).`;
    root.querySelector('.live-calculation').textContent=message;
  }
  inputs.forEach(el=>el.oninput=draw);select.onchange=draw;truth.onchange=draw;draw();
}
function evaluateStudio(root){
  root.innerHTML=modelMenu('week')+slider('ts-eval-h','Horizon évalué à chaque origine',1,14,1,3)+
    '<div class="backtest-table"></div><p class="live-calculation" aria-live="polite"></p>';
  const field=root.querySelector('input'),method=root.querySelector('select');
  function draw(){
    const h=+field.value,records=crossCheck(h,method.value);
    root.querySelector('output').value=h;
    root.querySelector('.backtest-table').innerHTML=`<table><thead><tr><th>Dernier jour vu</th><th>Cible</th><th>Prévu</th><th>Mesuré</th></tr></thead><tbody>${records.map(r=>`<tr><th>J${r.origin+1}</th><td>J${r.origin+h+1}</td><td>${fmt(r.forecast)}</td><td>${r.actual}</td></tr>`).join('')}</tbody></table>`;
    root.querySelector('.live-calculation').textContent=`À un horizon de ${h} jour(s), la MAE sur cinq origines vaut ${fmt(average(records.map(r=>r.error)))} trajet(s). Chaque ligne utilise les mesures disponibles à sa propre origine.`;
  }
  field.oninput=draw;method.onchange=draw;draw();
}

const lessons={
 calendrier:{
  title:'Une mesure, une date et une cadence',symbol:'yₜ, Δt',
  reading:`<p class="lead">Une série temporelle associe une mesure à chaque instant d’observation. Son ordre porte de l’information. Pour l’exploiter, il faut d’abord préciser ce qui est compté et sur quel intervalle.</p>
   <h2>De la mesure à la suite</h2><p>On note yₜ la valeur associée à l’indice t. Ici chaque indice représente une journée complète. Le nombre de trajets est un flux que l’on additionne sur la journée. Pour une température, moyenne et maximum répondraient à des questions différentes. L’indice t−1 désigne la veille uniquement si la grille des jours est complète.</p>
   <div class="formula">Variation sur k jours = yₜ − yₜ₋ₖ</div><div class="lesson-example"><h2>Relire un compteur de vélos</h2><p>Une station annonce 42 départs le lundi et 47 le mardi. La différence de +5 représente cinq trajets supplémentaires sur deux journées de même durée. Si le compteur du mercredi tombe en panne, inscrire zéro ferait croire que la station n’a servi personne. Garde la date et signale la valeur manquante. <a href="#data/manquantes">Retrouve cette distinction dans le cours sur les mesures absentes.</a></p></div>
   <p>Un programme peut trier les dates, vérifier les doublons puis fabriquer la grille attendue avant de calculer les retards. Dans la suite, les mesures synthétiques sont journalières, complètes et disponibles en fin de journée.</p>`,
  task:'Déplace le dernier jour observé. Compare le jour précédent et le même jour de la semaine précédente. Quelle paire correspond à deux dimanches ?',
  answer:'J28 et J21 sont deux dimanches. Le recul de sept indices désigne sept jours parce que la série du laboratoire respecte une cadence quotidienne sans trou.',
  experiment:inspectCalendar
 },
 saison:{
  title:'Séparer niveau, tendance et saisonnalité',symbol:'yₜ = mₜ + sₜ + εₜ',
  reading:`<p class="lead">Une tendance décrit une évolution lente du niveau. Une saisonnalité désigne un motif qui revient selon une période connue. Les isoler aide à décider quelles observations du passé sont comparables.</p>
  <div class="formula">yₜ = a + bt + s[jour(t)] + εₜ</div><p>a + bt représente le niveau au fil du temps. Le coefficient b est exprimé en trajets par jour supplémentaire. Le terme s modifie ce niveau selon le jour de semaine. εₜ regroupe les écarts que ces deux composantes ne décrivent pas. En imposant aux sept effets une somme nulle, on fixe une convention qui permet d’interpréter a.</p>
  <h2>Pourquoi regarder sept jours en arrière ?</h2><p>À sept jours d’intervalle, le même effet s apparaît deux fois. La différence yₜ − yₜ₋₇ vaut alors 7b + εₜ − εₜ₋₇. Cela explique comment estimer une pente malgré un week-end systématiquement plus calme.</p>
  <div class="lesson-example"><h2>Deux lundis au dépôt</h2><p>Le niveau monte de 0,5 trajet par jour. Entre deux lundis successifs, le modèle prévoit une hausse de 3,5 trajets. Une unique comparaison reste sensible à la météo ou au bruit du compteur. Plusieurs semaines apportent plusieurs différences à moyenner.</p></div>
  <p>Un changement d’horaires durable peut modifier le niveau ou le motif hebdomadaire. Un graphique et des erreurs datées aident à repérer cette rupture. <a class="text-link" href="#math/esperance">Revoir la moyenne et l’espérance</a></p>`,
  task:'Ramène la croissance à zéro et conserve l’amplitude hebdomadaire. Deux dimanches successifs ont-ils le même niveau attendu ? Augmente ensuite la croissance.',
  answer:'À croissance nulle, deux dimanches ont exactement le même niveau dans ce simulateur sans bruit. Une croissance de 0,4 ajoute 2,8 trajets attendus en une semaine, quelle que soit l’amplitude hebdomadaire.',
  experiment:patternStudio
 },
 retards:{
  title:'Ce que l’on sait au moment de prévoir',symbol:'origine o · horizon h · retard k',
  reading:`<p class="lead">Une prévision est datée deux fois. L’origine o est le moment où l’on annonce le chiffre. L’horizon h est le nombre de pas qui sépare cette annonce de la cible. Une entrée est utilisable seulement si sa valeur était disponible lors de l’annonce.</p>
  <div class="formula">Cible yₒ₊ₕ · entrée retardée yₒ₊ₕ₋ₖ · disponibilité si o + h − k ≤ o</div>
  <p>Pour les valeurs de fréquentation publiées le soir même, la condition devient k ≥ h. Une information connue à l’avance, comme le jour de semaine, est utilisable à tous les horizons. Une mesure publiée avec deux jours de retard exige une marge supplémentaire. Il faut dater la disponibilité de chaque variable.</p>
  <div class="lesson-example"><h2>Préparer le planning du vendredi</h2><p>Lundi soir, tu annonces une fréquentation pour vendredi, soit quatre jours plus tard. Le « jour précédent » de vendredi est jeudi. Sa fréquentation sera connue trop tard. Le vendredi de la semaine précédente est déjà mesuré et peut servir de référence.</p></div>
  <p>Pour produire plusieurs jours à l’avance, on peut ajuster un modèle par horizon, ou réinjecter ses propres prédictions dans une boucle. Dans ce second cas, les erreurs des premiers jours peuvent se transmettre aux suivants. <a class="text-link" href="#ml/fuite">Reconnaître les fuites de données</a></p>`,
  task:'Place-toi à la fin de J28 et prévois J31. Essaie k = 1, 3 et 7. Pour chaque réglage, date la mesure avant de lire le verdict.',
  answer:'Pour J31, k = 1 demanderait J30. Avec k = 3 on retrouve J28 et avec k = 7 on retrouve J24. Ces deux dernières mesures sont déjà disponibles.',
  experiment:lagStudio
 },
 reference:{
  title:'Battre une prévision de référence',symbol:'dernière valeur · naïf saisonnier',
  reading:`<p class="lead">Une référence est une règle de prévision assez simple pour que l’on puisse en expliquer chaque résultat. Elle donne un point de comparaison indispensable avant d’ajouter des paramètres.</p>
  <h2>Deux hypothèses sur ce qui persiste</h2><p>La persistance répète la dernière valeur observée pour toute la période annoncée. Elle suppose un niveau local stable. Le naïf saisonnier répète la dernière semaine observée. Il conserve ainsi un contraste entre jours ouvrés et week-end. Pour un horizon supérieur à sept jours, on réutilise la même semaine.</p>
  <div class="formula">Persistance : ŷₒ₊ₕ = yₒ · Naïf hebdomadaire : dernière valeur connue pour le jour de semaine cible</div>
  <div class="lesson-example"><h2>Un samedi calme avant un lundi chargé</h2><p>Samedi soir, le compteur marque 24 trajets. Lundi dernier, il en marquait 43. Pour lundi prochain, les deux références annoncent respectivement 24 et 43. Si la station enregistre finalement 46 trajets, les erreurs absolues valent 22 et 3 trajets.</p></div>
  <p>Une semaine atypique ou un jour férié peut tromper le naïf saisonnier. Une seule victoire ne suffit pas pour choisir une méthode. Compare les erreurs aux mêmes dates et à l’horizon réellement utile. <a class="text-link" href="#ml/reference">Construire une référence en MLClassroom</a></p>`,
  task:'Choisis « Dernière mesure » et fixe une origine. Révèle le futur, puis passe à « Même jour de semaine ». Pour quels jours les prévisions divergent-elles le plus ?',
  answer:'La persistance trace une ligne horizontale. Le naïf hebdomadaire reproduit les variations des sept derniers jours. La différence est souvent marquée quand la fenêtre annoncée traverse un week-end.',
  experiment:root=>forecastStudio(root,'last')
 },
 modele:{
  title:'Ajuster sept niveaux et une tendance',symbol:'ŷₜ = αⱼ + bt',
  reading:`<p class="lead">Un petit modèle peut tenir compte à la fois du jour de semaine et d’une tendance commune. Il faut estimer ses paramètres dans le passé disponible à l’origine de prévision.</p>
  <div class="formula">b̂ = moyenne((yₜ − yₜ₋₇)/7) · α̂ⱼ = moyenne(yₜ − b̂t pour le jour j) · ŷₜ = α̂ⱼ + b̂t</div>
  <p>L’estimation se fait en deux étapes. On compare chaque observation au même jour de la semaine précédente pour estimer la pente quotidienne. Ensuite, on retire cette pente de chaque mesure et on moyenne les résidus de niveau par jour de semaine. Chaque α̂ⱼ représente un niveau extrapolé au temps t = 0 pour ce jour.</p>
  <div class="lesson-example"><h2>Extrapoler un niveau du lundi</h2><p>Indexons les jours à partir de zéro. Trois lundis aux indices 0, 7 et 14 donnent 40, 43,5 et 47 trajets en moyenne. Les autres jours suivent ici la même pente de 0,5. Pour les lundis, retirer 0,5t ramène les trois niveaux à 40. Le modèle prévoit 40 + 0,5 × 21 = 50,5 au lundi suivant. Une prévision moyenne peut être fractionnaire même si chaque mesure est entière.</p></div>
  <p>Le laboratoire contient un saut durable du niveau à partir de J44. Une tendance estimée sur tout l’historique s’adapte lentement à ce changement. Une fenêtre plus courte réagit plus vite, au prix d’une estimation potentiellement plus variable. <a class="text-link" href="#ml/ajuster">Revoir l’ajustement des paramètres</a></p>`,
  task:'Choisis le modèle de tendance et compare deux origines, J35 puis J49. Observe la pente ajustée, les écarts et l’effet du saut de fréquentation.',
  answer:'Depuis J35, le saut de J44 est encore inconnu. Depuis J49, des comparaisons entre semaines traversent la rupture. Une partie du saut peut alors être attribuée à la pente, ce qui affecte les prévisions suivantes.',
  experiment:root=>forecastStudio(root,'fit')
 },
 validation:{
  title:'Évaluer par origines successives',symbol:'MAEₕ = moyenneₒ |yₒ₊ₕ − ŷₒ₊ₕ|',
  reading:`<p class="lead">Pour juger une méthode temporelle, on rejoue la décision telle qu’elle aurait été prise à plusieurs dates historiques. À chaque origine, on ajuste les paramètres avec ce qui était connu puis on mesure l’erreur à un horizon fixé.</p>
  <h2>Conserver le sens du temps</h2><p>Le laboratoire utilise une fenêtre croissante. L’entraînement s’arrête successivement aux jours 28, 35, 42, 49 et 56. À chaque date, on recalcule la pente et les niveaux si le modèle en a besoin. Les méthodes sont comparées sur les mêmes cinq cibles. La MAE exprime l’écart moyen en trajets.</p>
  <div class="lesson-example"><h2>Pourquoi un mélange aléatoire serait trompeur</h2><p>Imagine que tu dois prévoir J31 depuis J28. Un tirage aléatoire qui place J44 à J55 dans l’entraînement communique déjà le nouveau niveau au modèle. Son score répond alors à une autre question. Même un tri final par dates n’efface pas cette information. La normalisation et la sélection des paramètres doivent aussi être apprises à l’intérieur de chaque fenêtre.</p></div>
  <p>Si tu choisis une méthode après avoir vu les scores, ces dates servent de validation. Garde une période ultérieure intacte pour un test final. Ici, les cinq origines tombent le même jour de semaine. Pour couvrir tous les jours d’émission possibles, il faudrait y ajouter d’autres origines. <a class="text-link" href="#ml/validation">Revoir le rôle de la validation</a></p>`,
  task:'Compare les trois méthodes à h = 1, puis à h = 7. Lis les erreurs date par date. Le classement change-t-il ? Quelle origine est exposée à la rupture de niveau ?',
  answer:'La cible se déplace avec h, et certaines prévisions franchissent J44 sans qu’aucune mesure du nouveau régime soit disponible à leur origine. La MAE résume ces écarts. Une comparaison juste conserve les mêmes origines et le même horizon pour les trois méthodes.',
  experiment:evaluateStudio
 }
};
function art(){
  return '<svg viewBox="0 0 295 130" aria-hidden="true"><rect x="204" y="17" width="68" height="93" fill="#c6deda"/><path d="M22 18v91h252M204 20v89" stroke="#71998a" fill="none"/><polyline points="22,92 35,84 48,90 61,58 74,65 87,79 100,82 113,66 126,72 139,44 152,49 165,64 178,67 191,53 204,59" stroke="#437c63" stroke-width="3" fill="none"/><polyline points="204,59 217,33 230,38 243,53 256,56 269,42" stroke="#655d96" stroke-width="3" stroke-dasharray="6 4" fill="none"/></svg>';
}
export default {
 room:{name:'TimeSeriesClassroom',role:'Prévision temporelle',theme:'gradient',question:'Comment prévoir une quantité future avec les seules observations déjà disponibles ?',icon:'clock'},
 chapters:[['Lire une série',['calendrier','saison','retards']],['Prévoir puis vérifier',['reference','modele','validation']]],
 descriptions:['Identifier la cadence des mesures et les informations disponibles à chaque origine.','Comparer des références, ajuster un modèle hebdomadaire et mesurer ses erreurs dans le temps.'],
 lessons,
 labs:[{id:'prevision',title:'Prévoir les trajets de vélos',description:'Rejoue le soir d’une prévision et révèle la fréquentation des jours suivants.',task:'Déplace l’origine, choisis une méthode, puis vérifie où le futur s’écarte de ta prévision.',lessons:['saison','retards','reference','modele'],render:root=>forecastStudio(root,'fit')},
 {id:'origines',title:'Banc de validation chronologique',description:'Compare cinq prévisions émises à des dates différentes.',task:'Fixe un horizon et compare les méthodes sur les mêmes cibles.',lessons:['reference','modele','validation'],render:evaluateStudio}],
 notebooks:[{id:'prevision',room:'timeseries',title:'Prévoir une semaine de fréquentation',lesson:'modele',file:'timeseries-prevision.ipynb'}],
 art
};
