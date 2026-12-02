import {ucbScore} from './tabular.mjs';

const book = ['Sutton et Barto · Reinforcement Learning: An Introduction', 'https://mitpress.mit.edu/9780262039246/reinforcement-learning/'];
export const fieldCourses = [
  {
    id:'bandits', tag:'Exploration', title:'Choisir dans l’incertitude', time:21, lab:'bandits',
    summary:'Estimer les gains de trois machines et décider laquelle essayer.',
    lessons:[
      {
        title:'Apprendre une moyenne en jouant', widget:'mean',
        theory: "Un bandit à plusieurs bras modélise une décision répétée entre des options aux gains inconnus. Chaque choix révèle seulement le gain de l’option essayée. Pour une option dont les gains suivent une distribution fixe, leur moyenne empirique estime le gain moyen attendu.",
        notation: "Qₙ est la moyenne après n observations de cette option. Rₙ est le dernier gain observé. La différence Rₙ − Qₙ₋₁ mesure la surprise. Diviser cette correction par n revient à donner le même poids à chacune des observations.",
        intro:'Tu testes trois bornes d’arcade. Chacune donne parfois un jeton. Les probabilités sont fixes et inconnues du joueur. Sur quelle borne le prochain essai a-t-il le plus de chances de payer ?',
        question:'Que mémoriser après chaque essai ?',
        setup:'Une action a désigne une borne. Son gain R vaut 1 ou 0. Q(a) estime le nombre moyen de jetons par essai. Pour des gains binaires, cette moyenne estime aussi la probabilité de succès.',
        formula:'Qₙ = Qₙ₋₁ + (Rₙ − Qₙ₋₁) / n',
        exampleTitle:'Un succès après une série de quatre parties',
        steps:['Deux succès en quatre parties donnent Q = 0,5. Si le cinquième essai réussit, le total devient 3 sur 5 et Q monte à 0,6.',
          'La somme des quatre gains précédents vaut 4 × 0,5. Ajouter le nouveau gain et diviser par 5 revient à corriger la moyenne de (1 − 0,5) / 5. Deux compteurs suffisent, même après un million de parties.'],
        task:'Le nouveau gain vaut toujours 1. Augmente le nombre d’essais précédents et observe de combien cette réussite déplace une moyenne initiale de 0,5.',
        check:'Une machine réussit au premier essai. Pourquoi hésiter avant de tout miser sur elle ?',
        answer:'La moyenne observée vaut 1, mais elle repose sur un seul résultat. Un deuxième essai raté la ramène à 0,5. Le nombre d’essais renseigne sur la solidité de l’estimation.',
        after:'Dans le laboratoire, joue toi-même sur une borne et retrouve cette correction dans la dernière mise à jour.'
      },
      {
        title:'Explorer et mesurer le regret',widget:'regret',
        theory: "Explorer consiste à essayer une option pour obtenir de l’information. Exploiter consiste à choisir une option qui semble déjà bonne. Le pseudo-regret cumulé mesure le coût des choix effectués en comparant leur gain attendu à celui de la meilleure option.",
        notation: "μ★ est le meilleur gain moyen réel et μₐₜ le gain moyen réel de l’action choisie au tour t. Le symbole Σ signifie que l’on additionne ces écarts sur tous les tours. La stratégie ε-greedy consacre une fraction ε de ses décisions à un choix uniforme.",
        intro:'Une borne paie souvent. Une deuxième a raté ses deux premiers essais. En revenant toujours à la première, tu risques de passer toute la session à côté de la meilleure.',
        question:'Quel est le prix d’une tentative ailleurs ?',
        setup:'Avec ε-greedy, on choisit une action au hasard avec probabilité ε et une action de valeur estimée maximale le reste du temps. Le pseudo-regret cumulé comptabilise le gain moyen auquel on a renoncé à chaque choix.',
        formula:'Regret = Σₜ (μ★ − μₐₜ)',
        exampleTitle:'Une pièce gagnée peut quand même coûter du regret',
        steps:['Suppose que la meilleure borne ait une probabilité μ★ = 0,65. Choisir la borne à μ = 0,35 coûte 0,30 jeton en espérance, même si ce tirage rapporte effectivement un jeton.',
          'Dix choix de cette borne coûtent 3 jetons en espérance. Le simulateur connaît les probabilités et peut calculer cet indicateur. L’agent doit, lui, prendre ses décisions à partir des tirages observés.'],
        task:'Fais varier le nombre d’essais consacrés à la borne à 0,35. Compare le coût cumulé à la différence de gain par essai.',
        check:'Avec trois bornes et ε = 0,3, la meilleure estimation est unique. Quelle est sa probabilité d’être choisie ?',
        answer:'0,7 + 0,3 / 3 = 0,8. Même un tirage exploratoire peut sélectionner la borne actuellement favorite.',
        after:'Essaie ε = 0 dans les trois bornes, puis relance avec exploration et la même graine. Les gains effectifs fluctuent autour de leurs espérances.'
      },
      {
        title:'Explorer avec un bonus UCB',widget:'ucb',
        theory: "Une moyenne seule ne dit pas combien d’observations la soutiennent. La méthode UCB1 combine exploitation et exploration en ajoutant à chaque moyenne un bonus plus élevé pour les options peu essayées. L’agent choisit le score le plus haut.",
        notation: "Q(a) est le gain moyen observé, N(a) le nombre d’essais de l’option et t le nombre total de tirages. La formule s’applique après avoir essayé chaque option au moins une fois. La version présentée suppose des gains stationnaires compris entre 0 et 1.",
        intro:'Une borne a gagné une fois sur deux. Une autre a gagné cinquante fois sur cent. Leurs moyennes sont égales. Laquelle mérite encore quelques essais pour mieux la connaître ?',
        question:'Comment transformer le manque de données en priorité ?',
        setup:'UCB1 classe les actions à partir de leur moyenne et d’un bonus qui décroît avec le nombre de visites N(a). Le nombre total de tirages t intervient par son logarithme naturel. Une borne oubliée finit ainsi par redevenir intéressante.',
        formula:'score(a) = Q(a) + √(2 ln(t) / N(a))',
        exampleTitle:'Deux estimations à 0,5',
        steps:['À t = 120, pour N = 2, le bonus vaut environ 2,19. Pour N = 100, il vaut environ 0,31. Le score le plus élevé revient ici à l’option peu visitée.',
          'Un score peut dépasser 1 car il sert au classement. Pour éviter la division par zéro, chaque borne encore inexplorée est prioritaire.'],
        task:'Garde t = 120 et Q = 0,5 fixes. Augmente N et observe la part du score attribuable au bonus.',
        check:'Que devient le bonus si tu multiplies N par quatre à t fixé ?',
        answer:'Il est divisé par deux. La racine carrée traduit le fait qu’il faut de plus en plus d’observations pour gagner autant en précision.',
        after:'Dans le laboratoire, active UCB1 et avance d’un tirage à la fois pour voir où vont les premiers essais.',
        link:['Auer, Cesa-Bianchi et Fischer · UCB1','https://doi.org/10.1023/A%3A1013689704352']
      }
    ]
  },
  {
    id:'navigation',tag:'Contrôle tabulaire',title:'Apprendre par l’expérience',time:24,lab:'livraison',
    summary:'Suivre un robot livreur et comparer Monte-Carlo, TD, Q-learning et SARSA.',
    lessons:[
      {
        title:'Attendre le retour ou estimer la suite',widget:'td',
        theory: "Évaluer une politique revient à estimer le retour moyen depuis chaque état lorsqu’on suit cette politique. Monte-Carlo apprend à partir de retours observés sur des épisodes terminés. La différence temporelle TD(0) apprend dès le pas suivant en utilisant une prédiction pour le futur.",
        notation: "Gₜ est le retour réellement observé depuis t. r est la récompense immédiate, γ le facteur d’actualisation et V(s′) la prédiction pour l’état atteint. Les deux expressions sont des cibles possibles pour ajuster V(s).",
        intro:'Le robot débute une livraison. Faut-il attendre de savoir s’il arrive au quai pour apprendre quelque chose sur la première case ?',
        question:'Quelles cibles peut-on construire avec une trajectoire ?',
        setup:'Monte-Carlo utilise le retour observé jusqu’à la fin de l’épisode. TD(0), pour temporal difference, utilise la récompense du pas et la prédiction de valeur de la case suivante. Dans cet exemple, les deux méthodes évaluent la même politique.',
        formula:'cible MC = Gₜ     ·     cible TD = r + γV(s′)',
        exampleTitle:'Un mauvais pronostic et une livraison réussie',
        steps:['Sur deux déplacements, les récompenses sont −0,02 puis +1 à la livraison. Avec γ = 0,9, la cible Monte-Carlo du premier déplacement vaut −0,02 + 0,9 × 1 = 0,88.',
          'Juste après le premier pas, le critique prédit V(s′) = 0,4. TD dispose déjà de la cible −0,02 + 0,9 × 0,4 = 0,34. Une prédiction initiale médiocre peut biaiser cette cible. Le retour Monte-Carlo, lui, change avec les aléas de chaque trajet.'],
        task:'Fais varier la prédiction de la case suivante. Repère quand les deux cibles coïncident pour ce trajet.',
        check:'Une case terminale demande-t-elle encore une estimation du futur ?',
        answer:'Le futur y vaut zéro. Pour le dernier pas de cette livraison, les deux méthodes prennent directement +1 comme cible.',
        after:'Le robot du laboratoire met à jour une valeur après chaque déplacement. Il peut ainsi commencer à apprendre dès le premier pas.'
      },
      {
        title:'Écrire dans une table Q',widget:'tabular',
        theory: "Le contrôle tabulaire associe une valeur à chaque paire état–action. Après une transition, on ajuste l’entrée correspondant à la décision prise. Ce procédé permet d’apprendre une politique quand les états et les actions peuvent être énumérés.",
        notation: "Q ancien est la prédiction avant l’observation. La cible dépend de l’algorithme choisi. Le taux α transforme leur écart en correction. Avec α entre 0 et 1, la nouvelle valeur se situe entre la précédente et la cible.",
        intro:'Dans un entrepôt de 24 cases avec quatre commandes, on peut réserver un nombre à chaque paire case–commande. La case de départ et la case près du quai auront chacune leur propre estimation de « nord ».',
        question:'De combien corriger la case sélectionnée ?',
        setup:'Q(s,a) est la valeur actuelle de la commande a dans la case s. Une transition fournit une cible. Le taux α, entre 0 et 1, donne la fraction de l’écart que l’on accepte de corriger après cet exemple.',
        formula:'Q nouveau = Q ancien + α × (cible − Q ancien)',
        exampleTitle:'Un pas vers une meilleure case',
        steps:['La commande vaut 0,2 avant le pas. La récompense vaut −0,02 et la meilleure valeur disponible dans la case suivante vaut 0,8. Avec γ = 0,9, la cible vaut 0,70.',
          'Pour α = 0,3, la table absorbe 30 % de l’écart de 0,50. La nouvelle valeur vaut 0,35. Les commandes jamais tentées dans une autre case gardent leur ancienne valeur.'],
        task:'Essaie α = 0, puis 0,3 et 1. Repère où arrive la nouvelle estimation par rapport aux deux extrêmes.',
        check:'Si un second exemple produit la même cible, la correction sera-t-elle aussi grande ?',
        answer:'À α = 0,3, l’écart restant vaut 0,70 − 0,35 = 0,35. Le second changement vaut 0,105. Répéter une cible fixe rapproche progressivement la table de cette cible.',
        after:'Clique sur une case du laboratoire pour lire ses quatre valeurs. Une table fonctionne bien quand le nombre de configurations tient en mémoire.'
      },
      {
        title:'Comparer SARSA et Q-learning',widget:'sarsa',
        theory: "SARSA et Q-learning apprennent tous deux des valeurs d’action à partir de transitions observées. SARSA évalue la suite sous la politique effectivement jouée, exploration comprise. Q-learning utilise une suite gloutonne dans sa cible. C’est la distinction entre contrôle on-policy et off-policy.",
        notation: "Les deux cibles utilisent la récompense r, l’actualisation γ et l’état atteint s′. SARSA lit Q(s′,a′) pour la prochaine action choisie. Q-learning lit le maximum sur les actions possibles. Dans un état terminal, les deux cibles valent r.",
        intro:'Le plus court chemin longe une fosse. Même si la bonne commande est connue, une politique qui explore encore peut tourner au mauvais moment. Comment ce risque entre-t-il dans la cible ?',
        question:'Quelle action utilise-t-on dans la case suivante ?',
        setup:'SARSA prend la valeur de l’action a′ effectivement choisie par la politique de collecte. Ses cinq lettres désignent s, a, r, s′, a′. Le Q-learning prend la valeur maximale des actions à s′. Les deux méthodes observent le même premier déplacement.',
        formula:'y SARSA = r + γQ(s′,a′)     ·     y Q-learning = r + γ max Q(s′,·)',
        exampleTitle:'La prochaine action sera exploratoire',
        steps:['Le robot reçoit −0,02. Dans la case suivante, continuer vaut 0,8. La politique choisit un détour estimé à −0,4. SARSA utilise −0,02 + 0,9 × (−0,4) = −0,38.',
          'La cible de Q-learning vaut 0,70. Avec de l’exploration persistante, SARSA évalue aussi les conséquences des détours qu’il fera réellement. Son itinéraire appris peut donc s’écarter du bord dangereux.'],
        task:'Augmente la valeur de l’action choisie jusqu’à 0,8. À quel moment les deux méthodes proposent-elles la même correction ?',
        check:'Est-ce que Q-learning ignore une glissade causée par le sol ?',
        answer:'Il apprend sur la transition réellement observée, glissade comprise. La différence porte sur le choix de l’action future dans la cible. Le risque du terrain affecte les deux méthodes.',
        after:'Compare les deux tables du robot livreur. Chaque méthode dispose de sa propre session et des mêmes conditions de départ.',link:book
      }
    ]
  },
  {
    id:'planning',tag:'Planification',title:'Décider avec un modèle',time:22,lab:'planification',
    summary:'Calculer une politique à partir des règles d’un entrepôt au sol glissant.',
    lessons:[
      {
        title:'Décrire les transitions du monde',widget:'transition',
        theory: "Un modèle de transition décrit ce qui peut arriver après une commande. Dans un processus de décision markovien, les probabilités des issues dépendent de l’état actuel et de l’action. Connaître ce modèle et les récompenses permet de raisonner sur plusieurs futurs avant d’agir.",
        notation: "i désigne une issue possible, pᵢ sa probabilité, rᵢ son gain immédiat et sᵢ son état d’arrivée. La somme pondérée calcule une espérance. Une issue rare compte moins, mais elle peut avoir une conséquence assez grande pour modifier la décision.",
        intro:'Tu connais le plan du dépôt. Le robot va en général tout droit, mais ses roues dérapent parfois sur le côté. Une carte des déplacements possibles peut servir à calculer avant de rouler.',
        question:'Que signifie connaître le modèle ?',
        setup:'Le modèle donne, pour un état s et une action a, les issues possibles et leur probabilité P(s′|s,a). Il indique aussi la récompense r de chaque issue. L’état doit contenir l’information qui détermine ces probabilités. Ici, la case suffit puisque le terrain et le taux de glissade sont fixes.',
        formula:'score = Σᵢ pᵢ × (rᵢ + γV(sᵢ))',
        exampleTitle:'Tourner près d’une fosse',
        steps:['Suppose que les scores des trois issues, récompense et futur déjà combinés, valent 0,8 tout droit, −1 à droite et 0,2 à gauche.',
          'Avec un risque de glissade de 20 %, les probabilités valent 0,8, 0,1 et 0,1. Le score attendu devient 0,8 × 0,8 + 0,1 × (−1) + 0,1 × 0,2 = 0,56.'],
        task:'Augmente le risque de glissade. Observe la probabilité attribuée à chaque côté et le score attendu de la commande.',
        check:'Si le robot glisse contre un mur, où va cette probabilité ?',
        answer:'Elle correspond à une issue dans laquelle le robot reste sur sa case. Il faut inclure sa récompense et sa valeur future dans la somme pour conserver une probabilité totale de 1.',
        after:'Le planificateur et le livreur utilisent les mêmes règles. Le premier peut examiner toutes les issues d’un coup. Le second en observe une par déplacement.'
      },
      {
        title:'Propager la valeur par balayages',widget:'wave',
        theory: "L’itération de la valeur est une méthode de planification. Elle part d’estimations pour chaque état, examine toutes les actions avec le modèle du monde et conserve la meilleure valeur attendue. Répéter cette opération propage les gains futurs à des états de plus en plus éloignés.",
        notation: "k compte les balayages. Pour une action a dans s, chaque issue i contribue avec sa probabilité pᵢ, sa récompense rᵢ et sa valeur future Vₖ(sᵢ). Le maximum sur a donne une case de la nouvelle carte Vₖ₊₁.",
        intro:'Sur une carte vierge, comment une case éloignée apprend-elle qu’un quai de livraison existe ? En calculant les cases voisines, puis leurs voisines, la valeur se propage à travers le dépôt.',
        question:'Pourquoi conserver la carte précédente ?',
        setup:'Une itération de la valeur produit une nouvelle carte à partir de l’ancienne. Pour chaque commande, on additionne le gain immédiat et le futur actualisé en moyenne sur les issues. On garde le meilleur score. Lire partout Vₖ donne un horizon de calcul cohérent sur toute la carte.',
        formula:'Vₖ₊₁(s) = maxₐ Σᵢ pᵢ [rᵢ + γ Vₖ(sᵢ)]',
        exampleTitle:'Un couloir sans glissade',
        steps:['Pars de V₀ = 0. Entrer au quai rapporte +1. Un pas ordinaire coûte 0,02. Après un premier balayage, la case juste avant le quai vaut 1. Deux cases avant le quai, on lit encore l’ancienne carte et on obtient −0,02.',
          'Au deuxième balayage, le signal atteint cette deuxième case. Son meilleur score devient −0,02 + 0,9 × 1 = 0,88. À trois pas, un balayage supplémentaire donne −0,02 + 0,9 × 0,88 = 0,772.'],
        task:'Fais varier la valeur du voisin. Reconstitue les calculs du premier et du deuxième balayage pour la case à deux pas du quai.',
        check:'Pourquoi stocker zéro dans la case du quai alors que livrer rapporte +1 ?',
        answer:'Le +1 est versé lors de l’entrée. Le quai est terminal, donc sa valeur future est nulle. Ajouter encore +1 dans sa valeur compterait la livraison deux fois.',
        after:'Dans le planificateur, lance un balayage à la fois et observe à quelle itération le signal atteint le départ.'
      },
      {
        title:'Extraire une politique et tester sa sensibilité',widget:'policyChoice',
        theory: "Une politique est une règle de décision. Avec une carte de valeurs et un modèle du monde, on peut construire une politique gloutonne en choisissant, pour chaque état, la commande de meilleur score attendu. Un changement des probabilités peut modifier cette commande.",
        notation: "π(s) désigne le choix dans l’état s. arg max renvoie les actions qui atteignent le meilleur score. Le symbole ∈ indique que l’on peut en choisir une s’il y a égalité. Les scores incorporent les gains immédiats et la valeur actualisée de chaque issue.",
        intro:'Le trajet direct est court mais longe le vide. Le détour est long et abrité. Une bonne politique peut changer quand le sol devient plus glissant.',
        question:'Comment passer des scores à une action ?',
        setup:'Pour chaque case, le modèle et la carte V donnent un score attendu pour chaque commande. La politique gloutonne choisit une commande qui maximise ce score. Quand V est la valeur optimale, ce choix définit une politique optimale pour les règles et les récompenses utilisées.',
        formula:'π(s) ∈ arg maxₐ Σᵢ pᵢ [rᵢ + γV(sᵢ)]',
        exampleTitle:'Un seuil pour préférer le détour',
        steps:['Dans cet exemple simplifié, le trajet direct rapporte 0,9 s’il réussit et −1 s’il échoue. Pour une probabilité d’échec p, il vaut (1 − p) × 0,9 + p × (−1) = 0,9 − 1,9p.',
          'Le détour garantit ici un score de 0,55. À p = 0,1, le direct vaut 0,71. À p = 0,2, il tombe à 0,52. Une petite variation du risque suffit à changer la décision même si les scores évoluent continûment.'],
        task:'Cherche la probabilité à laquelle les scores se croisent. Observe la commande choisie de chaque côté.',
        check:'Si le sol réel glisse davantage que le modèle ne le prévoit, que garantit le calcul ?',
        answer:'La politique peut être optimale pour le modèle tout en donnant de mauvaises livraisons réelles. Comparer les fréquences de glissade observées aux probabilités prévues permet de détecter cette erreur de modélisation.',
        after:'Change le sol dans le laboratoire puis recalcule la carte. Inspecte les quatre commandes de la case au-dessus du départ pour comparer les effets du risque.',link:book
      }
    ]
  }
];

const fmt = value => value.toLocaleString('fr-FR',{maximumFractionDigits:3});
const experiments = {
  mean:{label:'Essais précédents',min:2,max:100,step:2,start:4,measure:n=>[['Ancienne moyenne',.5],['Correction',.5/(n+1)],['Nouvelle moyenne',.5+.5/(n+1)]]},
  regret:{label:'Choix de la borne à 0,35',min:0,max:30,step:1,start:10,measure:n=>[['Écart par choix',.3],['Regret cumulé',.3*n]]},
  ucb:{label:'Visites de la borne',min:1,max:118,step:1,start:2,measure:n=>[['Moyenne',.5],['Bonus',ucbScore(0,n,120)],['Score UCB1',ucbScore(.5,n,120)]]},
  td:{label:'Prédiction V(s′)',min:0,max:1,step:.01,start:.4,measure:v=>[['Cible Monte-Carlo',.88],['Cible TD',-.02+.9*v]]},
  tabular:{label:'Taux α',min:0,max:1,step:.01,start:.3,measure:a=>[['Ancienne valeur',.2],['Nouvelle valeur',.2+a*.5],['Cible',.7]]},
  sarsa:{label:'Valeur de l’action choisie',min:-1,max:.8,step:.01,start:-.4,measure:q=>[['Cible SARSA',-.02+.9*q],['Cible Q-learning',.7]]},
  transition:{label:'Risque de glissade',min:0,max:1,step:.01,start:.2,measure:p=>[['Tout droit',1-p],['Chaque côté',p/2],['Score attendu',.8*(1-p)-.4*p]]},
  wave:{label:'Valeur du voisin au balayage précédent',min:0,max:1,step:.01,start:0,measure:v=>[['Coût du pas',-.02],['Futur actualisé',.9*v],['Nouveau score',-.02+.9*v]]},
  policyChoice:{label:'Probabilité d’échec du direct',min:0,max:.5,step:.01,start:.1,measure:p=>[['Trajet direct',.9-1.9*p],['Détour',.55]],verdict:p=>.9-1.9*p>.55?'Commande choisie · trajet direct':'Commande choisie · détour'}
};
export function bindFieldWidget(kind,root){
  const exp=experiments[kind];
  root.innerHTML=`<label>${exp.label}<output></output><input type="range" min="${exp.min}" max="${exp.max}" step="${exp.step}" value="${exp.start}"></label>
    <div class="field-bars" aria-live="polite"></div><p class="field-verdict"></p>`;
  const field=root.querySelector('input');
  // Une échelle commune et fixe permet de comparer les longueurs en déplaçant le curseur.
  const extremes=[...exp.measure(exp.min),...exp.measure(exp.max)].map(([,v])=>v);
  const low=Math.min(0,...extremes), high=Math.max(0,...extremes);
  const position=v=>100*(v-low)/(high-low);
  function draw(){
    const x=Number(field.value);
    root.querySelector('output').value=fmt(x);
    root.querySelector('.field-bars').innerHTML=exp.measure(x).map(([label,v])=>`
      <div><span>${label}</span><div class="bar-track"><i style="left:${Math.min(position(v),position(0))}%;width:${Math.abs(position(v)-position(0))}%"></i><em style="left:${position(0)}%"></em></div><b>${fmt(v)}</b></div>`).join('');
    root.querySelector('.field-verdict').textContent=exp.verdict?.(x)||'';
  }
  field.oninput=draw;
  draw();
}
