const section=(title,...paragraphs)=>'<h2>'+title+'</h2>'+paragraphs.map(text=>'<p>'+text+'</p>').join('');
const calculation=text=>'<div class="formula">'+text+'</div>';
export const deeperTheory={
 math:{
 fonction:section('Ce que représente une fonction avant de tracer sa courbe',
 'Choisis d’abord les objets autorisés en entrée. Ce choix définit le domaine. Pour un tarif de livraison, on peut prendre une distance positive ou nulle. La même expression 2x+1 peut être calculée pour x négatif, mais ces valeurs ne correspondent alors à aucun trajet du modèle.',
 'Dans f(x), x est une place réservée pour une entrée. f(3) demande de remplacer x par 3 dans toute l’expression. Pour f(x)=2x+1, on obtient 2×3+1=7. Si l’on cherche au contraire quelle entrée produit 7, on résout 2x+1=7. Évaluer une fonction et résoudre une équation sont deux opérations différentes.')
 +section('Comment la courbe organise les résultats',
 'Un point du graphe a pour coordonnées (entrée, sortie). Deux entrées différentes peuvent avoir la même image. Le carré envoie −2 et 2 sur 4. Une fonction peut donc perdre de l’information. Pour l’inverser, on doit parfois restreindre le domaine, par exemple garder seulement les entrées positives.',
 'Les paramètres définissent une famille de fonctions. Dans wx+b, x varie pour dessiner une courbe et w,b choisissent laquelle. Apprendre un modèle consiste à ajuster w et b à partir des mesures. Pendant la prédiction, ces paramètres sont fixés et l’entrée change.'),
 puissance:section('Ce que signifie chaque exposant',
 'x³ contient trois facteurs x. Cela permet de regrouper x²×x³ en x⁵. Pour x non nul, x²/x³ vaut 1/x, ce qui conduit à écrire x⁻¹. Un exposant négatif indique un inverse. Il ne rend pas à lui seul le résultat négatif.',
 'La convention x⁰=1 pour x non nul prolonge la règle xᵃ/xᵃ=x⁰. Les puissances fractionnaires se relient aux racines. Sur les entrées positives, x¹ᐟ²=√x. Ces écritures donnent des domaines différents à vérifier avant de calculer.')
 +section('Pourquoi le carré intervient dans une erreur',
 'Avec une erreur e, le carré e² retire le signe et accentue les écarts importants. Pour deux erreurs 1 et 3, la somme des carrés vaut 10. Pour deux erreurs 2 et 2, elle vaut 8, bien que la somme des écarts absolus soit 4 dans les deux cas. Réduire une perte quadratique favorise donc ici la répartition des erreurs.',
 'Ce choix est adapté quand les gros écarts coûtent particulièrement cher. Il rend aussi les valeurs extrêmes influentes. Choisir la perte revient à définir quelles erreurs le modèle doit essayer de corriger en priorité.'),
 racine:section('Construire l’opération inverse en fixant son domaine',
 'Une aire de 9 correspond à un carré de côté 3. L’équation z²=9 a pourtant deux solutions réelles, +3 et −3. Le symbole √9 désigne par convention la solution positive, 3. Pour résoudre une équation au carré, on doit donc examiner les deux signes quand le contexte les autorise.',
 'Sur les réels, la racine carrée est définie pour une entrée positive ou nulle. Pour x>0, écrire √x=x¹ᐟ² permet de retrouver sa dérivée ½x⁻¹ᐟ², soit 1/(2√x). Près de zéro, cette pente devient grande. Plus loin, la courbe s’aplatit.')
 +section('Interpréter une opération par ses effets',
 'Une variance de 4 degrés carrés se transforme en écart-type de 2 degrés après racine. On peut à nouveau comparer cette dispersion directement aux températures. C’est aussi le rôle de la racine dans la distance euclidienne.',
 'La racine ne se distribue pas sur une somme. Une distance avec deux écarts 3 et 4 vaut √(9+16)=5. Additionner les racines donnerait 7, qui mesure une autre géométrie. Identifier l’opération complète évite de changer le sens du calcul.'),
 exponentielle:section('Relier croissance additive et croissance multiplicative',
 'Une hausse fixe ajoute la même quantité à chaque pas. Une hausse proportionnelle multiplie par le même facteur. Un capital de 100 qui gagne 10 % par période suit 100×1,1ᵗ. Les différences de période en période augmentent, car le pourcentage s’applique à une base croissante.',
 'On peut écrire 1,1ᵗ=exp(t ln(1,1)). L’exponentielle relie donc un nombre de périodes et un taux de croissance logarithmique à un facteur multiplicatif. La relation exp(a+b)=exp(a)exp(b) explique cette accumulation.')
 +section('Pourquoi la pente et la valeur coïncident',
 'La base e est choisie pour que la pente en zéro vaille 1. La propriété multiplicative transporte cette sensibilité aux autres points. La dérivée devient exp(x) partout. Pour exp(kx), la composition ajoute le facteur k.',
 'En softmax, les scores peuvent être négatifs, mais les poids exp(score) restent positifs. Pour comparer des scores 0 et 1, le second poids est e fois le premier. Un décalage commun multiplie tous les poids par le même facteur et s’annule à la normalisation.'),
 logarithme:section('Lire le logarithme comme une question sur un facteur',
 'ln(7,389) vaut environ 2 parce que exp(2) vaut environ 7,389. Le logarithme ramène une croissance multiplicative sur une échelle additive. Il exige une entrée strictement positive. Sa valeur peut cependant être négative, comme ln(0,5).',
 'En écrivant a=exp(u) et b=exp(v), leur produit vaut exp(u+v). Appliquer ln donne ln(ab)=u+v=ln(a)+ln(b). Cette identité explique pourquoi le logarithme permet de transformer un produit de probabilités en somme.')
 +section('Passer d’une probabilité à une perte',
 'Pour un événement vrai auquel un modèle attribue la probabilité p, on peut utiliser −ln(p). À p=1, la perte vaut zéro. À p=0,5, elle vaut environ 0,693. À p=0,01, elle vaut environ 4,605. À proximité de zéro, une baisse supplémentaire de confiance dans la bonne réponse coûte beaucoup.',
 'Dériver −ln(p) donne −1/p. Cette pente explique l’accent mis sur les mauvaises prédictions confiantes. Dans UCB, ln(t) joue un autre rôle. Il augmente lentement le bonus avec le temps. Une même fonction peut répondre à plusieurs besoins, selon la quantité qu’on lui donne en entrée.'),
 secante:section('Nommer les changements avant de les diviser',
 'Le symbole Δ se lit « variation ». Pour deux entrées a et b, Δx=b−a. La sortie change de Δf=f(b)−f(a). Écrire les deux soustractions dans le même ordre conserve le sens du rapport. Si l’on inverse les deux ordres, le quotient reste identique.',
 'Pour une distance mesurée à deux instants, Δdistance/Δtemps donne la vitesse moyenne sur cet intervalle. Une valeur élevée indique que la position change beaucoup par unité de temps. La pente dépend des unités. Convertir les secondes en minutes multiplie la valeur numérique de la vitesse par soixante.')
 +section('Passer du calcul à la lecture visuelle',
 'Sur le graphe, Δx est le côté horizontal d’un triangle et Δf son côté vertical. Le quotient donne la pente de son hypoténuse. Si la sortie baisse pendant que l’entrée augmente, le côté vertical est signé négativement et la pente est négative.',
 'Ce quotient peut être mesuré entre deux points éloignés. Il ne renseigne alors que sur le changement moyen et peut masquer un détour de la courbe. Pour obtenir une information locale, il faut rapprocher les deux points. C’est le passage à la dérivée de la leçon suivante.'),
 produit:section('Définir les composantes et leurs unités',
 'Un vecteur regroupe des nombres dans un ordre défini. Dans une entrée de modèle (température, vitesse), permuter les composantes change le sens de chaque nombre. Les poids doivent suivre le même ordre. Le produit scalaire additionne les produits des composantes correspondantes.',
 'Pour w=(2,−1) et x=(3,4), le résultat vaut 2×3+(−1)×4=2. Il s’agit d’un seul nombre. La contribution négative du second capteur réduit la somme. Un poids nul ignore sa composante pour ce calcul.')
 +section('Comprendre l’interprétation géométrique',
 'Dans des coordonnées euclidiennes, w·x=‖w‖‖x‖cos(θ). Un angle droit donne zéro. Deux directions alignées donnent une contribution positive maximale pour leurs longueurs fixées. Cette lecture permet d’interpréter un neurone linéaire comme un détecteur d’alignement.',
 'Si les coordonnées utilisent des unités différentes, la lecture géométrique dépend du choix d’échelle. Une standardisation peut rendre ces échelles explicites. Elle ne prouve pas pour autant que chaque mesure doit avoir la même importance dans le problème.'),
 matrice:section('Lire les dimensions comme un contrat de calcul',
 'Une matrice à m lignes et n colonnes multiplie un vecteur de n entrées pour produire m sorties. Chaque ligne combine les mêmes n entrées avec ses propres coefficients. La forme m×n indique donc à la fois combien de mesures sont reçues et combien de nombres sont produits.',
 'Pour A=[[2,0],[1,1]] et x=(3,4), la première ligne donne 6 et la seconde donne 7. Le résultat est (6,7). Une addition de biais après cette étape permet de déplacer l’origine des sorties.')
 +section('Composer deux transformations',
 'Si A transforme x, puis B transforme Ax, la composition s’écrit B(Ax)=(BA)x. Le facteur le plus à droite agit en premier. Les dimensions doivent permettre chaque produit. Tourner puis étirer dans une direction peut donner un résultat différent d’étirer puis tourner.',
 'Une matrice conserve les combinaisons linéaires. A(u+v)=Au+Av et A(cu)=cAu. C’est pourquoi plusieurs couches purement linéaires se résument à une seule matrice. Une activation non linéaire change cette propriété et augmente les fonctions représentables.'),
 norme:section('Déduire une longueur à partir des composantes',
 'La formule euclidienne applique Pythagore. Pour un vecteur (3,4), son carré de longueur vaut 3²+4²=25. La racine donne 5. Des composantes négatives désignent un autre sens, mais ne rendent pas la longueur négative.',
 'Pour mesurer la distance entre deux points, on soustrait leurs composantes. Entre (1,2) et (4,6), le déplacement vaut (3,4) et la distance 5. On applique la norme au déplacement, pas séparément aux deux positions.')
 +section('Choisir une notion de proximité',
 'La distance euclidienne considère une diagonale comme un déplacement direct. Une distance L1 additionne les écarts absolus, comme un trajet contraint à des rues orthogonales. Les deux répondent à des géométries différentes.',
 'Un modèle de voisins apprend à partir de la proximité définie par ces choix. Ajouter une caractéristique très bruitée ou changer ses unités peut modifier le voisin retenu. La distance fait donc partie des hypothèses du modèle.'),
 esperance:section('Distinguer ce qui est connu et ce qui est observé',
 'Une variable aléatoire associe une valeur numérique aux issues d’une expérience. Pour décrire sa distribution, on précise les valeurs et leurs probabilités. Ces probabilités doivent être positives ou nulles et totaliser un. L’espérance est une propriété de cette distribution.',
 'La moyenne empirique se calcule sur des observations effectivement tirées. Elle varie d’une série à l’autre. Avec des tirages indépendants de même distribution et une espérance finie, elle se rapproche de l’espérance quand le nombre de tirages augmente.')
 +section('Reconstruire la somme pondérée',
 'Suppose qu’un jeu rapporte 2 dans 25 % des cas et zéro sinon. Sur beaucoup de parties, environ un quart des résultats contribuent 2 chacun. La contribution moyenne approche 0,25×2+0,75×0=0,5. Aucun tirage ne rapporte exactement 0,5. Le nombre décrit une moyenne sur les possibilités.',
 'Pour une transition de robot, les valeurs combinées peuvent inclure une récompense et une estimation du futur. Chaque issue est pondérée une fois par sa probabilité. Oublier un choc contre le mur supprimerait une partie de la masse de probabilité et fausserait le calcul.'),
 variance:section('Pourquoi la moyenne ne suffit pas',
 'Un capteur qui lit toujours 10 et un autre qui lit 0 ou 20 avec la même probabilité ont la même espérance. Leurs effets sur une décision sont pourtant différents. Il faut une quantité qui décrive à quelle distance du centre se trouvent les issues.',
 'Les écarts signés autour de l’espérance se compensent. On élève donc chaque écart au carré, puis on calcule son espérance. Pour les lectures 0 et 20, les écarts valent −10 et +10. La variance vaut 100.')
 +section('Retrouver une identité utile',
 'Développe (X−μ)²=X²−2μX+μ², puis prends l’espérance avec μ=E[X]. Les termes en μ donnent E[X²]−μ². On obtient Var(X)=E[X²]−E[X]². La variance dépend donc aussi du second moment.',
 'À partir de données, la moyenne des carrés des écarts à la moyenne empirique utilise le diviseur n. Pour estimer sans biais la variance d’une population à partir de tirages indépendants de même distribution, on utilise souvent n−1. La quantité affichée dans le laboratoire est la dispersion empirique avec diviseur n.'),
 'ecart-type':section('Interpréter la dispersion avec les unités initiales',
 'La variance de températures s’exprime en degrés carrés. Sa racine, l’écart-type, revient aux degrés. Une moyenne de 20 et un écart-type de 2 fournissent ainsi un centre et une échelle directement comparables aux lectures.',
 'Cela ne signifie pas que toutes les lectures se situent entre 18 et 22. Une plage couverte par un certain nombre d’écarts-types dépend de la distribution. Les pourcentages usuels autour d’une moyenne supposent notamment une distribution normale.')
 +section('Transformer chaque nouvelle observation de la même façon',
 'Pour standardiser, on calcule z=(x−μ)/σ. Si x=24, μ=20 et σ=2, on obtient z=2. Une lecture à 18 donne z=−1. Le signe indique le côté de la moyenne et la valeur absolue le nombre d’écarts-types.',
 'En apprentissage, les références sont estimées uniquement sur le lot d’entraînement. Les autres lots utilisent les mêmes μ et σ. Recalculer une transformation sur chaque lot donnerait des coordonnées incompatibles et ferait entrer des informations du futur dans les décisions.'),
 gradient:section('Évaluer une direction avant de la suivre',
 'Le gradient est évalué en un point des paramètres. Pour un petit déplacement d, la variation de perte est approximativement le produit scalaire ∇L·d. Cette relation permet de comparer des directions sans refaire une simulation complète à chaque essai.',
 'Si d=−η∇L avec η positif, le produit vaut −η‖∇L‖². Il est négatif lorsque le gradient est non nul. Cela justifie localement la direction opposée. Le raisonnement ne garantit pas la baisse pour un déplacement trop grand.')
 +section('Distinguer convergence et solution souhaitée',
 'Avec L(w,b)=½[(w−1)²+b²], la forme en bol permet de converger vers un minimum unique avec un pas adapté. Pour une perte générale de réseau, le relief peut comporter plusieurs vallées, des plateaux et des points selles.',
 'Un gradient petit peut indiquer un minimum, une saturation des activations ou une région plate. Pour interpréter un entraînement, il faut aussi suivre la perte et mesurer la qualité des prédictions sur des exemples nouveaux.'),
 pas:section('Séparer une pente d’un déplacement',
 'Le gradient exprime une sensibilité. Pour changer les poids, il faut encore choisir de combien avancer. Le taux η porte ce choix. Une même valeur de η n’a pas le même effet après un changement d’unité d’une entrée, car le gradient peut changer d’échelle.',
 'Sur une quadratique L(w)=cw²/2 avec c positif, le gradient vaut cw. La correction donne w suivant=(1−ηc)w. La distance au minimum diminue seulement si |1−ηc|<1, donc si 0<ηc<2.')
 +section('Pourquoi un taux qui fonctionne ici peut échouer ailleurs',
 'La constante c mesure la courbure. Une vallée étroite a une grande courbure et demande un pas plus petit pour éviter de franchir alternativement les deux côtés. Avec plusieurs paramètres, les courbures peuvent varier selon les directions.',
 'Les optimiseurs adaptatifs tentent d’ajuster les échelles des corrections à partir des gradients observés. Ils ne dispensent pas de vérifier les données, le taux de base et le comportement de la perte.'),
 perte:section('Définir ce que l’on cherche à améliorer',
 'Une prédiction produit un nombre. Une cible indique la réponse attendue. Une perte traduit leur désaccord dans une quantité que l’on peut minimiser. Le choix de cette quantité formalise ce que l’on accepte comme erreur.',
 'L’erreur signée e=ŷ−y garde le sens du décalage. Une moyenne de ces erreurs peut être nulle alors que chaque prédiction se trompe. La perte quadratique attribue le même coût aux deux signes et empêche cette compensation.')
 +section('Choisir entre plusieurs coûts possibles',
 'Pour des erreurs −1 et +3, la moyenne des carrés vaut 5. Pour deux erreurs de 2, elle vaut 4. Les deux situations ont la même erreur absolue moyenne, 2. La perte quadratique préfère donc ici des erreurs réparties de manière plus uniforme.',
 'Le facteur ½ garde le même minimum mais modifie l’échelle des gradients. Il facilite la dérivation puisque la pente par rapport à e devient e. Avec un taux d’apprentissage fixé, supprimer ce facteur double les corrections et peut changer la stabilité.'),
 combinaison:section('Développer une correction pour comprendre ses poids',
 'Partons d’une estimation u et d’une cible v. L’écart signé vaut v−u. Parcourir une fraction α de cet écart donne u+α(v−u). En distribuant α puis en regroupant les termes, on obtient (1−α)u+αv.',
 'Lorsque α est compris entre zéro et un, les coefficients sont positifs et leur somme vaut un. Le résultat reste donc sur le segment entre u et v. Un α plus grand que un peut dépasser la cible.')
 +section('Voir ce qui se passe après plusieurs observations',
 'Si la cible reste fixe, chaque mise à jour multiplie l’écart restant par 1−α. Avec α=0,3, il reste 70 % du décalage après un pas puis 49 % après deux. La correction ralentit en approchant de la cible.',
 'Une moyenne arithmétique utilise α=1/n à la nième observation pour donner le même poids final à tous les exemples. Garder α constant donne au contraire plus de poids aux observations récentes. Ce choix peut être utile quand le phénomène évolue.'),
 activation:section('Pourquoi une activation change les fonctions représentables',
 'Une succession de sommes pondérées et de biais peut se réécrire en une seule transformation affine. Empiler ces couches sans activation ne crée donc pas de courbure dans la relation entre entrée et sortie.',
 'tanh courbe la somme et borne son résultat. Près de zéro, elle ressemble à l’identité. Plus loin, elle se rapproche de −1 ou +1. Deux observations très différentes peuvent alors donner des activations presque identiques.')
 +section('Interpréter le facteur qui traverse le gradient',
 'La dérivée vaut 1−tanh²(z). À zéro elle vaut un, donc une petite variation passe presque entièrement. À z=3, tanh vaut environ 0,995 et la dérivée environ 0,0099.',
 'Ce facteur se multiplie aux autres sensibilités dans la rétropropagation. Plusieurs activations saturées peuvent atténuer fortement le gradient. Centrer les entrées et choisir une initialisation adaptée aide à commencer dans une région où les neurones sont sensibles.'),
 somme:section('Développer une récurrence sans perdre les indices',
 'Gₜ=rₜ₊₁+γGₜ₊₁ exprime une règle réutilisable après chaque pas. Remplace Gₜ₊₁ par rₜ₊₂+γGₜ₊₂. Distribuer le premier γ donne rₜ₊₁+γrₜ₊₂+γ²Gₜ₊₂.',
 'Le premier signal reçu après la décision porte le coefficient un. Chaque délai supplémentaire ajoute un facteur γ. L’exposant compte les délais, même si les indices des récompenses commencent à t+1.')
 +section('Comprendre ce que change le facteur d’actualisation',
 'Pour un épisode de trois récompenses 0,0,1, le retour au départ vaut γ². Avec γ=0,9 il vaut 0,81. Avec γ=0,5 il vaut 0,25. Cette réduction fait partie de l’objectif choisi.',
 'Si une récompense identique de 1 se répète indéfiniment, la somme 1+γ+γ²+… vaut 1/(1−γ) pour 0≤γ<1. À γ=1, elle diverge. Un épisode fini permet, lui, d’utiliser γ=1 sans somme infinie.'),
 bonus:section('Examiner ce que chaque opération impose au bonus',
 'Le bonus UCB combine une augmentation avec le temps et une réduction avec les visites de l’action. Pour une action jamais essayée, la formule comporte une division par zéro. L’algorithme la traite à part en lui donnant la priorité.',
 'Le logarithme fait croître lentement la quantité liée au temps. La racine et le dénominateur produisent une décroissance en 1/√N. Quadrupler les visites divise le bonus par deux à temps fixé.')
 +section('Relier le score à une hypothèse statistique',
 'La version UCB1 présentée suppose des gains stationnaires compris entre zéro et un et des tirages indépendants pour chaque action. Une borne de concentration fournit un terme proportionnel à √(ln(1/δ)/N). Un choix de confiance qui dépend du temps conduit à la forme utilisée.',
 'Le score moyenne+bonus sert à classer les actions. Il peut dépasser un. Une valeur de 1,4 ne prétend donc pas que la machine gagne avec une probabilité de 140 %. Si les probabilités changent en cours de jeu, les anciennes moyennes peuvent devenir trompeuses.'),
 bornes:section('Séparer une valeur extrême et le choix qui l’atteint',
 'max(0,2;0,8;0,1) renvoie la valeur 0,8. arg max renvoie l’indice ou l’action qui porte cette valeur. Si plusieurs actions sont ex æquo, une politique doit définir comment les départager.',
 'clip(x,a,b) conserve x à l’intérieur de [a,b]. En dessous, il renvoie a. Au-dessus, il renvoie b. Cette opération crée deux plateaux, donc une dérivée nulle hors de l’intervalle et un changement de pente aux limites.')
 +section('Lire le minimum de PPO avec le signe de l’avantage',
 'Pour un avantage positif, augmenter le ratio augmente le terme brut. Le minimum avec le terme borné crée le plateau du côté des grands ratios. Pour un avantage négatif, la multiplication inverse l’ordre des termes et le plateau se déplace du côté des petits ratios.',
 'Le clipping intervient dans l’objectif de l’exemple. Il ne contraint pas directement tous les ratios du réseau à rester dans l’intervalle. Les paramètres partagés peuvent encore déplacer une probabilité sous l’influence d’autres exemples.')
 }
};
deeperTheory.ml={
 ajuster:section('Qu’est-ce qui peut changer dans une règle ?',
 'Imagine un robinet qui coule à débit constant. Tu veux annoncer le volume du seau à partir du temps écoulé. La règle « volume = débit × durée » est déjà écrite. Il reste un nombre à découvrir, le débit. C’est le paramètre du modèle. La durée est une entrée que tu connaîtras aussi la prochaine fois. Le volume mesuré aujourd’hui est la cible qui va te servir à régler le débit.',
 'Après deux minutes, tu mesures quatre litres. Essaie un débit de trois litres par minute. La règle annonce six litres, soit deux litres de trop. Essaie maintenant deux litres par minute. Elle annonce quatre litres. Ajuster le modèle signifie choisir son paramètre à partir de ces comparaisons.')
 +section('Comment départager deux réglages ?',
 'Appelons x la durée, w le débit et y le volume mesuré. Le petit chapeau sur ŷ désigne le volume prédit. L’écart ŷ − y garde le sens de l’erreur. Pour donner un coût aux erreurs des deux signes, on peut prendre leur carré. Une erreur de −2 et une erreur de +2 coûtent alors autant. Le facteur ½ utilisé ici simplifiera plus tard le calcul des dérivées et conserve le même meilleur réglage.',
 'Pour six litres annoncés et quatre mesurés, la perte vaut ½ × (6 − 4)² = 2. Son unité est le litre carré. Pour parler à la personne qui tient le seau, on peut revenir à la mesure directement interprétable : deux litres de trop. En manipulant le débit, tu peux déjà chercher le minimum sans savoir dériver.')
 +'<details class="lesson-check"><summary>Si tu connais les dérivées, comment automatiser le réglage ?</summary><p>Écris e = wx − y. La pente de ½e² selon e vaut e, et la pente de e selon w vaut x. Leur produit donne la pente de la perte selon w. Soustraire une petite fraction de cette pente rapproche w d’un meilleur réglage. <a href="#math/derivee?depuis=ml%2Fajuster">Décomposer cette dérivée partielle</a>.</p></details>',
 generaliser:section('Comprendre pourquoi ajuster davantage peut détériorer les prévisions',
 'Chaque mesure combine une structure du phénomène et des fluctuations. Le modèle ne reçoit pas une étiquette indiquant quelle part est stable. Une fonction très souple peut suivre les deux.',
 'Un polynôme de degré d possède d+1 coefficients. Avec dix abscisses distinctes, un degré neuf peut interpoler exactement les dix réponses. Cette propriété algébrique ne dit rien sur la valeur correcte entre les points. Les oscillations peuvent s’amplifier aux bords.')
 +section('Utiliser la validation comme un choix scientifique',
 'La validation simule la question « cette relation se reproduit-elle sur d’autres observations ? ». Une erreur qui baisse sur l’entraînement et monte sur la validation indique que l’amélioration ne se transfère pas à ce lot.',
 'La comparaison de plusieurs degrés utilise déjà la validation pour prendre une décision. L’erreur du degré retenu sur ce même lot peut être optimiste. On réserve un test final indépendant pour estimer la performance après ce choix. Une variation du découpage peut aussi modifier le meilleur degré.'),
 partager:section('Se replacer au moment de la prévision',
 'Un dépôt veut prévoir combien de colis arriveront demain. Prenons une règle très simple : annoncer chaque jour la moyenne des jours déjà observés. S’il en est arrivé 4, 4, 5 et 5, cette règle annonce 18 ÷ 4 = 4,5 colis. C’est une moyenne attendue, même si le nombre qui arrivera sera entier. Ces quatre jours forment le lot d’entraînement : leurs réponses ont servi à régler la prévision.',
 'Plaçons-nous au soir du quatrième jour. La moyenne peut déjà être calculée. Les quantités des deux jours suivants sont encore inconnues. On garde la prévision de 4,5 et on attend. Il arrive ensuite 8 puis 10 colis. On peut enfin poser une autre question : de combien se trompait la règle sur ces jours nouveaux ?')
 +section('Donner un sens au chiffre obtenu',
 'Les écarts sont 3,5 et 5,5 colis. Pour connaître la taille habituelle des erreurs sur ces deux jours, on additionne leurs tailles puis on divise par deux. Cela donne 4,5 colis d’erreur absolue moyenne. Sur les quatre jours déjà utilisés, la même règle se trompait seulement de 0,5 colis en moyenne. Les deux calculs sont justes. Chacun décrit les jours sur lesquels on l’a fait.',
 'Dans le graphique, décaler la coupure revient à changer de soir. Une mesure qui passe à gauche devient disponible pour apprendre. Elle ne peut plus servir de surprise à droite. Avec seulement un ou deux jours réservés, un jour exceptionnel peut beaucoup déplacer la moyenne.')
 +section('Pourquoi parle-t-on parfois de trois lots ?',
 'Suppose que tu hésites maintenant entre deux règles : reprendre la moyenne de tous les jours connus ou celle des deux derniers. Tu ajustes chacune sur l’entraînement. Tu compares leurs prévisions sur d’autres jours pour choisir laquelle garder. Ces jours de comparaison forment la validation. Comme leurs réponses ont guidé ton choix, tu réserves une dernière période, le test, pour évaluer la règle retenue une fois tes choix terminés.',
 'La manipulation ci-dessous isole le cas le plus simple, avec une seule règle et deux groupes de jours. Pour un autre usage, la frontière se construit autrement. Si ton modèle doit reconnaître une panne sur une machine qu’il n’a jamais vue, garde toutes les mesures de cette machine ensemble. La leçon suivante te fera essayer ce découpage.'),
 fuite:section('Reconnaître une information indisponible au moment de la décision',
 'Une fuite peut venir d’une colonne qui révèle la réponse, comme une date de réparation utilisée pour prédire une panne avant qu’elle arrive. Elle peut aussi venir de la préparation des données. Imputer une valeur manquante ou choisir les caractéristiques avec toutes les réponses fait entrer le test dans la construction.',
 'L’unité d’indépendance compte aussi. Deux photos du même objet ou deux lectures successives du même capteur partagent des informations. Une évaluation qui retrouve le même objet peut mesurer une reconnaissance d’identité alors que l’application demande de traiter des objets nouveaux.')
 +section('Construire les transformations dans le bon ordre',
 'D’abord sépare les observations selon la question d’évaluation. Ajuste ensuite les transformations avec le lot d’entraînement. Applique leurs paramètres conservés à la validation et au test.',
 'Le laboratoire utilise une mémorisation volontairement simple pour rendre la fuite visible. Une forte performance avec des identifiants revus ne prouve pas une bonne généralisation aux identifiants inconnus. Le problème est dans la question mesurée, même si les calculs du score sont exacts.'),
 standardiser:section('Pourquoi les unités changent un calcul de proximité',
 'Imagine deux moteurs séparés d’un degré et de dix milliampères. Sans transformation, le carré de l’écart de courant contribue 100 à la distance, contre 1 pour la température. Convertir les milliampères en ampères réduit cette contribution à 0,0001 sans changer les moteurs.',
 'Le modèle de proximité dépend donc de conventions numériques. Centrer et diviser par un écart-type de référence décrit chaque coordonnée en unités de dispersion du lot d’entraînement.')
 +section('Ce que la standardisation apporte et ce qu’il faut encore choisir',
 'Une coordonnée standardisée de 2 indique un écart de deux écarts-types au-dessus du centre. Cela ne la rend pas également informative pour la cible. Une mesure bruitée peut toujours perturber les voisins.',
 'Les modèles fondés sur des distances et certains optimiseurs sont sensibles aux échelles. Une frontière d’arbre de décision réagit différemment à ce changement. On choisit les transformations selon le modèle, puis on les fige avec les paramètres appris.'),
 reference:section('Déduire la meilleure constante de l’objectif',
 'Suppose que l’on cherche une constante c qui minimise la moyenne des demi-erreurs quadratiques. La dérivée selon c est la moyenne des c−yᵢ. La mettre à zéro donne c=moyenne des yᵢ. Le choix de la moyenne découle donc de la perte.',
 'Pour la somme des écarts absolus, déplacer c vers la droite fait baisser les écarts des observations à droite et monter ceux des observations à gauche. Le minimum est atteint à une médiane, où au moins la moitié des observations se trouvent de chaque côté.')
 +section('Comparer un modèle à un effort minimal',
 'Une référence révèle si les entrées apportent une information exploitable. Un réseau coûteux qui prédit moins bien qu’une constante n’a pas encore démontré son utilité pour cette évaluation.',
 'La constante doit elle aussi être calculée sur l’entraînement. Utiliser la moyenne des cibles du test lui donnerait des informations que le modèle n’aura pas au moment de prédire.'),
 regulariser:section('Ajouter une préférence au problème d’ajustement',
 'Minimiser seulement l’erreur d’entraînement permet parfois des paramètres très sensibles aux données. Une pénalité λw² préfère des poids plus petits lorsqu’ils donnent des erreurs proches. λ règle la force de cette préférence et fait partie des choix de modèle.',
 'Si la perte des données est quadratique, la pénalité ajoute une courbure. Sa dérivée vaut 2λw. Un poids positif reçoit une correction vers zéro et un poids négatif une correction dans l’autre sens.')
 +section('Comprendre le compromis',
 'Augmenter λ peut dégrader l’ajustement sur les observations tout en améliorant les prévisions nouvelles. À l’inverse, une pénalité trop forte peut empêcher le modèle de suivre une relation réelle. Il faut mesurer le compromis par validation.',
 'La pénalité dépend de l’échelle des caractéristiques. Si une entrée est multipliée par mille, le même effet prédictif demande un poids mille fois plus petit. La taille des poids ne s’interprète donc qu’avec les conventions de préparation des données.'),
 seuil:section('Séparer l’estimation d’un score et le choix d’une action',
 'Un classifieur produit un score. Une règle de décision compare ce score à un seuil. On peut modifier le seuil sans réentraîner le classifieur, ce qui change les actions et leur coût tout en conservant les mêmes classements.',
 'Baisser le seuil augmente ou conserve le nombre d’alertes. Les vrais positifs ne peuvent pas diminuer sur le même lot, mais les faux positifs peuvent augmenter. Cette monotonie explique le compromis visible dans le laboratoire.')
 +section('Relier la décision aux conséquences des erreurs',
 'Si p est une probabilité correctement calibrée, le coût attendu d’une alerte est C_FP(1−p) et celui de l’absence d’alerte est C_FN p, en supposant les décisions correctes gratuites. L’alerte est préférable pour p≥C_FP/(C_FP+C_FN).',
 'Un score quelconque ne permet pas cette interprétation probabiliste. On peut alors choisir le seuil à partir des coûts observés sur une validation représentative. Le coût et le seuil doivent ensuite être évalués sur de nouveaux cas.'),
 precision:section('Reconstruire les dénominateurs',
 'VP désigne une alerte sur un cas réellement positif. FP désigne une alerte sur un cas négatif. FN désigne un positif manqué. La précision divise VP par toutes les alertes, VP+FP. Le rappel divise VP par tous les vrais cas positifs, VP+FN.',
 'Avec 3 alertes correctes, 1 fausse alerte et 3 cas manqués, la précision vaut 3/4 et le rappel 3/6. Les deux utilisent les mêmes réussites mais répondent à deux questions différentes.')
 +section('Comprendre l’effet de la fréquence des cas',
 'Une population contenant très peu de positifs peut donner beaucoup de fausses alertes malgré une faible fraction d’erreurs sur les négatifs. La précision dépend donc de la proportion de cas positifs dans la population évaluée.',
 'L’exactitude globale peut masquer un modèle qui répond toujours négatif. Avec 99 cas négatifs sur 100, cette règle obtient 99 % de réponses justes et un rappel nul. Il faut examiner les comptes et les conséquences de chaque erreur.'),
 validation:section('Faire varier le rôle des données sans mélanger les calculs',
 'Dans une validation croisée à trois plis, chaque observation sert une fois à mesurer l’erreur et deux fois à entraîner un modèle. Chaque pli produit son propre modèle, ajusté sans les réponses du pli tenu à part.',
 'Toute préparation apprise doit être réajustée dans le lot d’entraînement de chaque pli. Standardiser une seule fois sur toutes les données avant la validation créerait une dépendance envers les observations réservées.')
 +section('Passer du choix au modèle final',
 'Après avoir comparé les configurations sur la moyenne des erreurs, on peut réajuster la configuration choisie sur toutes les données utilisées pour cette comparaison. Un test final tenu à part mesure alors le résultat.',
 'Les erreurs des plis peuvent varier. Cette dispersion renseigne sur la sensibilité du choix à l’échantillon, sans constituer automatiquement un intervalle de confiance formel. Pour des séries temporelles ou des groupes d’appareils, les plis doivent respecter ces dépendances.')
};
deeperTheory.neural={
 neurone:section('Un neurone apprend une sensibilité aux entrées',
 'Dans z=w₁x₁+w₂x₂+b, chaque poids indique de combien z change quand son entrée augmente d’une unité, les autres restant fixes. Un poids négatif inverse le sens. Le biais règle le signal quand les entrées sont nulles.',
 'Deux neurones avec des poids différents peuvent extraire des propriétés différentes des mêmes mesures. Leurs activations servent ensuite de nouvelles coordonnées pour la couche suivante.')
 +section('Une représentation peut perdre de l’information',
 'tanh borne z entre −1 et 1. Des sommes très grandes deviennent presque indistinguables. Ce regroupement peut aider si leurs différences sont inutiles pour la cible, ou nuire si l’information perdue était nécessaire.',
 'Le réseau ajuste ses représentations à partir de la perte finale. Il ne reçoit pas une définition verbale de ce que chaque neurone doit détecter. Pour interpréter un neurone, il faut examiner ses réponses et les contextes où elles changent.'),
 'couche-affine':section('Suivre les dimensions et compter les réglages',
 'Avec n entrées et m sorties, W contient m lignes de n poids. Le biais contient m nombres. Le nombre de paramètres vaut mn+m. Pour quatre mesures envoyées vers huit neurones, on compte 32 poids et 8 biais.',
 'Pour chaque sortie, on multiplie les n entrées par les n poids de sa ligne, on additionne puis on ajoute son biais. Toutes les lignes voient le même vecteur d’entrée. Chaque colonne de W décrit l’effet d’une entrée sur les différentes sorties.')
 +section('Relier la couche à la rétropropagation',
 'Si un gradient gᵢ arrive sur la sortie zᵢ, le poids Wᵢⱼ reçoit gᵢxⱼ. Le biais reçoit gᵢ. L’entrée xⱼ reçoit la somme sur i des Wᵢⱼgᵢ, car elle influence plusieurs sorties.',
 'Cette somme de chemins explique la multiplication par la transposée de W dans une implémentation matricielle. La règle des dérivées reste la somme des contributions de chaque dépendance.'),
 softmax:section('La normalisation couple toutes les classes',
 'Chaque probabilité dépend de son logit au numérateur et de tous les logits au dénominateur. Augmenter le score de la classe A augmente son poids relatif et réduit les probabilités des autres classes, même si leurs scores restent fixes.',
 'La somme des probabilités vaut un par construction. Softmax convient ainsi à des classes mutuellement exclusives. Pour plusieurs étiquettes indépendantes, une normalisation unique peut être inadaptée.')
 +section('Associer softmax à sa perte',
 'Pour une classe vraie k, l’entropie croisée vaut −ln(pₖ). En écrivant pₖ=exp(zₖ)/Σexp(zⱼ), la perte devient −zₖ+ln(Σexp(zⱼ)). Dériver selon zᵢ donne pᵢ−1 si i=k, et pᵢ sinon.',
 'Le terme −zₖ pousse le score de la bonne classe vers le haut. La normalisation fait intervenir les autres. Pour éviter des exponentielles trop grandes, on soustrait le maximum des logits avant le calcul. Ce décalage conserve les probabilités.'),
 retropropagation:section('Séparer le passage avant du calcul des sensibilités',
 'Le passage avant conserve x,z,h,q. On calcule ensuite la perte et sa dérivée selon la sortie. Remonter le chemin consiste à multiplier par la dérivée de chaque opération évaluée sur ces valeurs conservées.',
 'Pour une demi-erreur quadratique, le gradient initial est q−y. Le poids de sortie v reçoit (q−y)h. Le poids d’entrée w reçoit (q−y)v(1−h²)x. Les deux sont calculés avant toute mise à jour.')
 +section('Faire confiance au calcul après l’avoir contrôlé',
 'Une différence finie autour d’un poids donne une estimation indépendante de sa dérivée. Si le signe ou l’amplitude diffère fortement du résultat analytique, il faut vérifier l’opération et les valeurs intermédiaires.',
 'Un gradient correct ne garantit pas la baisse avec n’importe quel taux. Il décrit la variation locale. Si le pas est trop grand, la nouvelle perte peut monter. Il faut donc distinguer un défaut de calcul et un défaut de réglage de l’optimisation.'),
 initialisation:section('Identifier la symétrie qui empêche la spécialisation',
 'Deux neurones d’une même couche qui ont les mêmes poids, le même biais et les mêmes connexions sortantes reçoivent des gradients identiques sur chaque exemple. Ils évoluent ensemble et restent deux copies du même calcul.',
 'Une initialisation aléatoire brise cette symétrie. Les biais peuvent parfois commencer à zéro si les poids diffèrent déjà. Le besoin porte sur l’ensemble des conditions qui rendraient les neurones interchangeables.')
 +section('Choisir aussi une échelle',
 'Des poids trop grands peuvent envoyer tanh dans la saturation et réduire le gradient. Des poids trop petits peuvent atténuer les signaux en traversant plusieurs couches. Les initialisations usuelles adaptent leur dispersion au nombre de connexions et à l’activation.',
 'Le petit laboratoire de deux poids illustre seulement une mise à jour partagée. Pour un réseau complet, il faut examiner aussi les activations, les gradients et la diversité des réponses des neurones.'),
 'mini-lots':section('Dériver une perte moyenne',
 'Pour un lot de B exemples, la perte moyenne est la somme des pertes divisée par B. Comme la dérivée est linéaire, le gradient du lot est la moyenne des gradients des exemples, tous évalués au même état des paramètres.',
 'Mettre à jour après chaque exemple donne une autre trajectoire. Les gradients suivants sont alors évalués sur des poids déjà modifiés. On ne peut pas assimiler automatiquement cette séquence à une seule mise à jour moyenne.')
 +section('Choisir un compromis de calcul et de variabilité',
 'Un petit lot coûte moins par mise à jour et donne un gradient plus variable. Un grand lot moyenne davantage les différences entre observations, mais demande plus de calcul et de mémoire.',
 'Une époque correspond à un passage sur les exemples, alors qu’une mise à jour correspond à une correction des paramètres. Avec 100 exemples et des lots de 10, une époque contient dix mises à jour. Ces unités servent à interpréter une courbe d’entraînement.'),
 separer:section('Pourquoi transformer les coordonnées peut rendre la décision plus simple',
 'Une sortie linéaire trace une droite dans l’espace qu’elle reçoit. Deux demi-lunes imbriquées se prêtent mal à une séparation directe. Les neurones cachés construisent deux coordonnées h₁,h₂ dont la géométrie peut faciliter cette séparation.',
 'Les points du graphique caché restent associés aux mêmes exemples. Leurs coordonnées bougent parce que les poids changent. La frontière de sortie se déplace aussi. L’entraînement optimise ces deux effets ensemble.')
 +section('Relier la perte à la probabilité',
 'La sortie sigmoïde transforme le logit z en p=1/(1+exp(−z)). Pour une cible binaire y, l’entropie croisée vaut −y ln(p)−(1−y)ln(1−p). Une dérivation par la chaîne simplifie le gradient selon z en p−y.',
 'À p=0,9 pour une cible 1, ce gradient vaut −0,1. À p=0,1, il vaut −0,9. La mauvaise prédiction reçoit un signal plus fort. Le taux de bonnes classes affiché ne mesure cependant que les exemples de cette expérience. Une mesure sur de nouveaux points reste nécessaire pour juger la généralisation.')
};
export const prerequisites={
 math:{tangente:['secante'],usuelles:['tangente'],linearite:['usuelles'],produitDerive:['linearite'],quotient:['produitDerive'],composition:['linearite'],derivee:['composition'],calculPartiel:['derivee'],gradient:['calculPartiel','produit'],chaine:['composition','activation'],pas:['gradient'],bilanDerive:['quotient','composition','calculPartiel'],racine:['puissance'],logarithme:['exponentielle'],matrice:['produit'],norme:['racine','produit'],variance:['esperance'],'ecart-type':['variance','racine'],activation:['exponentielle','tangente'],bonus:['logarithme','racine','esperance']},
 ml:{ajuster:['perte'],generaliser:['perte'],standardiser:['ecart-type','norme'],reference:['perte','linearite'],regulariser:['gradient'],seuil:['bornes','esperance'],precision:['esperance'],validation:['esperance']},
 neural:{neurone:['produit','activation'],'couche-affine':['matrice'],softmax:['exponentielle','logarithme'],retropropagation:['calculPartiel','chaine'],initialisation:['activation','gradient'],'mini-lots':['combinaison','linearite'],separer:['activation','logarithme','chaine']}
};
