import {fmt,slider} from './math-studio.mjs';

const start='⟨début⟩', end='⟨fin⟩', unknown='⟨inconnu⟩';
const corpus='le chat dort\nle chat rêve\nle train roule\nle chat dort';
const escapeText=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function tokenize(text){
  return text.normalize('NFC').toLocaleLowerCase('fr').replaceAll("'",'’')
    .match(/[\p{L}\p{M}]+|\p{N}+|[^\s]/gu)??[];
}

// Les compteurs sont les paramètres appris. Chaque ligne représente une phrase.
export function fitBigram(text){
  const counts=new Map(), vocabulary=new Set([end,unknown]);
  for(const line of text.split(/\r?\n/)){
    const tokens=tokenize(line);
    if(!tokens.length)continue;
    let previous=start;
    for(const next of [...tokens,end]){
      vocabulary.add(next);
      if(!counts.has(previous))counts.set(previous,new Map());
      const row=counts.get(previous);
      row.set(next,(row.get(next)??0)+1);
      previous=next;
    }
  }
  return {counts,vocabulary};
}
export function distribution(model,context,alpha){
  const row=model.counts.get(context)??new Map();
  const observations=[...row.values()].reduce((a,b)=>a+b,0);
  const total=observations+alpha*model.vocabulary.size;
  return [...model.vocabulary].map(token=>({
    token,count:row.get(token)??0,
    p:total>0?((row.get(token)??0)+alpha)/total:null
  })).sort((a,b)=>b.count-a.count||a.token.localeCompare(b.token,'fr'));
}
function table(headers,rows){
  return `<table><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function source(root,fn){
  const details=document.createElement('details'), summary=document.createElement('summary'),pre=document.createElement('pre'),code=document.createElement('code');
  summary.textContent='Lire le calcul exécuté';code.textContent=fn.toString();pre.append(code);details.append(summary,pre);root.append(details);
}
function tokensDemo(root){
  root.innerHTML=`<label class="control-label">Texte à découper<input class="lang-text" value="L’eau coule !" maxlength="100"></label>
    <div class="studio-tools"><label>Unité<select><option value="word">Groupes de lettres et ponctuation</option><option value="char">Points de code, espaces inclus</option></select></label></div>
    <div class="button-row lang-sequence"></div><p class="live-calculation" aria-live="polite"></p>`;
  const input=root.querySelector('input'),unit=root.querySelector('select');
  function draw(){
    const normalized=input.value.normalize('NFC').toLocaleLowerCase('fr').replaceAll("'",'’');
    const t=unit.value==='word'?tokenize(input.value):Array.from(normalized);
    root.querySelector('.lang-sequence').innerHTML=t.map(s=>`<code class="pill">${escapeText(s===' '?'␠':s)}</code>`).join('');
    root.querySelector('.live-calculation').textContent=`${t.length} jeton(s), ${new Set(t).size} unité(s) distincte(s). La normalisation met les lettres en minuscules et unifie les apostrophes.`;
  }
  input.oninput=draw;unit.onchange=draw;draw();
}
function contextDemo(root){
  root.innerHTML=`<label class="control-label">Historique<select class="prefix"><option>le petit chat</option><option>un autre chat</option><option>le petit train</option></select></label>
    ${slider('window-size','Longueur de la fenêtre',1,3,1,1)}<p class="live-calculation" aria-live="polite"></p>`;
  const field=root.querySelector('input'),prefix=root.querySelector('.prefix');
  const phrases=['le petit chat dort','un autre chat joue','le petit train roule'];
  function draw(){
    const n=+field.value,history=tokenize(prefix.value).slice(-n);
    const matches=phrases.map(tokenize).filter(p=>p.slice(-1-n,-1).join(' ')===history.join(' '));
    root.querySelector('output').value=n;
    root.querySelector('.live-calculation').textContent=`Contexte retenu « ${history.join(' ')} ». ${matches.length} historique(s) correspondant(s) dans les trois phrases. Suites observées · ${matches.map(m=>m.at(-1)).join(', ')}.`;
  }
  field.oninput=draw;prefix.onchange=draw;draw();
}
function bars(probabilities){
  const shown=probabilities.slice(0,8),height=34+shown.length*23;
  return `<svg viewBox="0 0 400 ${height}" role="img" aria-label="Probabilités des huit premières issues au maximum"><g class="plot-text">
    ${shown.map(({token,p},i)=>`<text x="5" y="${23*i+23}">${escapeText(token.slice(0,12))}</text><rect x="114" y="${23*i+12}" width="${(p??0)*192}" height="10" rx="3" fill="#806b96"/><text x="318" y="${23*i+23}">${p===null?'indéfinie':fmt(p*100)+' %'}</text>`).join('')}</g></svg>`;
}
function modelBench(root,{editable=false,smooth=false}={}){
  root.innerHTML=`<label class="control-label">Corpus d’entraînement · une phrase par ligne<textarea rows="4" maxlength="1600" ${editable?'':'readonly'}>${corpus}</textarea></label>
    ${editable?'<button class="primary lang-fit">Ajuster sur ce corpus</button>':''}
    <div class="studio-tools"><label>Jeton de contexte<select class="lang-context"></select></label></div>
    ${smooth?slider('pseudo-count','Pseudo-compte α',0,2,.1,1):''}
    <div class="function-graph lang-graph"></div><p class="live-calculation" aria-live="polite"></p>`;
  const textarea=root.querySelector('textarea'),select=root.querySelector('select'),field=root.querySelector('input');
  let model;
  function paint(){
    const alpha=field?+field.value:0,context=select.value;
    if(field)root.querySelector('output').value=fmt(alpha);
    const probs=distribution(model,context,alpha);
    const n=probs.reduce((s,v)=>s+v.count,0);
    root.querySelector('.lang-graph').innerHTML=bars(probs);
    const first=probs[0];
    const equation=first.p===null?'Aucune observation pour ce contexte. À α nul, la distribution est indéfinie.':
      `Pour « ${first.token} », (${first.count} + ${fmt(alpha)}) / (${n} + ${fmt(alpha)} × ${model.vocabulary.size}) ≈ ${fmt(first.p)}.`;
    root.querySelector('.live-calculation').textContent=`Après « ${context} », la table contient ${n} transition(s). Vocabulaire de sortie · ${model.vocabulary.size} jetons. ${equation}${probs.length>8?' Le graphique montre les huit premières issues par nombre d’observations.':''}`;
  }
  function fit(){
    const prev=select.value;
    model=fitBigram(textarea.value);
    const contexts=[...new Set([start,...model.counts.keys(),unknown])];
    select.replaceChildren(...contexts.map(s=>new Option(s,s)));
    select.value=contexts.includes(prev)?prev:contexts.includes('chat')?'chat':start;
    paint();
  }
  select.onchange=paint;if(field)field.oninput=paint;
  if(editable)root.querySelector('.lang-fit').onclick=fit;
  fit();source(root,editable?fitBigram:distribution);
}
function testSentence(model,text,alpha){
  let previous=start;
  return [...tokenize(text),end].map(raw=>{
    const token=model.vocabulary.has(raw)?raw:unknown;
    const {p}=distribution(model,previous,alpha).find(d=>d.token===token);
    const transition={previous,token,p,bits:p===null?null:p===0?Infinity:-Math.log2(p)};
    previous=token;
    return transition;
  });
}
function surpriseBench(root){
  root.innerHTML=`<label class="control-label">Phrase à évaluer<select><option>le chat dort</option><option>le chat roule</option><option>le chien dort</option></select></label>
    ${slider('test-alpha','Pseudo-compte α',0,2,.1,0)}<div class="lang-test"></div><p class="live-calculation" aria-live="polite"></p>`;
  const model=fitBigram(corpus),select=root.querySelector('select'),field=root.querySelector('input');
  function draw(){
    const transitions=testSentence(model,select.value,+field.value);
    const bits=v=>v===null?'indéfinie':Number.isFinite(v)?fmt(v):'∞';
    root.querySelector('output').value=fmt(+field.value);
    root.querySelector('.lang-test').innerHTML=table(['Contexte','Cible','Probabilité','Surprise (bits)'],transitions.map(t=>[escapeText(t.previous),escapeText(t.token),bits(t.p),bits(t.bits)]));
    const undefinedRow=transitions.some(t=>t.p===null);
    const H=undefinedRow?null:transitions.reduce((s,t)=>s+t.bits,0)/transitions.length;
    root.querySelector('.live-calculation').textContent=undefinedRow?'Le contexte inconnu a une ligne vide. Augmente α pour définir toutes les probabilités.':`Sur ${transitions.length} prédictions, fin de phrase comprise, H ≈ ${bits(H)} bits/jeton. Perplexité 2ᴴ ≈ ${bits(2**H)}.`;
  }
  field.oninput=draw;select.onchange=draw;draw();
}
export function attend(q,position){
  const keys=[[1,0],[0,1],[1,1]],values=[[2,0],[0,2],[1,1]];
  const scores=keys.map(([x,y],i)=>i<=position?(q[0]*x+q[1]*y)/Math.sqrt(2):-Infinity);
  const max=Math.max(...scores),powers=scores.map(s=>Math.exp(s-max)),sum=powers.reduce((a,b)=>a+b,0);
  const weights=powers.map(v=>v/sum);
  const output=[0,1].map(j=>weights.reduce((v,w,i)=>v+w*values[i][j],0));
  return {scores,weights,output};
}
function attentionBench(root){
  root.innerHTML=`<div class="studio-tools"><label>Position de la requête<select><option value="0">Premier jeton</option><option value="1">Deuxième jeton</option><option value="2" selected>Troisième jeton</option></select></label></div>
    ${slider('query-x','Première coordonnée de q',-3,3,.1,0)}<div class="lang-att"></div><div class="function-graph"></div><p class="live-calculation" aria-live="polite"></p>`;
  const field=root.querySelector('input'),select=root.querySelector('select'),words=['le','train','roule'];
  function draw(){
    const q=+field.value,{scores,weights,output}=attend([q,0],+select.value);
    root.querySelector('output').value=fmt(q);
    root.querySelector('.lang-att').innerHTML=table(['Jeton','Clé k','Valeur v','Score'],words.map((w,i)=>[w,['(1, 0)','(0, 1)','(1, 1)'][i],['(2, 0)','(0, 2)','(1, 1)'][i],Number.isFinite(scores[i])?fmt(scores[i]):'masqué']));
    root.querySelector('.function-graph').innerHTML=bars(words.map((w,i)=>({token:w,p:weights[i]})));
    root.querySelector('.live-calculation').textContent=`q = (${fmt(q)}, 0). Le contexte transmis est une somme pondérée des trois valeurs, environ (${output.map(fmt).join(' ; ')}). La somme des poids vaut ${fmt(weights.reduce((a,b)=>a+b,0))}.`;
  }
  select.onchange=draw;field.oninput=draw;draw();source(root,attend);
}
const lessons={
 jetons:{
  title:'Transformer le texte en une suite de jetons',symbol:'texte → unités → identifiants',
  reading:`<p class="lead">Un modèle de langage calcule sur des suites d’unités discrètes appelées jetons. Avant de prédire une suite, tu dois donc décider ce qui compte comme une unité. Cette décision fixe à la fois la longueur de la séquence et les distinctions que le modèle pourra apprendre.</p>
  <h2>Pourquoi segmenter ?</h2><p>Une table de probabilités a besoin d’issues que l’on peut compter. Si « Train » et « train » sont deux symboles distincts, leurs occurrences alimentent deux cases. Les réunir en minuscules donne plus d’exemples par case, mais efface l’indice de début de phrase ou de nom propre. Une segmentation par lettres permet de composer des termes nouveaux avec peu de symboles. Elle allonge les séquences nécessaires pour représenter une idée. Une segmentation par mots raccourcit les suites, mais un mot rare peut devenir un symbole presque jamais observé. Les tokeniseurs en sous-mots offrent une solution intermédiaire.</p>
  <h2>Suivre une phrase avant le modèle</h2><p>Notre découpage met le texte en minuscules, unifie les apostrophes et conserve la ponctuation. « L’eau coule ! » donne cinq jetons : l, ’, eau, coule et !. Les espaces séparent les groupes et ne sont pas conservés. Une fois la liste des symboles connus établie sur les données d’entraînement, on peut associer chaque symbole à un entier pour indexer un tableau. La différence numérique entre deux identifiants arbitraires ne mesure aucune ressemblance linguistique. Tu peux comparer ce choix au <a href="#data/categories">codage des catégories dans une table</a>.</p>
  <p>Un réseau peut apprendre une table de vecteurs, les embeddings. L’identifiant sélectionne une ligne dont les coordonnées seront ajustées selon la tâche. Tu retrouves ici la notion de <a href="#neural/neurone">représentation apprise</a>. La table de comptages du premier modèle permettra déjà d’apprendre sans construire un réseau.</p>`,
  task:'Découpe « L’eau coule ! » avec les deux unités. Ajoute une majuscule, puis un deuxième espace. Explique quelles modifications changent la suite obtenue.',
  answer:'Le découpage en groupes conserve cinq jetons malgré la majuscule ou un espace supplémentaire. Le découpage par points de code conserve les espaces, donc le deuxième espace allonge la suite.',experiment:tokensDemo
 },
 contexte:{
  title:'Construire les couples contexte et cible',symbol:'(historique, prochain jeton)',
  reading:`<p class="lead">Dans la prédiction du prochain jeton, le texte fournit les entrées et les réponses. On choisit une position, on montre au modèle le préfixe disponible et on utilise le jeton suivant comme cible. Ce signal construit à partir des données rend l’apprentissage auto-supervisé.</p>
  <h2>Ce qu’un exemple permet de savoir</h2><p>Dans « le petit chat dort », on peut associer « le petit chat » à « dort ». Au moment de prédire, « dort » doit rester invisible. Pour traiter la fin, on ajoute une cible spéciale de fin de phrase. Pour le premier mot, on utilise un marqueur de début. Ainsi une phrase de quatre mots fournit cinq prédictions, fin comprise. Si l’on veut mesurer la capacité à traiter de nouveaux documents, il faut réserver des documents entiers avant d’en extraire les fenêtres.</p>
  <p>La longueur de contexte est une hypothèse du modèle. En gardant un seul jeton, « le petit chat » et « un autre chat » arrivent dans la même case « chat ». Le modèle leur attribue donc la même distribution, même si les suites observées diffèrent. Avec deux jetons, « petit chat » et « autre chat » sont distinguables. En contrepartie, il faut avoir rencontré chaque nouvelle combinaison pour pouvoir la compter.</p>
  <p>Dans un système de suggestions, on peut vouloir présenter plusieurs suites plausibles. Une distribution conserve cette ambiguïté. Choisir ensuite la suite la plus probable ou tirer au hasard selon ces probabilités sont deux décisions d’utilisation du modèle.</p>`,
  task:'Avec « le petit chat », passe d’un à deux jetons de contexte. Combien d’historiques restent compatibles et quelles suites sont encore observées ?',
  answer:'Avec « chat », deux historiques du petit corpus correspondent, avec « dort » ou « joue ». Avec « petit chat », seule la phrase finissant par « dort » correspond. Cela décrit cet échantillon de trois phrases.',experiment:contextDemo
 },
 bigrammes:{
  title:'Entraîner une table de transitions',symbol:'p(v | u) = C(u,v) / C(u)',
  reading:`<p class="lead">Un bigramme est une paire de jetons consécutifs. Le modèle bigramme conserve uniquement le dernier jeton u pour prédire le suivant v. Ses paramètres sont les fréquences conditionnelles des différentes suites pour chaque contexte.</p>
  <h2>Pourquoi diviser par les occurrences du contexte ?</h2><p>C(u,v) compte les passages de u à v. Leur somme sur toutes les suites, C(u), indique combien d’occasions le corpus a données d’observer une suite après u. Diviser chaque compteur par ce total produit des probabilités qui s’additionnent à un dans cette ligne. Diviser par le total de toutes les transitions mélangerait la fréquence du contexte et celle de sa suite. On répondrait à la question « quelle est la fréquence de cette paire dans tout le corpus ? ».</p>
  <h2>Comment les poids de la table sont appris</h2><p>Dans le corpus initial, « chat » est suivi deux fois de « dort » et une fois de « rêve ». Pour cette ligne, le modèle affecte donc 2/3 et 1/3 aux deux issues. On peut retrouver ce résultat en cherchant la probabilité p de « dort » qui rend ces observations les plus vraisemblables. Le produit vaut p²(1−p) : chaque occurrence de « dort » apporte un facteur p, « rêve » apporte 1−p. La dérivée 2p−3p² s’annule en 2/3 à l’intérieur de l’intervalle. Les deux extrêmes rendent l’une des observations impossible.</p>
  <p>Rajouter des phrases puis réajuster modifie réellement les comptages. Cette procédure ne requiert aucun pas de gradient. Le modèle partage sa ligne entre toutes les phrases qui finissent par le même contexte.</p>`,
  math:['fonction','tangente'],task:'Sélectionne « chat ». Ajoute une ligne « le chat rêve » au corpus puis clique sur « Ajuster sur ce corpus ». Prédis la distribution avant de lire les barres.',
  answer:'La ligne contient désormais quatre transitions : deux « dort » et deux « rêve ». En fréquence brute, elles obtiennent chacune ½. Les autres contextes ont leurs propres lignes.',experiment:root=>modelBench(root,{editable:true})
 },
 lissage:{
  title:'Donner une chance aux suites absentes',symbol:'pα(v | u) = (C(u,v)+α) / (C(u)+αV)',
  reading:`<p class="lead">Une fréquence nulle peut signifier que l’échantillon est trop petit. Pour prédire de nouveaux textes, il est souvent utile de réserver une part de probabilité aux événements encore absents. Le lissage additif rend cette hypothèse explicite.</p>
  <h2>Le rôle exact de chaque terme</h2><div class="formula">pα(v | u) = (C(u,v) + α) / (C(u) + αV)</div><p>On accorde le même pseudo-compte α à chacune des V issues possibles. Le numérateur devient C(u,v)+α. Comme on a ajouté α à chacune des V cases, le total de la ligne doit augmenter de αV. Ajouter seulement α au dénominateur donnerait une somme des probabilités supérieure à un dès que V dépasse un. Pour α positif, même une ligne jamais observée devient définie et uniforme. Quand α devient grand devant les comptes réels, la distribution se rapproche aussi de l’uniforme.</p>
  <p>Après « chat », trois transitions sont observées et le vocabulaire initial compte huit issues, dont fin et inconnu. Avec α = 1, « dort » passe de 2/3 à 3/11 et une issue absente reçoit 1/11. On paie cette couverture en retirant de la masse aux suites déjà observées. Le jeton inconnu regroupe les termes absents du vocabulaire. Sa probabilité ne détaille pas comment la répartir entre leurs orthographes.</p>
  <p>Le lissage choisi dépend du corpus et du vocabulaire. On peut comparer des valeurs d’α sur des phrases de validation gardées à part. Choisir α à partir des phrases de test reviendrait à adapter le modèle aux données destinées à l’évaluer.</p>`,
  task:'Compare α = 0 et α = 1 après « chat ». Choisis ensuite le contexte inconnu et retrouve la valeur de chaque barre avec α positif.',
  answer:'Le corpus initial a six mots distincts (le, chat, dort, rêve, train, roule) plus fin et inconnu, soit huit issues. Avec α = 1, après « chat », « dort » vaut 3/11. Après un contexte jamais vu, chaque issue vaut 1/8.',experiment:root=>modelBench(root,{smooth:true})
 },
 surprise:{
  title:'Mesurer la surprise d’une phrase',symbol:'H = moyenne(−log₂ p) · perplexité = 2ᴴ',
  reading:`<p class="lead">Pour évaluer un modèle de langage, on lui présente une phrase réservée et on relève la probabilité qu’il avait accordée à chaque suite effectivement observée. La meilleure suggestion seule dit peu de la qualité d’une distribution. Un modèle peut hésiter raisonnablement ou donner presque toute la masse à une mauvaise suite.</p>
  <h2>Du produit à une mesure comparable</h2><p>La probabilité d’une séquence s’obtient en multipliant les probabilités conditionnelles successives. De longs produits de petits nombres sont difficiles à comparer. Le logarithme transforme ce produit en somme. Le signe moins donne une surprise nulle pour p = 1 et une surprise croissante quand p diminue. En base deux, une suite de probabilité ½ coûte un bit, ¼ coûte deux bits. Une seule issue de probabilité nulle et effectivement rencontrée rend la surprise infinie.</p>
  <p>On divise la somme par le nombre de cibles pour obtenir des bits par jeton. L’exponentielle en base deux ramène cette mesure à une échelle interprétable : prévoir comme un choix uniforme parmi quatre issues donnerait deux bits par cible et une perplexité de quatre. Cette comparaison suppose le même découpage et la même convention pour la fin de phrase. Une perplexité plus petite sur un autre vocabulaire n’établit pas à elle seule une amélioration.</p>
  <p>Dans « le chat roule », tous les mots sont connus et « roule » existe dans le corpus. C’est la transition « chat → roule » qui manque. Le tableau permet de repérer précisément où la prévision échoue. La phrase « le chat dort » sert de comparaison sur une phrase déjà vue.</p>`,
  math:['logarithme','exponentielle'],task:'Passe de « le chat dort » à « le chat roule » avec α nul. Repère la première surprise infinie. Augmente α et vérifie pourquoi la ligne redevient finie.',
  answer:'La transition « chat → roule » n’a jamais été observée et reçoit zéro avec α nul. Dès que α est positif, toutes les issues du vocabulaire reçoivent une probabilité positive.',experiment:surpriseBench
 },
 attention:{
  title:'Choisir de quel contexte lire l’information',symbol:'aᵢ = softmax(q · kᵢ / √d) · sortie = Σᵢ aᵢvᵢ',
  reading:`<p class="lead">Un modèle bigramme oublie tout jeton antérieur au dernier. L’attention propose un autre mécanisme : construire une représentation du contexte en mélangeant des informations de plusieurs positions avec des poids qui dépendent de la requête du moment.</p>
  <h2>Comparer, normaliser, combiner</h2><p>La requête q décrit ce que la position courante cherche. À chaque position disponible correspondent une clé k et une valeur v. Le produit scalaire q · k donne un score de compatibilité. On le divise par √d, où d est le nombre de coordonnées de la clé. Avec des coordonnées indépendantes, centrées et de variance unitaire dans q et k, la variance d’une somme de d produits grandit comme d. Le facteur √d stabilise l’échelle des scores et évite que softmax se concentre trop vite sur une seule clé. Il s’agit d’une motivation statistique pour ce choix.</p>
  <p>Softmax transforme ensuite les scores visibles en poids positifs de somme un. Pour prédire la suite d’un texte, les positions futures doivent être masquées avant cette normalisation. La sortie est la somme pondérée des valeurs : les clés servent à choisir les poids, les valeurs portent ce qui sera transmis. Une couche de réseau peut apprendre les projections qui produisent q, k et v. Dans le lab, ces petits vecteurs sont fournis pour isoler un calcul d’attention.</p>
  <h2>Une moyenne que l’on peut vérifier à la main</h2><p>À la deuxième position, q = (0,0) donne deux scores visibles nuls. La troisième position reste masquée. Les poids sont (½, ½, 0) et les valeurs (2,0), (0,2), (1,1) se combinent en (1,1). Cette sortie est un vecteur de contexte. Dans un modèle de langage neuronal, d’autres opérations doivent encore produire des scores sur le vocabulaire pour prédire le prochain jeton.</p>`,
  math:['produit','racine','exponentielle'],task:'Choisis la deuxième position, laisse la coordonnée de q à zéro, puis augmente-la. Vérifie les poids, le masque et les deux coordonnées transmises.',
  answer:'À zéro les deux positions visibles pèsent chacune ½. Une première coordonnée positive avantage la clé (1,0) de « le » sur (0,1). La position future garde un poids nul.',experiment:attentionBench
 }
};

function art(){
 return '<svg viewBox="0 0 295 130" aria-hidden="true"><g fill="#e2cde1" stroke="#815f80"><rect x="14" y="46" width="49" height="32" rx="6"/><rect x="71" y="46" width="54" height="32" rx="6"/></g><g font-family="monospace" font-size="12" fill="#523b56"><text x="30" y="66">le</text><text x="84" y="66">chat</text></g><path d="M129 62h19m0 0 16-20h17m-33 20 16 22h17" fill="none" stroke="#a27c9c" stroke-width="2"/><g fill="#99769a"><rect x="183" y="36" width="88" height="13" rx="3"/><rect x="183" y="77" width="44" height="13" rx="3"/></g></svg>';
}
export default {
 room:{name:'LanguageClassroom',role:'Traitement du langage',theme:'policy',question:'Comment un texte devient-il une suite de prédictions, du comptage à l’attention ?',icon:'book'},
 chapters:[['Du texte aux comptages',['jetons','contexte','bigrammes']],['Mesurer et élargir le contexte',['lissage','surprise','attention']]],
 descriptions:['Découper le texte, former des exemples et apprendre une distribution de suites.','Donner une probabilité aux transitions rares, évaluer une phrase et lire des positions par attention.'],
 lessons,art,
 labs:[{id:'prediction',title:'Un modèle qui compte les suites',description:'Entraîne un modèle sur tes phrases et retrouve la probabilité de chaque suggestion.',task:'Ajoute une phrase au corpus, réajuste la table puis compare les suites avec et sans lissage.',lessons:['jetons','contexte','bigrammes','lissage','surprise'],render:root=>modelBench(root,{editable:true,smooth:true})},
 {id:'attention',title:'Inspecter une tête d’attention',description:'Change la requête, observe les clés visibles et calcule le vecteur transmis.',task:lessons.attention.task,lessons:['contexte','attention'],render:attentionBench}],
 notebooks:[{id:'bigrammes',room:'language',title:'Compter, lisser et mesurer la surprise',lesson:'bigrammes',file:'language-bigrammes.ipynb'}]
};
