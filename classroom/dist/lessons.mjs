import {fieldCourses,bindFieldWidget} from './field-lessons.mjs';

export const courses = [
  {
    id: 'gradient', tag: 'Machine learning', title: 'Les fondations du ML',
    summary: 'De la première prédiction à la descente de gradient.', time: 14,
    lessons: [
      {
        title: 'Mesurer une erreur', widget: 'loss',
        theory: "En apprentissage supervisé, on dispose d’exemples dont on connaît la réponse. On veut apprendre une règle qui prédit cette réponse à partir d’une entrée. Pour savoir si un réglage améliore la règle, il faut mesurer la qualité de ses prédictions. C’est le rôle de la fonction de perte.",
        notation: "Dans ce premier modèle, x est l’entrée et w le poids à apprendre. Leur produit donne la prédiction ŷ (« y chapeau »). On la compare à la cible connue y. L’erreur signée e indique de quel côté on se trompe. On choisit ici la perte quadratique L, qui attribue un coût croissant à la taille de l’erreur. Le carré et le facteur ½ sont des choix que l’on peut examiner sur un exemple.",
        intro: 'Tu veux programmer un arrosage automatique. Pour savoir combien d’eau versera le robinet, tu le laisses couler 2 minutes dans un seau gradué. Tu lis 4 litres. Comment apprendre le débit à partir de cette mesure ?',
        question: 'Que connaît-on avant de prédire ?',
        setup: 'Ici, x devient la durée, y le volume mesuré et w le débit à apprendre. Si le seau est vide au départ et que le débit reste constant, chaque minute ajoute w litres. Multiplier des litres par minute par des minutes donne bien un volume en litres.',
        formula: 'ŷ = w × x     ·     e = ŷ − y     ·     L = ½ e²',
        exampleTitle: 'Un litre de trop ou un litre de moins',
        steps: [
          'Suppose un débit de 1,5 L/min. En 2 minutes, tu prédis 3 L. Comme le seau en contient 4, ton erreur signée vaut 3 − 4 = −1 L. Le signe indique que tu as sous-estimé le volume.',
          'Essaie maintenant 2,5 L/min. Tu prédis 5 L et l’erreur vaut +1 L. Si deux arrosages présentaient ces écarts opposés, leur erreur moyenne serait nulle, alors que chacun s’écarte de sa cible d’un litre.',
          'On choisit de mettre chaque écart au carré avant de les moyenner. Les deux écarts coûtent alors autant, et manquer la cible de 2 L coûte quatre fois plus que la manquer de 1 L. Avec le facteur ½, une erreur de ±1 L donne une perte de 0,5 L². Ce facteur conserve le même minimum et simplifie le calcul de la pente dans la prochaine leçon.'
        ],
        task: 'Pars de 1,5 L/min. Avant de glisser vers 2,5, prédis quels nombres vont changer de signe. Sur la courbe, chaque position horizontale est un débit possible et la hauteur est sa perte pour le même seau.',
        check: 'Un réglage donne une perte nulle sur ce seau. Que peux-tu prédire pour un arrosage de 3 minutes ?',
        answer: 'Le modèle a trouvé 2 L/min et prédit 6 L. C’est une prédiction à vérifier avec un nouveau seau. Une pression différente pourrait changer le débit. Avec plusieurs mesures, on ajuste w pour minimiser la moyenne des pertes, puis on vérifie la précision sur des mesures gardées à part.',
        after: 'Tu viens de faire de l’apprentissage supervisé. Le seau fournit une cible mesurée. Plus loin, la raquette apprendra aussi à réduire une erreur, avec une cible construite à partir des récompenses du jeu.'
      },
      {
        title: 'Descendre le gradient', widget: 'descent',
        theory: "La descente de gradient ajuste les paramètres pour réduire une perte. On regarde si la perte monte ou descend lorsqu’un poids augmente très légèrement. La dérivée donne le sens et l’intensité de cette variation. On déplace le poids dans le sens opposé à la pente.",
        notation: "Pour une prédiction wx et une demi-perte quadratique, la pente par rapport à w est le produit de l’erreur e et de l’entrée x. Le symbole ∂L/∂w se lit « dérivée de la perte par rapport au poids ». Le taux d’apprentissage η règle la taille du pas. On peut le choisir avant l’entraînement.",
        intro: 'Reprends le même seau de 4 L rempli en 2 minutes. Tu pourrais résoudre 2w = 4 directement. Mais comment écrire une règle qui ajuste aussi les milliers de poids d’un modèle pour lequel on ne peut plus isoler la solution ?',
        question: 'Quel effet aurait un petit changement de débit ?',
        setup: 'Imagine que tu augmentes w de 0,01 L/min. Après 2 minutes, ta prédiction monte de 0,02 L. La sensibilité de ŷ à w vaut donc x = 2. Il reste à découvrir comment ce changement de prédiction affecte la perte.',
        formula: 'e = wx − y     ·     ∂L/∂w = e × x     ·     w suivant = w − η × ∂L/∂w',
        exampleTitle: 'Du signe de l’erreur au premier pas',
        steps: [
          'Si l’erreur passe de e à e + d, la perte augmente de ½(e + d)² − ½e² = e × d + ½d². Pour un tout petit d, le terme en d² devient négligeable devant d. La pente de la perte par rapport à la prédiction vaut donc e. Voilà pourquoi le ½ était commode.',
          'Pour obtenir la pente par rapport au poids, on multiplie les deux sensibilités. La prédiction change de x par unité de poids, et la perte change localement de e par unité de prédiction. Leur produit e × x est la règle de la chaîne. Le symbole ∂ signifie qu’on fait varier un paramètre en gardant les autres fixes.',
          'Au départ, w = 0. Tu prédis 0 L, donc e = −4 L et la pente vaut −4 × 2 = −8. Le taux d’apprentissage η (« êta ») règle la taille de la correction. Avec η = 0,1, le nouveau débit vaut 0 − 0,1 × (−8) = 0,8 L/min. Soustraire une pente négative fait bien augmenter le débit. La perte passe de 8 à 2,88.'
        ],
        task: 'À η = 0,1, clique une fois sur « Faire un pas » et retrouve 0,8 sur l’axe des poids. Fais un deuxième pas. Puis repars de zéro avec η = 0,5 et observe ce que devient la perte après deux pas.',
        check: 'Pourquoi un taux de 0,5 fait-il osciller le modèle ?',
        answer: 'Le premier pas emmène w de 0 à 4, en sautant par-dessus le meilleur débit, 2. La pente vaut alors +8. Le deuxième pas ramène w à 0. Aux deux extrémités, la perte vaut 8. Avec η = 0,25, le premier pas arrive exactement à 2 dans cet exemple.',
        after: 'Avec plusieurs poids, chacun a sa propre pente partielle. Le vecteur de toutes ces pentes s’appelle le gradient. La rétropropagation calculera ces composantes en réutilisant la même règle de la chaîne.'
      }
    ]
  },
  {
    id: 'network', lab: 'paddle', tag: 'Deep learning', title: 'Les réseaux de neurones',
    summary: 'Relier les neurones et comprendre ce que leurs poids apprennent.', time: 16,
    lessons: [
      {
        title: 'Du poids au neurone', widget: 'neuron',
        theory: "Un neurone artificiel transforme plusieurs entrées en un signal. Il commence par additionner leurs contributions, chacune pondérée selon son influence. Une fonction d’activation transforme ensuite cette somme. En reliant ces neurones, on peut apprendre des relations non linéaires.",
        notation: "Les x sont les entrées, les w leurs poids et b un décalage appelé biais. z est la somme avant activation. h est le signal transmis à la couche suivante. Ici, tanh est une courbe croissante qui comprime z entre −1 et 1.",
        intro: 'Au ping-pong, une balle est à ta droite mais se déplace vers ta gauche. Sa position et sa vitesse donnent deux indices différents pour placer ta raquette. Comment un neurone peut-il les combiner ?',
        question: 'Comment donner plus d’importance à un indice ?',
        setup: 'On représente l’écart horizontal par x₁ et la vitesse horizontale par x₂. Les valeurs sont ramenées à une échelle comparable. Les poids w₁ et w₂ multiplient chaque indice avant la somme. Le biais b permet de régler la réponse de base quand les deux entrées valent zéro.',
        formula: 'z = w₁x₁ + w₂x₂ + b     ·     h = tanh(z)',
        exampleTitle: 'Deux indices qui se compensent',
        steps: [
          'La balle est à droite (x₁ = 0,6) et revient vers la gauche (x₂ = −0,2). Avec w₁ = w₂ = 1 et b = 0, la somme z vaut 0,6 − 0,2 = 0,4.',
          'La fonction tanh transforme cette somme en une activation h comprise entre −1 et 1. Ici, tanh(0,4) ≈ 0,38. Un neurone de la couche suivante pourra utiliser ce signal avec d’autres pour estimer la valeur d’un déplacement.',
          'La courbure de tanh compte. Si toutes les couches faisaient uniquement des sommes pondérées avec biais, on pourrait développer les parenthèses et les réduire à une seule transformation affine. Une activation non linéaire permet de construire des réponses dont la sensibilité varie avec la situation.'
        ],
        task: 'Mets le poids de la position à zéro. Quel indice reste dans la somme ? Puis monte w₁ de 1 à 2 et observe si doubler le poids double aussi l’activation.',
        check: 'Que ferait un biais b = 0,2 avec w₁ = 0 ?',
        answer: 'La vitesse contribue −0,2 et le biais ajoute +0,2. Leur somme vaut zéro et tanh(0) = 0. Le biais décale donc le point où le neurone change de signe.',
        after: 'Dans Paddle RL, huit neurones cachés reçoivent quatre observations. Chacune des trois sorties combine ces huit activations pour estimer la valeur d’une action.'
      },
      {
        title: 'Propager le gradient', widget: 'backprop',
        theory: "La rétropropagation calcule comment chaque paramètre d’un réseau influence sa perte. Elle part de la sortie et remonte les opérations qui ont produit la prédiction. Sur un chemin, on multiplie les sensibilités locales. Si plusieurs chemins passent par un même paramètre, on additionne leurs contributions.",
        notation: "Pour le chemin ci-dessous, x₁ est une entrée, w₁ son poids et h l’activation tanh du neurone caché. Le poids v relie h à la sortie q. Avec une demi-perte quadratique, q − cible est la sensibilité de la perte à la sortie. Le produit donne la pente pour w₁. Un optimiseur peut ensuite utiliser cette pente pour ajuster le poids.",
        intro: 'La raquette manque une balle. Une valeur prédite en sortie était trop optimiste. De combien un poids situé dans la première couche est-il responsable de cette prédiction ?',
        question: 'Par quel chemin un poids agit-il sur la perte ?',
        setup: 'Isole un seul chemin du réseau. Le poids w₁ multiplie une entrée x₁ et contribue à la somme z. Le neurone produit h = tanh(z). Un poids de sortie v donne q = vh, la valeur prédite. On compare q à une cible tenue fixe pendant cette correction, avec L = ½(q − cible)².',
        formula: '∂L/∂w₁ = (q − cible) × v × (1 − h²) × x₁',
        exampleTitle: 'Remonter du score jusqu’au poids',
        steps: [
          'Avec z = 0,5, l’activation vaut environ 0,462. Prends v = 2 et une cible de 1. La sortie q vaut environ 0,924. Le premier facteur, q − cible ≈ −0,076, indique le sens dans lequel la perte varie quand q augmente.',
          'Remonte ensuite le chemin. Changer h modifie q avec une pente v = 2. Changer z modifie h avec une pente 1 − h² ≈ 0,786, la dérivée de tanh. Changer w₁ modifie z avec une pente égale à l’entrée, ici x₁ = 0,6.',
          'Le produit vaut environ −0,072. Augmenter légèrement w₁ devrait donc réduire la perte. L’entraînement multiplie ce gradient par le taux η et le soustrait au poids, comme pour le robinet.'
        ],
        task: 'Compare z = 0,5 et z = 3. Regarde quelle fraction d’une petite variation de z arrive jusqu’à h. À 3, tanh est presque horizontale.',
        check: 'Si x₁ vaut zéro sur cet exemple, que reçoit le poids qui lui est associé ?',
        answer: 'Son gradient vaut zéro. Changer ce poids multiplie encore une entrée nulle et laisse la prédiction identique. Un autre exemple peut activer cette connexion.',
        after: 'Le moteur de Paddle RL utilise le poids de sortie v qui a servi à la prédiction pour calculer le gradient caché, avant de mettre v à jour.'
      }
    ]
  },
  {
    id: 'loop', lab: 'paddle', tag: 'Reinforcement learning', title: 'La boucle du RL',
    summary: 'États, actions et récompenses au fil d’un échange.', time: 18,
    lessons: [
      {
        title: 'Donner une valeur au futur', widget: 'return',
        theory: "En apprentissage par renforcement, une récompense mesure l’effet immédiat d’une action. Le retour mesure ce que rapporte toute la suite de l’épisode depuis un instant donné. Cette distinction permet d’évaluer une décision dont le bénéfice arrive plusieurs actions plus tard.",
        notation: "t désigne l’instant de décision. rₜ₊₁ est la première récompense reçue et Gₜ₊₁ le retour restant après ce pas. Le facteur γ, entre 0 et 1, multiplie la valeur du futur à chaque délai. Développer cette relation fait apparaître les puissances successives de γ.",
        intro: 'Sur un court de tennis, tu commences à te déplacer avant que la balle arrive. Si seul le contact final rapporte un point, comment attribuer de la valeur aux premiers pas ?',
        question: 'Combien vaut aujourd’hui une récompense reçue plus tard ?',
        setup: 't désigne l’instant où tu choisis une action. Le premier signal reçu après cette action est rₜ₊₁. Le retour Gₜ additionne les récompenses jusqu’à la fin de l’échange. On choisit γ, entre 0 et 1, comme fraction de la valeur future prise en compte à chaque pas.',
        formula: 'Gₜ = rₜ₊₁ + γ Gₜ₊₁ = rₜ₊₁ + γrₜ₊₂ + γ²rₜ₊₃ + …',
        exampleTitle: 'Un point au troisième pas',
        steps: [
          'Prends trois récompenses successives de 0, 0 et +1. Juste avant le contact, le retour vaut 1. Un pas plus tôt, il vaut 0 + 0,9 × 1 = 0,9 pour γ = 0,9.',
          'Encore un pas plus tôt, tu appliques la même règle. Tu obtiens 0 + 0,9 × 0,9 = 0,81. Le carré de γ vient des deux délais traversés. La toute première récompense a toujours le coefficient 1.'
        ],
        task: 'Essaie γ = 0,5. Avant de lire les trois valeurs, remonte mentalement du dernier pas au premier. Compare ensuite avec γ = 1.',
        check: 'Entre +0,6 tout de suite et +1 garanti au troisième pas, que favorise γ = 0,5 ?',
        answer: 'Si toutes les autres récompenses valent zéro, le premier choix rapporte 0,6 et le second 0,25 depuis le départ. Avec γ = 0,9, le second vaut 0,81 et le classement s’inverse.',
        after: 'Un échange te donne un retour observé. Pour choisir avant de connaître la suite, l’agent estime Q(s,a), la moyenne des retours possibles après l’action a dans l’état s, en poursuivant selon une politique donnée.'
      },
      {
        title: 'Apprendre une valeur d’action', widget: 'bellman',
        theory: "Une valeur d’action Q(s,a) estime ce qu’une action a peut rapporter depuis un état s, en tenant compte de la suite. Le Q-learning vise la meilleure suite possible. Il apprend à partir d’une transition observée en construisant une cible avec la récompense et la meilleure valeur estimée dans le nouvel état.",
        notation: "s′ est l’état atteint, r la récompense reçue et γ le facteur d’actualisation. max parcourt les actions disponibles a′ dans s′. δ est l’écart entre la cible y et l’estimation actuelle. Quand l’épisode se termine, la cible se réduit à r.",
        intro: 'La raquette se décale à droite. Tu connais la récompense de ce déplacement et la nouvelle position de la balle. Comment t’en servir pour corriger l’estimation de « droite » avant la fin de l’échange ?',
        question: 'Par quoi remplacer le futur encore inconnu ?',
        setup: 'Comme dans la leçon précédente, le retour se décompose en récompense immédiate et futur actualisé. Le Q-learning remplace ce futur par la meilleure valeur estimée dans le nouvel état s′. Le symbole max parcourt les actions suivantes possibles a′. Cette cible y évolue à mesure que le réseau apprend.',
        formula: 'y = r + γ maxₐ′ Q(s′, a′)     ·     δ = y − Q(s, a)',
        exampleTitle: 'Une action estimée à 0,4',
        steps: [
          'Imaginons que le réseau donne 0,2, 0,8 et 0,1 aux trois actions suivantes. Le meilleur score vaut 0,8. Pour r = 0 et γ = 0,9, la cible de l’action qui vient d’être jouée vaut donc 0 + 0,9 × 0,8 = 0,72.',
          'Sa valeur prédite était 0,4. L’écart δ (« delta ») vaut cible moins prédiction, soit +0,32. Le réseau devrait relever cette estimation. Pour réutiliser la descente de gradient, il minimise ½δ² en gardant la cible fixe pendant ce pas.',
          'Si ce déplacement termine l’échange, il ne reste aucune action à choisir. On utilise uniquement r comme cible. Une interception à +1 donnerait alors δ = 1 − 0,4 = +0,6.'
        ],
        task: 'La courbe représente une transition qui continue. Ajuste r pour annuler δ. Puis augmente r de 0,1 et prédis de combien la cible va monter.',
        check: 'Pourquoi une récompense immédiate négative peut-elle encore faire monter Q ?',
        answer: 'Avec r = −0,1, le futur estimé ajoute 0,72. La cible vaut 0,62, au-dessus des 0,4 prédits. Le signe de la correction dépend de l’écart à la prédiction précédente. Il s’annule ici pour r = −0,32.',
        after: 'Paddle RL essaie parfois une action tirée au hasard pour explorer. La cible utilise cependant la meilleure action estimée pour la suite. Cette différence entre la façon de collecter les exemples et la règle visée par la mise à jour fait du Q-learning une méthode off-policy.',
        link: ['Playing Atari with Deep Reinforcement Learning','https://arxiv.org/abs/1312.5602']
      }
    ]
  },
  ...fieldCourses,
  {
    id: 'policy', tag: 'Policy gradient', title: 'De la politique à PPO',
    summary: 'Comprendre l’avantage, le ratio de probabilités et le clipping.', time: 20,
    lessons: [
      {
        title: 'Estimer un avantage', widget: 'gae',
        theory: "L’avantage d’une action est son gain attendu par rapport au comportement habituel de la politique dans le même état. Il peut être positif ou négatif. GAE construit une estimation de cet avantage en combinant des erreurs de prédiction observées à plusieurs instants d’une trajectoire.",
        notation: "V(s) est la prédiction du critique pour le retour depuis s. δₜ mesure la surprise après un pas. Âₜ combine la surprise présente et celles qui suivent. γ actualise les récompenses, tandis que λ, entre 0 et 1, règle le poids relatif des surprises lointaines.",
        intro: 'Réussir un échange facile et sauver une balle presque perdue rapportent tous deux un point. Laquelle de ces actions mérite particulièrement d’être encouragée ? Il faut comparer le résultat à ce qu’on attendait depuis la position de départ.',
        question: 'Comment construire cette référence ?',
        setup: 'L’acteur choisit une action selon une politique π(a|s), la probabilité de a dans l’état s. Le critique estime V(s), le retour moyen sous cette politique. L’avantage A(s,a) = Q(s,a) − V(s) mesure le gain attendu d’une action par rapport à cette référence. Une trajectoire permet d’en construire une estimation, notée Â.',
        formula: 'δₜ = rₜ₊₁ + γV(sₜ₊₁) − V(sₜ)     ·     Âₜ = δₜ + γλδₜ₊₁ + (γλ)²δₜ₊₂ + …',
        exampleTitle: 'Un bon placement suivi d’une mauvaise surprise',
        steps: [
          'Le critique prédit 0,34 avant le mouvement, puis 0,6 après. Si r = 0 et γ = 0,9, la première surprise vaut 0 + 0,9 × 0,6 − 0,34 = +0,2. Le placement semble prometteur.',
          'Suppose que l’échange se termine ensuite sur une récompense nulle. Le critique attendait 0,6 et il ne reste aucun futur. La deuxième surprise vaut −0,6. GAE réinjecte une fraction γλ de cette information dans l’estimation du premier avantage.',
          'γ définit la valeur du futur dans l’objectif. λ (« lambda ») règle jusqu’où les surprises observées corrigent l’estimation. À λ = 0 on se fie à la première surprise. À λ = 1, sur cet épisode complet, on retrouve le retour observé moins la valeur de départ. Utiliser plus de trajectoire peut réduire le biais du critique et augmenter la variabilité entre échanges.'
        ],
        task: 'Pars de λ = 0 et augmente-le lentement. À partir de quand la seconde surprise renverse-t-elle le jugement porté sur le premier mouvement ?',
        check: 'Quel avantage l’acteur reçoit-il pour λ = 0,5 ?',
        answer: 'Â = 0,2 + 0,9 × 0,5 × (−0,6) = −0,07. Le signe bascule quand λ dépasse environ 0,37. Sur cette trajectoire, l’estimation négative incite l’acteur à diminuer la probabilité de l’action jouée.',
        after: 'Dans PPO, l’acteur s’appuie sur ces avantages estimés. Le critique apprend en parallèle à mieux prévoir les retours. La leçon suivante garde un avantage fixe pour examiner comment l’acteur change.',
        link: ['Generalized Advantage Estimation','https://arxiv.org/abs/1506.02438']
      },
      {
        title: 'Lire le clipping de PPO', widget: 'clip',
        theory: "Une politique associe aux actions des probabilités qui dépendent de l’état. PPO-Clip apprend à les modifier à partir d’un lot d’actions déjà jouées. Son objectif récompense les changements favorables, avec un plateau qui limite le bénéfice supplémentaire que peut apporter un exemple.",
        notation: "π donne la probabilité de l’action jouée. ρ compare cette probabilité avant et après modification de la politique. A est son avantage estimé et ε la largeur de la marge autour de 1. clip ramène le ratio dans cette marge. La politique maximise la moyenne des contributions J sur le lot.",
        intro: 'Pendant la collecte, l’agent a choisi de se déplacer à droite avec une probabilité de 0,40. Tu veux renforcer ce geste après un bon échange. Jusqu’où ce même exemple doit-il pousser la nouvelle politique ?',
        question: 'Comment mesurer le changement depuis la collecte ?',
        setup: 'On divise la probabilité actuelle de l’action jouée par sa probabilité enregistrée dans le même état. Ce ratio ρ (« rhô ») vaut 1 avant tout changement. Pondérer l’avantage A par ρ donne davantage de poids aux actions désormais plus probables. PPO-Clip utilise une version plafonnée de ce bénéfice pour réutiliser un lot de trajectoires pendant plusieurs pas.',
        formula: 'ρ = π actuelle(a|s) / π collecte(a|s)     ·     J = min(ρA, clip(ρ, 1−ε, 1+ε) A)',
        exampleTitle: 'Passer de 40 % à 60 %',
        steps: [
          'La probabilité passe de 0,40 à 0,60. Le ratio vaut 1,5, soit une hausse relative de 50 %. Avec ε = 0,2, la fonction clip ramène ce ratio dans l’intervalle [0,8 ; 1,2], ici à 1,2.',
          'Si A = +1, le terme brut vaut 1,5 et le terme clippé vaut 1,2. On maximise le plus petit des deux, ici 1,2. Augmenter encore la probabilité ne rapporte plus rien à cet exemple.',
          'Si A = −1, les deux termes valent −1,5 et −1,2. Le minimum est −1,5. Augmenter la probabilité d’un geste jugé mauvais continue donc à dégrader l’objectif. Le plateau apparaît dans l’autre sens, lorsque ρ descend sous 0,8.'
        ],
        task: 'Règle ρ sur 1,5 avec A = +1, puis inverse le signe de A. Observe la hauteur de la courbe au même ratio. Cherche ensuite le plateau pour A négatif.',
        check: 'Avec ε = 0,2, la politique peut-elle quand même produire un ratio de 1,5 ?',
        answer: 'Oui. Le clipping agit sur la contribution de cet exemple à l’objectif. Les paramètres sont partagés entre les actions et les états. Des gradients venus d’autres exemples peuvent encore modifier cette probabilité.',
        after: 'Pour lire les métriques de ton projet PPO, examine ensemble la distribution des ratios et le signe des avantages. L’objectif effectivement optimisé par l’acteur est une moyenne sur les exemples du lot.',
        link: ['PPO-Clip · OpenAI Spinning Up','https://spinningup.openai.com/en/latest/algorithms/ppo.html']
      }
    ]
  }
];
const fmt=x=>Number(x).toLocaleString('fr-FR',{maximumFractionDigits:3});
export function bindWidget(kind, root){
 const settings={
  loss:['Débit supposé w (L/min)',0,4,.05,1.5],descent:['Taux η',.025,.6,.025,.1],neuron:['Poids w₁',-4,4,.05,1],backprop:['Somme z',-4,4,.05,.5],
  return:['Facteur γ',0,1,.01,.9],bellman:['Récompense r',-1,1,.01,0],gae:['Facteur λ',0,1,.01,.5],clip:['Ratio ρ',.2,1.8,.01,1]
 };
 if(!settings[kind]) return bindFieldWidget(kind,root);
 const [name,min,max,step,start]=settings[kind];let weight=0,adv=1;
 let previousWeight=null;
 root.innerHTML='<div class="widget-controls"><label>'+name+' <output></output><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+start+'"></label><div class="widget-actions"></div></div><svg class="math-plot" viewBox="0 0 330 115" role="img"></svg><div class="widget-result" aria-live="polite"></div><p class="live-calculation"></p>';
 const field=root.querySelector('input'), buttons=root.querySelector('.widget-actions');
 if(kind==='loss'){
  root.querySelector('.math-plot').insertAdjacentHTML('beforebegin',`
   <figure class="volume-example">
    <figcaption>Volume après deux minutes</figcaption>
    <div><span>Prédit</span><meter min="0" max="8" value="3" aria-label="Volume prédit en litres"></meter><b class="predicted-volume"></b></div>
    <div><span>Mesuré</span><meter min="0" max="8" value="4" aria-label="Volume mesuré en litres"></meter><b>4 L</b></div>
   </figure>`);
 }

 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.className='soft';b.onclick=()=>{fn();draw()};buttons.append(b);}
 if(kind==='descent'){
  button('Faire un pas',()=>{
   previousWeight=weight;
   weight-=Number(field.value)*(2*weight-4)*2;
  });
  button('Repartir de zéro',()=>{weight=0;previousWeight=null;});
 }
 if(kind==='clip')button('Inverser l’avantage',()=>adv=-adv);
 function draw(){
  const x=Number(field.value),h=Math.tanh(x);
  if(kind==='descent')root.dataset.weight=weight;
  if(kind==='loss'){
   root.querySelector('meter').value=2*x;
   root.querySelector('.predicted-volume').textContent=fmt(2*x)+' L';
  }
  const metrics={
   loss:[['Prédiction ŷ (L)',2*x],['Mesure y (L)',4],['Erreur e (L)',2*x-4],['Perte L (L²)',(2*x-4)**2/2]],
   descent:[['Débit w (L/min)',weight],['Gradient',4*weight-8],['Perte',(2*weight-4)**2/2]],
   neuron:[['Entrées x₁, x₂','0,6 et −0,2'],['z (w₂ = 1, b = 0)',.6*x-.2],['Activation',Math.tanh(.6*x-.2)]],
   backprop:[['Activation h',h],['Pente 1 − h²',1-h*h]],
   return:[['Au dernier pas',1],['Un pas avant',x],['Deux pas avant',x*x]],
   bellman:[['Q actuel',.4],['Cible',x+.72],['Erreur δ',x+.72-.4]],
   gae:[['Première surprise',.2],['Contribution suivante',-.54*x],['Avantage',.2-.54*x]],
   clip:[['Avantage A',adv],['Objectif brut',x*adv],['Objectif PPO',Math.min(x*adv,Math.max(.8,Math.min(1.2,x))*adv)]]
  };
  const plots={
   loss:[v=>(2*v-4)**2/2,'Perte (L²)',0,4,0,8,x],
   descent:[v=>(2*v-4)**2/2,'Perte',Math.min(-1,weight),Math.max(5,weight),0,Math.max(18,(2*weight-4)**2/2),weight],
   neuron:[v=>Math.tanh(.6*v-.2),'Activation',-4,4,-1,1,x],
   backprop:[v=>1-Math.tanh(v)**2,'Pente',-4,4,0,1,x],
   return:[v=>v*v,'Retour',0,1,0,1,x],
   bellman:[v=>v+.32,'Erreur δ',-1,1,-1,1.4,x],
   gae:[v=>.2-.54*v,'Avantage',0,1,-.4,.3,x],
   clip:[v=>Math.min(v*adv,Math.max(.8,Math.min(1.2,v))*adv),'Objectif',.2,1.8,-1.8,1.8,x]
  };
  const [f,title,lo,hi,bottom,top,at]=plots[kind];
  const px=v=>35+(v-lo)/(hi-lo)*275,py=v=>85-(v-bottom)/(top-bottom)*56;
  const points=Array.from({length:81},(_,i)=>{const v=lo+(hi-lo)*i/80;return px(v)+','+py(f(v));}).join(' ');
  const graph=root.querySelector('.math-plot');
  graph.setAttribute('aria-label',title+' en fonction de '+(kind==='descent'?'w':name));
  const axisName=kind==='descent'?'Poids w':name;
  graph.innerHTML='<g font-size="10" font-family="monospace" fill="#516b59"><text x="13" y="15">'+title+'</text><text x="33" y="103">'+fmt(lo)+'</text><text x="312" text-anchor="end" y="103">'+fmt(hi)+'</text><text x="165" text-anchor="middle" y="108">'+axisName+'</text></g><path d="M35 22v63h278M35 '+py(0)+'H310" fill="none" stroke="#c8d6c6"/><polyline points="'+points+'" fill="none" stroke="#387c5b" stroke-width="2"/><circle cx="'+px(at)+'" cy="'+py(f(at))+'" r="4.7" fill="#18623f" stroke="#e1f4c7" stroke-width="2"/>';
  const calculation={
   loss:()=>`Pour 2 minutes à ${fmt(x)} L/min, ŷ = 2 × ${fmt(x)} = ${fmt(2*x)} L. L = ½ × (${fmt(2*x)} − 4)² = ${fmt(f(at))} L².`,
   descent:()=>`Avec w = ${fmt(weight)}, la pente vaut (2 × ${fmt(weight)} − 4) × 2 = ${fmt(4*weight-8)}. Au prochain pas, w vaudra ${fmt(weight)} − ${fmt(x)} × (${fmt(4*weight-8)}) ≈ ${fmt(weight-x*(4*weight-8))}.`,
   neuron:()=>`La somme vaut ${fmt(x)} × 0,6 + 1 × (−0,2) + 0 = ${fmt(.6*x-.2)}. L’activation vaut tanh(${fmt(.6*x-.2)}) ≈ ${fmt(f(at))}.`,
   backprop:()=>`Pour z = ${fmt(x)}, h ≈ ${fmt(h)}. La pente locale 1 − tanh²(${fmt(x)}) vaut environ ${fmt(f(at))}.`,
   return:()=>`Gₜ = 0 + ${fmt(x)} × 0 + ${fmt(x)}² × 1 ≈ ${fmt(f(at))}.`,
   bellman:()=>`La cible vaut ${fmt(x)} + 0,9 × 0,8 = ${fmt(x+.72)}. La correction demandée vaut ${fmt(x+.72)} − 0,4 = ${fmt(f(at))}.`,
   gae:()=>`Âₜ = 0,2 + 0,9 × ${fmt(x)} × (−0,6) ≈ ${fmt(f(at))}.`,
   clip:()=>`Le ratio borné vaut ${fmt(Math.max(.8,Math.min(1.2,x)))}. Après multiplication par A, PPO retient le minimum entre ${fmt(x*adv)} et ${fmt(Math.max(.8,Math.min(1.2,x))*adv)}, soit ${fmt(f(at))}.`
  };
  const lastStep=kind==='descent'&&previousWeight!==null ? `Le dernier pas a fait passer w de ${fmt(previousWeight)} à ${fmt(weight)} L/min. ` : '';
  root.querySelector('.live-calculation').textContent=lastStep+calculation[kind]();
  root.querySelector('output').value=fmt(x);
  root.querySelector('.widget-result').innerHTML=metrics[kind].map(([label,n])=>'<div><small>'+label+'</small><strong>'+(typeof n==='number'?fmt(n):n)+'</strong></div>').join('');
 }
 field.oninput=draw;draw();
}
