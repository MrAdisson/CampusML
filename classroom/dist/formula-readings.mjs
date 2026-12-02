// Worked readings are fixed examples, independent of the sliders in the lesson.
const loss={
 spoken:'« Y chapeau » est la quantité prédite. On lui soustrait la quantité mesurée pour obtenir l’erreur signée. La perte vaut la moitié du carré de cette erreur.',
 example:'Un robinet est réglé à 1,5 litre par minute. Après deux minutes, le seau contient quatre litres.',
 steps:[
  ['ŷ = wx','Multiplie le débit supposé par le temps. La prédiction vaut 1,5 × 2 = 3 litres.'],
  ['e = ŷ − y','Pars de la prédiction et retire la mesure. L’erreur vaut 3 − 4 = −1 litre. Le signe indique dans quel sens corriger.'],
  ['L = ½e²','Élève d’abord −1 au carré, puis divise par deux. La perte vaut 0,5 litre carré. Elle mesure le coût de l’erreur selon la règle choisie.']
 ]
};

const readings={
 'ml/ajuster':loss,
 'lecon/gradient/0':loss,
 'math/derivee':{
  spoken:'« Dérivée partielle de L par rapport à w ». On cherche de combien la perte varie localement par unité de poids supplémentaire, en gardant le biais b fixe. On peut ensuite poser la même question pour b en gardant w fixe.',
  example:'La perte vaut la moitié du carré de (2w + b − 4). Place-toi à w = 1 et b = 0.',
  steps:[
   ['2w + b − 4','La prédiction vaut 2 et la cible 4. L’écart qui entre dans le carré vaut donc −2.'],
   ['∂L/∂w','La pente du demi-carré vaut l’écart lui-même, ici −2. Modifier w change cet écart deux fois plus vite. En multipliant ces deux sensibilités, on trouve (−2) × 2 = −4.'],
   ['∂L/∂b','Modifier b change l’écart à raison d’une unité pour une unité. La pente vaut donc (−2) × 1 = −2. Pour un tout petit pas de +0,01 sur b seul, la perte baisse d’environ 0,02.']
  ]
 },
 'math/esperance':{
  spoken:'« Espérance de R ». Sigma signifie que l’on additionne. Pour chaque issue i, on multiplie sa probabilité par son résultat, puis on additionne ces contributions.',
  example:'Une borne donne quatre points avec une chance sur quatre et zéro point le reste du temps.',
  steps:[
   ['p₁r₁','Le gain de quatre points apporte 0,25 × 4 = 1 point à la moyenne pondérée.'],
   ['p₂r₂','Le gain nul apporte 0,75 × 0 = 0 point. Les probabilités des deux issues couvrent ensemble tous les cas.'],
   ['Σᵢ pᵢrᵢ','Additionne 1 et 0. Tu peux attendre un point en moyenne par essai, bien qu’aucun essai isolé ne rapporte exactement un point.']
  ]
 },
 'ml/generaliser':{
  spoken:'« Moyenne des carrés des erreurs ». L’indice i repère une observation et n désigne le nombre d’observations évaluées. Lis la parenthèse avant de lire la somme.',
  example:'Sur deux mesures réservées, le modèle prévoit 3 puis 8 unités. Les valeurs mesurées sont 4 et 6.',
  steps:[
   ['f(xᵢ) − yᵢ','Compare chaque prédiction à sa propre cible. Les écarts valent 3 − 4 = −1 et 8 − 6 = 2.'],
   ['Σᵢ (f(xᵢ) − yᵢ)²','Mets chaque écart au carré séparément. Le sigma réunit ensuite leurs contributions : 1 + 4 = 5.'],
   ['1/n','Divise par les deux observations. L’erreur quadratique moyenne vaut 2,5 unités carrées. La même opération sur le lot d’entraînement répondrait à une autre question.']
  ]
 },
 'neural/architecture':{
  spoken:'« W un-deux » relie la deuxième entrée au premier neurone caché. Le premier indice indique qui reçoit, le second d’où vient le signal. Z est la somme avant activation et h est le signal transmis.',
  example:'Le premier neurone reçoit les entrées (0,5 ; 0 ; 1), avec les poids (1 ; −0,5 ; 0,5) et un biais nul.',
  steps:[
   ['w₁₂x₂','Multiplie le poids du deuxième lien par la deuxième mesure. La contribution est nulle puisque la mesure vaut zéro, même si le poids vaut −0,5.'],
   ['z₁','Réunis les trois contributions puis le biais. Cela donne 1 × 0,5 + (−0,5) × 0 + 0,5 × 1 + 0 = 1.'],
   ['h₁ = tanh(z₁)','Applique la tangente hyperbolique à la somme. La valeur transmise à la couche suivante vaut environ 0,762.']
  ]
 },
 'vision/filtre':{
  spoken:'« R à la ligne y et à la colonne x ». Pour cette position de sortie, les indices i et j parcourent les lignes et les colonnes du noyau. Le double indice sous sigma demande d’additionner les neuf produits.',
  example:'Dans une fenêtre de trois lignes identiques (0, 0, 1), applique le noyau dont chaque ligne vaut (−1/3, 0, 1/3).',
  steps:[
   ['I[y+i, x+j]','x et y placent le coin supérieur gauche de la fenêtre. Avance de j colonnes et descends de i lignes pour lire le pixel en face du coefficient.'],
   ['K[i, j] × I[y+i, x+j]','Sur une ligne, multiplie les trois paires : (−1/3) × 0, 0 × 0 et (1/3) × 1. Leur somme vaut 1/3.'],
   ['Σᵢⱼ','Répète sur les trois lignes. La réponse vaut 1/3 + 1/3 + 1/3 = 1. Ce signe positif indique une intensité plus forte à droite.']
  ]
 },
 'language/lissage':{
  spoken:'« Probabilité de v sachant u, avec un lissage alpha ». La barre verticale se lit « sachant ». On se place après le jeton u et on calcule la part attribuée à la suite v.',
  example:'Dans le corpus de la leçon, « chat » a trois suites observées, dont deux « dort ». Le vocabulaire comprend huit issues. Choisis alpha égal à un.',
  steps:[
   ['C(u,v) + α','Pour la case « chat puis dort », ajoute un pseudo-compte aux deux passages observés. Cela fait 3.'],
   ['C(u) + αV','Il faut ajouter un pseudo-compte à chacune des huit issues. Le total de la ligne passe de 3 à 3 + 8 = 11.'],
   ['pα(v | u)','La part de « dort » devient 3/11. Une suite absente reçoit aussi une part, 1/11. Cette masse a été prise sur les suites déjà observées.']
  ]
 },
 'timeseries/retards':{
  spoken:'« Y d’indice o plus h moins k ». Commence par dater la cible : o est le jour où tu émets la prévision et h le nombre de jours à prévoir. Compte ensuite k jours à rebours depuis la cible pour dater la mesure proposée comme entrée.',
  example:'Tu es au soir du jour 28. Tu dois prévoir le jour 31 et les mesures sont disponibles à la fin de chaque journée.',
  steps:[
   ['o + h','La cible se trouve au jour 28 + 3 = 31.'],
   ['o + h − k','Avec un retard k de 1, la mesure demandée vient du jour 30. Au soir du jour 28, elle est encore dans le futur.'],
   ['o + h − k ≤ o','Le signe se lit « inférieur ou égal ». Avec un retard de 3, le jour demandé est le jour 28. Sa mesure vient d’arriver et peut donc servir.']
  ]
 },
 'lecon/loop/0':{
  spoken:'« Retour au temps t ». On reçoit une première récompense après l’action. On y ajoute le retour restant en le multipliant par gamma, le facteur qui règle le poids donné au futur.',
  example:'Un épisode se termine après deux récompenses, d’abord 1 puis 4 points. Prends gamma égal à 0,5.',
  steps:[
   ['Gₜ₊₁','Au tour suivant, il ne restera que les quatre derniers points à recevoir. Le retour depuis ce tour vaut 4.'],
   ['γ Gₜ₊₁','Vu depuis aujourd’hui, ce retour est éloigné d’un tour. Sa contribution vaut 0,5 × 4 = 2 points.'],
   ['rₜ₊₁ + γ Gₜ₊₁','Ajoute le point reçu juste après la première action. Le retour depuis le départ vaut 1 + 2 = 3 points actualisés.']
  ]
 },
 'lecon/policy/1':{
  spoken:'« Rho » compare la probabilité actuelle de l’action à celle qu’elle avait pendant la collecte. « Clip » ramène ce rapport dans un intervalle. Le minimum sélectionne la plus petite des deux contributions à maximiser.',
  example:'Dans un même état, la probabilité de l’action passe de 0,20 à 0,30. Son avantage estimé vaut +2 et epsilon vaut 0,20.',
  steps:[
   ['ρ','Divise 0,30 par 0,20. Le rapport vaut 1,5 : l’action est devenue une fois et demie aussi probable.'],
   ['clip(ρ, 1−ε, 1+ε)','Les bornes valent 0,8 et 1,2. Pour la branche bornée du calcul, 1,5 devient 1,2.'],
   ['min(ρA, clip(ρ, …)A)','Compare 1,5 × 2 = 3 à 1,2 × 2 = 2,4. L’objectif retient 2,4. Avec un avantage négatif, refais les produits avant de choisir le minimum : leur ordre peut changer.']
  ]
 }
};

export function attachFormulaReading(article,path){
 const reading=readings[path];
 if(!reading)return;
 const formula=article.querySelector('.formula');
 const content=`<div class="formula-reading"><p><strong>En mots.</strong> ${reading.spoken}</p><p><strong>Un calcul à la main.</strong> ${reading.example}</p><ol>${reading.steps.map(([term,text])=>`<li><b>${term}</b><span>${text}</span></li>`).join('')}</ol></div>`;
 const aside=formula.closest('.math-aside');
 if(aside){
  aside.querySelector('.math-note').insertAdjacentHTML('afterbegin',content);
 }else{
  formula.insertAdjacentHTML('afterend','<details class="formula-help"><summary>Lire cette formule pas à pas</summary>'+content+'</details>');
 }
}
