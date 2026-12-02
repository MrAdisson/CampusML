// Each case tests a lesson in a different setting. Option feedback addresses a specific inference.
const cases={
 math:{
  path:'math/derivee',title:'Régler une machine à café',question:'Une machine prédit un volume avec V = wt + b. Sa perte est L = ½(V − y)². Pour t = 3 secondes et une cible y = 8 mL, on règle w à 2 mL/s et b à 1 mL. Quelle est la pente de L quand on fait varier seulement w ?',
  hint:'Écris deux lignes : la pente du demi-carré par rapport à l’écart, puis celle du volume par rapport au débit w. Que devient le biais pendant ce calcul ?',
  options:[
   ['−1','Tu as trouvé l’écart entre les 7 mL prédits et les 8 mL mesurés. Pour obtenir la pente selon le débit, il reste à regarder comment trois secondes d’écoulement amplifient une modification de w.'],
   ['−3','La prédiction vaut 2 × 3 + 1 = 7 mL. La pente du demi-carré par rapport à l’écart vaut −1. La pente de cet écart selon w vaut 3 puisque t et b restent fixes. Leur produit donne −3 : augmenter légèrement le débit réduit la perte.'],
   ['+3','Ton résultat tient compte des trois secondes. Vérifie le sens de la soustraction dans la perte. La machine sert trop peu de café : augmenter légèrement le débit devrait faire baisser la perte.']
  ],correct:1
 },
 ml:{
  path:'ml/partager',title:'Choisir une règle pour une boulangerie',question:'Le dimanche soir, tu hésites entre deux règles pour prévoir les ventes de pain. Tu disposes de douze semaines consécutives. Tu veux choisir une règle et estimer l’erreur qu’elle ferait ensuite. Quel essai reproduit ces deux décisions ?',
  hint:'Indique le rôle des réponses de chaque semaine. Dès qu’une réponse t’aide à choisir entre deux règles, elle fait partie de ce choix.',
  options:[
   ['Ajuster les deux règles sur douze semaines et retenir leur plus petite erreur sur ces mêmes semaines.','Les douze semaines ont déjà influencé les réglages. Le score t’apprend dans quelle mesure la règle explique ces ventes. Il manque encore une période dont les ventes étaient inconnues au moment de prévoir.'],
   ['Ajuster sur les semaines 1 à 8, choisir avec les semaines 9 à 12 et publier le score qui a servi au choix.','Tu as respecté le calendrier. Les semaines 9 à 12 ont toutefois départagé les règles : leur score a servi à la validation. Quelles ventes pourraient encore surprendre la règle retenue ?'],
   ['Ajuster sur les semaines 1 à 8, choisir sur les semaines 9 et 10, puis évaluer sur les semaines 11 et 12.','À la fin de la semaine 10, le choix est fait. Tu peux figer la règle, prévoir et attendre les ventes des semaines 11 et 12 pour calculer son erreur. Deux semaines donnent une première estimation encore sensible à une fête ou à la météo.']
  ],correct:2
 },
 neural:{
  path:'neural/architecture',title:'Suivre un poids sur deux photos',question:'Un neurone caché reçoit deux mesures de luminosité. Sur la première photo, la deuxième mesure vaut exactement zéro. Tu doubles le poids de cette deuxième entrée, en gardant la photo, le biais et tous les autres paramètres fixes. Que devient la prédiction sur cette photo ?',
  hint:'Sur la connexion modifiée, calcule « poids × mesure » avant et après. Suis ensuite cette contribution dans la somme du neurone.',
  options:[
   ['Elle reste identique pour cette photo.','La contribution de la deuxième entrée vaut w × 0 = 0 avant et après ton réglage. Le neurone garde sa somme, son activation et tout ce qu’il transmet. Sur une deuxième photo où cette mesure est positive, la même modification peut changer la prédiction.'],
   ['L’activation du neurone double.','Un poids agit sur sa propre contribution à la somme. Ici cette contribution contient une multiplication par zéro. Et même si la somme doublait, il faudrait encore lui appliquer la fonction d’activation.'],
   ['Les deux neurones de sortie doublent leurs poids à leur tour.','La propagation avant transmet des valeurs calculées. Les poids de sortie sont des paramètres indépendants. Seul le poids que tu viens de modifier a changé.']
  ],correct:0
 },
 rl:{
  path:'lecon/loop/0',title:'Choisir entre une petite prime et une récompense différée',question:'Un agent a deux trajets certains de deux tours. Le trajet court donne 3 points puis 0. Le détour donne 0 puis 8. Il n’y a ensuite plus de récompense. Quel trajet a le plus grand retour avec γ = 0,25, puis avec γ = 0,75 ?',
  hint:'Écris un retour par trajet. Le premier gain compte tout de suite. Multiplie uniquement le deuxième gain par gamma, puisqu’il arrive un tour plus tard.',
  options:[
   ['Le détour dans les deux cas.','Huit points est la plus grande récompense brute. Pour comparer les retours, ramène ces huit points un tour en arrière. Avec gamma égal à un quart, combien valent-ils depuis le départ ?'],
   ['Le trajet court, puis le détour.','Le trajet court vaut toujours 3 + γ × 0 = 3. Le détour vaut d’abord 0 + 0,25 × 8 = 2, puis 0 + 0,75 × 8 = 6. Modifier l’importance du futur suffit ici à inverser la préférence.'],
   ['Les deux trajets sont équivalents quand γ augmente.','Augmenter gamma renforce le poids de la seconde récompense. L’égalité demanderait précisément 8γ = 3. Vérifie si 0,75 correspond à ce point de bascule.']
  ],correct:1
 },
 vision:{
  path:'vision/format',title:'Préparer une photo pour inspecter une rondelle',question:'Une photo rectangulaire contient une rondelle près du bord. Le modèle attend une image carrée. Il doit examiner toute la pièce et vérifier que son trou est circulaire. Quelle préparation conserve ces deux indices géométriques, à l’arrondi des pixels près ?',
  hint:'Suis séparément le devenir du bord de la photo et celui d’un cercle dessiné sur la pièce. Les axes horizontal et vertical doivent-ils changer d’échelle ensemble ?',
  options:[
   ['Étendre la photo aux dimensions exactes du carré avec un facteur par axe.','La pièce entière reste dans le cadre. Mais deux facteurs différents transforment un cercle en ellipse. Ce choix risque de fabriquer le défaut que le modèle doit détecter.'],
   ['Recadrer le plus grand carré possible au centre de la photo.','Un recadrage respecte la forme de ce qu’il conserve. La rondelle est près du bord : une zone supprimée pourrait contenir une partie de la pièce.'],
   ['Réduire les deux axes avec le même facteur puis compléter les bandes libres.','La photo tient entière dans le carré et garde son rapport largeur/hauteur. Le remplissage occupe les bandes restantes. La réduction peut encore effacer un détail très fin, ce qui compte si l’on doit mesurer de petits défauts.']
  ],correct:2
 },
 language:{
  path:'language/lissage',title:'Attribuer une probabilité à une suite jamais lue',question:'Un petit modèle ne peut proposer que quatre commandes. Après « avance », il a observé cinq suites, dont zéro fois « tourne ». Avec un pseudo-compte α = 1 par commande, quelle probabilité donnera-t-il à « tourne » après « avance » ?',
  hint:'Dessine les quatre cases de la ligne « avance ». Ajoute un jeton dans chacune, puis recompte le total de la ligne.',
  options:[
   ['1/9','La case « tourne » passe de 0 à 1. La ligne passe de 5 à 5 + 4 = 9 car chacune de ses quatre cases reçoit un pseudo-compte. Sa nouvelle part vaut donc 1/9.'],
   ['1/6','Ce dénominateur ajoute un seul pseudo-compte au total. Or chacune des quatre issues en a reçu un. Avec un total trop petit, les probabilités des quatre cases dépasseraient ensemble 1.'],
   ['1/4','Cette part conviendrait à une ligne uniforme. Les cinq transitions réellement observées comptent encore après le lissage et sont toutes dans les trois autres cases.']
  ],correct:0
 },
 timeseries:{
  path:'timeseries/retards',title:'Prévoir avec un compteur qui publie en retard',question:'Au soir de J20, tu annonces le nombre de visiteurs de J23. Le compteur publie chaque total deux soirs après le jour mesuré : celui de J18 vient juste d’arriver. Quel est le plus petit retard k utilisable si on le compte depuis la cible J23 ?',
  hint:'Il y a deux dates pour une mesure : le jour où les visiteurs sont venus et le soir où leur total est disponible. Place J23 et le dernier jour mesuré disponible sur la même ligne du temps.',
  options:[
   ['3 jours','Reculer de trois jours depuis J23 mène à J20. Le total de J20 arrivera en J22 : tu ne peux pas t’en servir au soir de J20.'],
   ['2 jours','Deux jours est le délai de publication. Le retard k est compté depuis la cible. Reculer seulement de deux jours depuis J23 demanderait même une mesure du futur.'],
   ['5 jours','La mesure la plus récente déjà publiée est celle de J18. Depuis la cible J23, il faut reculer de 23 − 18 = 5 jours. On retrouve les trois jours d’horizon plus les deux jours de publication.']
  ],correct:2
 },
 data:{
  path:'data/manquantes',title:'Préparer la lecture d’un capteur de pluie',question:'À l’entraînement, les mesures présentes d’un pluviomètre sont 0, 2 et 10 mm. Ton modèle reçoit une mesure numérique et un indicateur qui vaut 1 quand on a remplacé une absence. Demain, le capteur ne transmet rien. Quel couple faut-il envoyer avec l’imputation par la médiane apprise ?',
  hint:'Le zéro du premier jour est une mesure connue. Trie les trois valeurs observées, prends celle du milieu et garde la trace du remplacement.',
  options:[
   ['(0, 0)','Ce couple signifie que le capteur a vraiment mesuré zéro millimètre. Une absence de transmission ne renseigne pas sur la présence ou l’absence de pluie.'],
   ['(2, 1)','La médiane apprise sur 0, 2 et 10 vaut 2 mm. L’indicateur 1 conserve l’information que ce nombre a été imputé. Une mesure réelle de 2 mm donnerait (2, 0).'],
   ['(4, 1)','Tu as bien signalé l’absence. Le nombre 4 vient de la moyenne (0 + 2 + 10) / 3. Ici le transformateur a appris la médiane, la valeur au milieu de la liste ordonnée.']
  ],correct:1
 }
};

export function practiceLink(room){
 const activity=cases[room];
 return `<p class="practice-entry">Tu veux essayer avec ce que tu sais déjà ? <a class="concept-link" href="#${activity.path}?exercice=1">${activity.title}</a></p>`;
}

export function attachPractice(article,path){
 const room=path.startsWith('lecon/')?'rl':path.split('/')[0];
 const activity=cases[room];
 if(activity?.path!==path)return;
 const html=`<section class="practice-case" aria-labelledby="case-title">
 <h2 id="case-title" tabindex="-1">${activity.title}</h2>
 <form><fieldset><legend>${activity.question}</legend>
 ${activity.options.map(([label],i)=>`<label class="case-choice"><input required type="radio" name="reasoning" value="${i}"><span>${label}</span></label>`).join('')}
 </fieldset><details class="case-hint"><summary>Un indice</summary><p>${activity.hint}</p></details>
 <button type="submit" class="soft">Vérifier mon raisonnement</button>
 <p class="case-feedback" role="status" aria-live="polite" aria-atomic="true"></p></form></section>`;
 article.querySelector('.lesson-footer').insertAdjacentHTML('beforebegin',html);
 const form=article.querySelector('.practice-case form');
 const feedback=form.querySelector('.case-feedback');
 form.onchange=()=>{feedback.textContent='';delete feedback.dataset.result;};
 form.onsubmit=event=>{
  event.preventDefault();
  const selected=Number(new FormData(form).get('reasoning'));
  const correct=selected===activity.correct;
  feedback.dataset.result=correct?'correct':'retry';
  feedback.textContent=(correct?'Oui. ':'À revoir. ')+activity.options[selected][1];
 };
}
