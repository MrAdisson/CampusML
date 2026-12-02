// One ticket per repair. A repeated export row for B is deliberately identical.
const tickets=[
 {id:'A',distance:0,unit:'km',type:'ville',duration:20},
 {id:'B',distance:100,unit:'mi',type:'cargo',duration:65},
 {id:'B',distance:100,unit:'mi',type:'cargo',duration:65},
 {id:'C',distance:null,unit:'km',type:'ville',duration:45},
 {id:'D',distance:240,unit:'km',type:'cargo',duration:55},
 {id:'E',distance:800,unit:'km',type:'pliant',duration:80}
];
const fmt=v=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:3}).format(v);
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const source=(root,...fns)=>{root.querySelector('code').textContent=fns.map(f=>f.toString()).join('\n\n');};
const details='<details class="lesson-check"><summary>Sous le capot · lire le calcul exécuté</summary><pre><code></code></pre></details>';
function cleanTickets(records,convert=true,deduplicate=true){
  // In this fixture, an id repeated with identical fields is a duplicate export.
  const seen=new Set(),rows=[];
  for(const record of records){
    if(deduplicate && seen.has(record.id))continue;
    seen.add(record.id);
    const km=record.distance===null?null:record.distance*(convert&&record.unit==='mi'?1.609344:1);
    rows.push({...record,km});
  }
  return rows;
}
function audit(root){
  root.innerHTML='<div class="button-row"><label><input name="unique" type="checkbox" checked> Une ligne par intervention</label><label><input name="units" type="checkbox" checked> Convertir les miles en kilomètres</label></div><div class="data-table"></div><p class="live-calculation"></p>'+details;
  function draw(){
    const units=root.querySelector('[name=units]').checked;
    const rows=cleanTickets(tickets,units,root.querySelector('[name=unique]').checked);
    const durations=rows.map(r=>r.duration);
    const observed=rows.filter(r=>r.km!==null);
    root.querySelector('.data-table').innerHTML=table(['Ticket','Compteur brut','Valeur retenue','Réparation'],rows.map(r=>[r.id,r.distance===null?'absent':r.distance+' '+r.unit,r.km===null?'manquante':fmt(r.km)+' '+(units?'km':r.unit),r.duration+' min']));
    root.querySelector('.live-calculation').textContent=rows.length+' lignes · '+new Set(rows.map(r=>r.id)).size+' interventions · durée moyenne '+fmt(durations.reduce((a,b)=>a+b)/rows.length)+' min · moyenne des compteurs observés '+(units?fmt(observed.reduce((a,b)=>a+b.km,0)/observed.length)+' km.':'incomparable tant que les unités sont mélangées.');
  }
  root.onchange=draw;draw();source(root,cleanTickets);
}
function median(values){
  const sorted=[...values].sort((a,b)=>a-b);
  const mid=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2;
}
function fitEncoder(history){
  return {
    median:median(history.filter(r=>r.km!==null).map(r=>r.km)),
    categories:[...new Set(history.map(r=>r.type))].sort()
  };
}
function encode(record,encoder){
  const missing=record.km===null;
  const km=missing?encoder.median:record.km;
  const known=encoder.categories.includes(record.type);
  return [km,Number(missing),...encoder.categories.map(c=>Number(c===record.type)),Number(!known)];
}
function pipeline(root){
  const rows=cleanTickets(tickets),history=rows.slice(0,-1);
  root.innerHTML='<div class="studio-tools"><label>Ligne à transformer<select name="ticket">'+rows.map(r=>'<option>'+r.id+'</option>').join('')+'</select></label><label>Données utilisées pour ajuster le transformateur<select name="scope"><option value="train">Entraînement · A à D</option><option value="leak">Expérience de fuite · A à E</option></select></label></div><div class="data-input"></div><div class="data-table"></div><p class="live-calculation"></p>'+details;
  root.querySelector('[name=ticket]').value='C';
  function draw(){
    const contaminated=root.querySelector('[name=scope]').value==='leak';
    const encoder=fitEncoder(contaminated?rows:history),r=rows.find(v=>v.id===root.querySelector('[name=ticket]').value);
    const names=['Distance (km)','Compteur absent',...encoder.categories.map(c=>'Type '+c),'Type inconnu'];
    root.querySelector('.data-input').textContent='Ticket '+r.id+' · '+(r.km===null?'compteur absent':fmt(r.km)+' km')+' · vélo '+r.type+'.';
    root.querySelector('.data-table').innerHTML=table(['Entrée du modèle','Valeur'],encode(r,encoder).map((v,i)=>[names[i],fmt(v)]));
    root.querySelector('.live-calculation').textContent='Médiane apprise sur les compteurs présents · '+fmt(encoder.median)+' km. '+(contaminated?'Le ticket E réservé pour le test influence maintenant le remplacement et le vocabulaire.':'Le ticket E reste réservé. Une nouvelle catégorie utilise toujours la dernière colonne.');
  }
  root.onchange=draw;draw();source(root,fitEncoder,encode);
}

const lessons={
 observation:{
  title:'Définir ce que représente un exemple',symbol:'clé · unité d’observation · cible',
  reading:`<p class="lead">Avant de choisir un modèle, termine cette phrase : « À cet instant, pour cet objet, je veux prédire cette quantité. » Les trois précisions déterminent quelles lignes compter, quelle information garder et à quel moment le modèle pourra l’utiliser.</p>
  <h2>Choisir la bonne unité d’observation</h2><p>Un atelier veut annoncer une durée de réparation quand un vélo lui est confié. Une ligne doit donc représenter une intervention reçue. Le même vélo peut revenir trois fois et former trois exemples légitimes. À l’inverse, trois lignes de pièces détachées pour une seule intervention n’en font pas trois. On appelle granularité le niveau de détail auquel une ligne décrit le monde. Une clé de ticket permet de retrouver les enregistrements se rapportant à la même intervention.</p>
  <p>La cible sera la durée mesurée à la fin de la réparation. Elle est disponible pour les exemples historiques. Pour un nouveau ticket, seules les entrées présentes à la réception peuvent servir : compteur, type de vélo, défaut déclaré. Utiliser une colonne « pièces finalement remplacées » introduirait une information du futur dans les entrées. Même si la colonne existe dans l’export final, elle n’existait pas au moment où l’atelier devait répondre.</p>
  <h2>Pourquoi une ligne en double change l’apprentissage</h2><p>Le fichier de démonstration répète exactement B à cause d’un export. Sur les cinq tickets distincts, les durées valent 20, 65, 45, 55 et 80 minutes. Une moyenne accorde un vote à chaque ligne. Conserver B deux fois revient à accorder deux votes à sa réparation de 65 minutes. De même, si l’on moyenne les pertes par ligne pendant l’entraînement, reproduire une ligne augmente son influence. Un identifiant répété avec des champs contradictoires demanderait une enquête sur la source avant de choisir la version à retenir.</p>`,
  task:'Décoche « Une ligne par intervention ». Calcule la nouvelle durée moyenne et explique pourquoi le nombre réel de réparations reste le même.',
  answer:'Les cinq tickets totalisent 265 minutes, soit 53 minutes par ticket. Le doublon porte le total des lignes à 330 pour six lignes, soit 55 minutes. L’atelier a toujours traité cinq interventions.',experiment:audit
 },
 unites:{
  title:'Rendre les mesures comparables',symbol:'mesure = valeur × unité',
  reading:`<p class="lead">Un type informatique comme « nombre décimal » indique quels calculs on peut écrire. Pour décider si ces calculs ont un sens, il faut aussi connaître l’unité, le protocole de mesure et la signification d’une absence. Ces informations font partie du schéma des données.</p>
  <h2>Une conversion doit préserver la quantité</h2><p>Une distance de 100 miles et une distance de 100 kilomètres ont la même valeur stockée et des longueurs différentes. On choisit une unité commune, puis on applique le facteur de conversion, ici 1 mile = 1,609344 km. L’analyse des unités explique la multiplication : miles × (kilomètres / mile) donne des kilomètres. Cette transformation est déterministe. Le facteur est connu avant de lire les tickets.</p>
  <p>Sur le ticket B, 100 mi deviennent environ 160,934 km. En conservant le compteur brut et son unité à côté de la nouvelle colonne, on peut retrouver l’origine d’une valeur surprenante. Arrondir pour l’affichage suffit : conserver la précision pour les calculs évite d’accumuler des écarts. Une unité absente ou ambiguë demanderait un traitement explicite avant d’inclure la mesure dans une moyenne.</p>
  <h2>Que signifie zéro ?</h2><p>Le ticket A a un compteur renseigné à zéro. Le ticket C n’a aucune mesure. Les traiter comme la même valeur ferait passer une absence d’information pour une distance observée. Le lab laisse donc la cellule absente et calcule une moyenne des distances observées sur un dénominateur explicite. La leçon suivante construit une entrée numérique pour C et garde une trace de ce remplacement.</p>`,
  task:'Repère A, B et C dans la table. Neutralise la conversion, puis réactive-la. Quelles lignes doivent changer de valeur, et quelle moyenne devient calculable ?',
  answer:'Seule la distance enregistrée en miles change de nombre. A reste à zéro, C reste absent. Après conversion on peut comparer les distances observées en kilomètres, en excluant C du dénominateur.',experiment:audit
 },
 manquantes:{
  title:'Apprendre un remplacement des valeurs absentes',symbol:'m = médiane du train · (distance*, indicateur)',
  reading:`<p class="lead">Un modèle dense qui multiplie un vecteur par des poids attend un nombre dans chaque position. Pour une mesure manquante, l’imputation consiste à produire un remplacement selon une règle précise. On doit décider d’où viennent les paramètres de cette règle et ce qu’il reste possible d’inférer ensuite.</p>
  <h2>Pourquoi choisir une médiane ?</h2><p>On trie les valeurs présentes et on prend la valeur centrale, ou la moyenne des deux centrales pour un effectif pair. Un nombre extrême peut devenir très grand sans déplacer beaucoup le milieu du classement. Cette propriété rend la médiane intéressante quand un compteur exceptionnellement élevé rend la moyenne peu représentative. Pour les tickets d’entraînement A à D, les trois valeurs observées sont 0, 160,9344 et 240 km. La médiane vaut donc 160,9344 km.</p>
  <p>Remplacer C par cette médiane donne au modèle une valeur numérique. Rien dans le calcul ne prouve que C a réellement parcouru cette distance. On ajoute une deuxième entrée qui vaut 1 si la mesure a été remplacée et 0 sinon. Ainsi un compteur renseigné à la valeur médiane et un compteur absent restent distinguables. Si les compteurs manquent surtout sur de vieux vélos, l’absence elle-même peut être informative. La fiabilité de cette relation doit être vérifiée sur de nouveaux tickets.</p>
  <h2>La médiane fait partie du modèle déployé</h2><p>Il faut ajuster le remplacement sur le lot d’entraînement, conserver la valeur obtenue et l’appliquer telle quelle aux futurs tickets. Si l’on inclut le ticket de test E à 800 km, la médiane passe à (160,9344 + 240)/2. Le test modifie maintenant la façon de représenter les exemples d’entraînement. C’est une <a href="#ml/fuite">fuite de données</a> même si on n’a jamais regardé la durée cible de E. Une colonne entièrement vide pendant l’entraînement demanderait une autre règle, puisqu’elle n’a aucune médiane observable.</p>`,
  task:'Sélectionne C et compare les deux périmètres d’ajustement. Reviens à A ensuite. Quelle entrée distingue un compteur absent d’un zéro mesuré ?',
  answer:'Avec A à D la distance imputée de C vaut 160,9344 km, avec A à E elle vaut 200,4672 km. C conserve l’indicateur 1. Pour A, la distance vaut réellement zéro et son indicateur vaut 0.',experiment:pipeline
 },
 categories:{
  title:'Coder les catégories et réutiliser le même schéma',symbol:'fit(historique) puis transform(nouvel exemple)',
  reading:`<p class="lead">Une catégorie désigne une modalité, par exemple vélo cargo ou vélo de ville. Pour la donner à une couche numérique, on définit un encodage qui conserve les distinctions pertinentes. Le choix du code détermine quelles relations le modèle pourra facilement représenter.</p>
  <h2>Pourquoi une colonne par catégorie ?</h2><p>Attribuer les entiers 1, 2 et 3 à trois types inventerait un ordre. Une régression de coefficient w imposerait même un écart de prédiction identique entre 1 et 2, puis entre 2 et 3. Avec un indicateur par type, chaque colonne vaut 0 ou 1 et chaque coefficient peut avoir son propre effet. On appelle cet encodage one-hot. Une base de référence peut également être omise si l’on souhaite interpréter une régression avec intercept.</p>
  <p>Le transformateur apprend la liste triée des types observés dans les tickets A à D, « cargo » et « ville ». Pour le ticket B, le groupe d’indicateurs (cargo, ville, inconnu) vaut (1,0,0). E présente un type « pliant » jamais vu. En lui réservant la colonne « inconnu », on obtient (0,0,1) et on garde la largeur et l’ordre des entrées. En l’absence d’exemples inconnus pendant l’entraînement, le modèle n’aura pas appris un effet spécifique fiable pour cette colonne.</p>
  <h2>Rejouer les transformations</h2><p>La première étape, fit, mémorise le vocabulaire et la médiane sur les seuls tickets d’entraînement. La seconde, transform, prend ces paramètres et un ticket pour produire ses entrées, sans consulter sa durée cible. Le même ordre de colonnes doit être conservé à l’entraînement, au test et en production. Réordonner « ville » et « cargo » appliquerait les poids à d’autres informations, même si les dimensions sont encore correctes. Compare ce problème au choix d’un <a href="#language/jetons">vocabulaire de jetons</a> ou au <a href="#vision/format">format d’entrée d’une image</a>.</p>`,
  task:'Sélectionne E avec le schéma appris sur A à D. Prédis la colonne activée, puis ajuste sur A à E. Combien d’entrées le modèle recevrait-il dans chaque configuration ?',
  answer:'Le schéma historique a cinq entrées : distance, indicateur d’absence, cargo, ville, inconnu. E active inconnu. Si son type est appris à tort dans le test, une sixième entrée apparaît et « pliant » a sa propre colonne.',experiment:pipeline
 }
};
function art(){
 const rows=[['A','0','ville'],['B','161','cargo'],['C','?','ville']];
 return '<svg viewBox="0 0 295 130" aria-hidden="true"><rect x="30" y="20" width="160" height="90" rx="8" fill="#e2ece7" stroke="#719682"/>'+rows.map((r,i)=>'<g font-family="monospace" font-size="12" fill="#315747">'+r.map((v,j)=>'<text x="'+(42+j*46)+'" y="'+(44+i*26)+'">'+v+'</text>').join('')+'</g>').join('')+'<path d="M197 63h25l-5-5m5 5-5 5" fill="none" stroke="#60937b" stroke-width="2"/><g fill="#71a38a"><rect x="232" y="29" width="29" height="16" rx="3"/><rect x="232" y="54" width="13" height="16" rx="3"/><rect x="232" y="79" width="23" height="16" rx="3"/></g></svg>';
}
export default {
 room:{name:'DataClassroom',role:'Préparation des données',theme:'gradient',question:'Comment transformer un historique brut en exemples fiables pour apprendre ?',icon:'data'},
 chapters:[['Comprendre les observations',['observation','unites']],['Construire les entrées du modèle',['manquantes','categories']]],
 descriptions:['Identifier la bonne ligne, le moment de prédiction et la signification des mesures.','Apprendre une médiane et un vocabulaire puis appliquer le même schéma à de nouveaux tickets.'],
 lessons,art,labs:[
 {id:'audit',title:'Inspecter les tickets d’un atelier',description:'Retrouve les interventions derrière l’export brut et vérifie l’effet des unités et des doublons.',task:lessons.observation.task,lessons:['observation','unites'],render:audit},
 {id:'pipeline',title:'Rejouer une préparation de données',description:'Suis un ticket jusqu’au vecteur envoyé au modèle et mesure l’effet d’une fuite.',task:lessons.categories.task,lessons:['unites','manquantes','categories'],render:pipeline}],
 notebooks:[{id:'tickets',room:'data',title:'Du ticket brut au vecteur numérique',lesson:'categories',file:'data-tickets.ipynb'}]
};
