import {fmt} from './math-studio.mjs';
const p=text=>'<p>'+text+'</p>';
const h=(title,...paragraphs)=>'<h2>'+title+'</h2>'+paragraphs.map(p).join('');
const eq=text=>'<div class="formula">'+text+'</div>';

export const calculusReadings={
 tangente:
 h('Ce que l’on cherche à calculer',
 'Pour une fonction, connaître la hauteur de la courbe ne suffit pas à prévoir comment elle évolue. La dérivée en a mesure la variation de f par unité d’entrée, au voisinage de a. On la note f′(a), qui se lit « f prime de a ». Si f mesure une position en mètres et son entrée un temps en secondes, f′ mesure une vitesse en mètres par seconde.',
 'Il faut distinguer la dérivée en un point, qui est un nombre, et la fonction dérivée f′, qui associe une pente à chaque position. Pour f(x) = x², on va obtenir f′(x) = 2x. À x = 3, la pente vaut donc 6. Le carré de 3 vaut 9, mais sa pente vaut 6. Ces deux nombres répondent à deux questions différentes.')
 +h('Construire le calcul sans règle à mémoriser',
 'Plaçons un point en a et un second en a+h. La pente de la droite qui les relie est la variation verticale divisée par la variation horizontale. On peut calculer ce quotient pour tout h non nul. Il n’est pas encore la dérivée, car il dépend de la largeur de l’intervalle.',
 'Pour le carré, développons le numérateur avant toute division. On obtient (a+h)² − a² = a²+2ah+h²−a² = 2ah+h². Les deux termes contiennent h, donc pour h non nul leur quotient par h vaut 2a+h.')
 +eq('[f(a+h) − f(a)] / h = (2ah+h²)/h = 2a+h')
 +p('Lorsque h se rapproche de zéro, 2a+h se rapproche de 2a. C’est cette limite qui définit la dérivée. On n’a jamais divisé par zéro. On a simplifié une expression définie pour h non nul, puis examiné ce vers quoi elle tend.')
 +h('Utiliser la pente pour prévoir',
 'À a = 3, un déplacement de 0,01 donne une variation approximative de 6 × 0,01 = 0,06. Le calcul exact donne 3,01²−3² = 0,0601. La tangente fournit donc une approximation locale. Avec un déplacement de 1, elle prévoirait 6 alors que la variation exacte vaut 7.',
 'Une pente négative indique qu’augmenter l’entrée fait baisser la sortie localement. Une pente nulle indique une tangente horizontale. Elle ne suffit pas, à elle seule, à prouver un minimum.')
 +h('Quand cette définition rencontre une difficulté',
 'La valeur absolue |x| a une pente −1 à gauche de zéro et +1 à droite. Les deux côtés ne se rejoignent pas sur une même pente. La fonction est continue en zéro mais n’y est pas dérivable. Le calcul différentiel demande donc de regarder où les règles s’appliquent.')
 +p('La prochaine sous-leçon transforme cette définition en règles de calcul. Tu pourras calculer une dérivée sans recommencer une limite complète à chaque expression.'),
 derivee:
 h('Pourquoi le symbole change',
 'La dérivée ordinaire f′(x) concerne une fonction d’une variable. Une perte de modèle dépend souvent de plusieurs paramètres. Écrire L(w,b) rend explicite que sa hauteur change avec w et avec b. La notation ∂L/∂w indique que l’on dérive par rapport à w en tenant b fixe.',
 'Avant de dériver une expression, commence par nommer la variable. Une lettre présente dans la formule peut représenter un paramètre fixe pendant le calcul. Dans ∂L/∂w, une entrée x et une cible y issues d’un exemple sont des constantes.')
 +h('Calculer une dérivée partielle en déroulant les opérations',
 'Prenons L(w,b) = ½(2w+b−4)². Pour dériver par rapport à w, appelle u = 2w+b−4. La dérivée de u²/2 par rapport à u vaut u. La dérivée de u par rapport à w vaut 2, car b et 4 sont fixes. La règle de la chaîne multiplie les deux.')
 +eq('∂L/∂w = (2w+b−4) × 2     ·     ∂L/∂b = (2w+b−4) × 1')
 +p('Au point w = 1 et b = 0, l’erreur u vaut −2. Les deux sensibilités valent −4 et −2. Pour augmenter w de 0,01 en gardant b fixe, la variation de L est environ −0,04. Pour augmenter seulement b de 0,01, elle est environ −0,02.')
 +h('Relier la coupe et la surface',
 'Figer b à zéro laisse la courbe L(w,0). Sa dérivée ordinaire est exactement la dérivée partielle selon w sur cette coupe. Si tu choisis b = 1, tu changes de coupe. Le geste mathématique reste le même, mais la pente est évaluée sur une autre courbe.',
 'Si w et b changent ensemble, leurs effets se combinent au premier ordre. On écrit ΔL ≈ (∂L/∂w)Δw + (∂L/∂b)Δb. Le gradient rassemble les deux dérivées dans le même vecteur.')
 +h('Ce que le seau permet réellement d’identifier',
 'Une seule mesure demande 2w+b = 4. Le couple (2,0) convient, mais (1,2) aussi. Le modèle a davantage de réglages que cette mesure ne permet d’identifier. La surface contient donc une vallée de solutions. Avec deux mesures indépendantes, on peut contraindre séparément une pente et un biais.',
 'Le minimum unique proposé dans l’autre jeu de mesures vient de cette information supplémentaire. Une belle convergence numérique ne garantit pas que les données identifient tous les paramètres.'),
 chaine:
 h('Repérer l’intérieur et l’extérieur',
 'Composer deux fonctions consiste à utiliser la sortie de l’une comme entrée de l’autre. Pour F(x) = (3x+1)², le calcul intérieur u(x) = 3x+1 produit une quantité que le carré transforme ensuite. Dériver seulement le carré oublierait comment l’intérieur réagit à x.')
 +eq('F′(x) = f′(u(x)) × u′(x)')
 +p('Le premier facteur mesure la sensibilité de la sortie à u. Le second mesure la sensibilité de u à x. Un petit changement de x traverse les deux étapes. Pour F, cela donne 2(3x+1) × 3, soit 6(3x+1).')
 +h('Remonter une perte, opération par opération',
 'Pour un modèle q = vh, h = tanh(z), z = wx, le chemin du poids à la perte comporte quatre étapes. La demi-erreur quadratique donne ∂L/∂q = q−y. La sortie linéaire donne ∂q/∂h = v. tanh donne ∂h/∂z = 1−h². L’entrée pondérée donne ∂z/∂w = x.')
 +eq('∂L/∂w = (q−y) × v × (1−h²) × x')
 +p('On peut contrôler les unités de sensibilité. Chaque dénominateur intermédiaire correspond à la grandeur transmise à l’étape précédente. Leur composition relie finalement la perte au poids demandé.')
 +h('Faire un calcul complet',
 'Avec x = 1, w = 0 et v = 2, on obtient z = 0, h = 0 et q = 0. Pour une cible y = 1, l’erreur vaut −1 et la pente locale de tanh vaut 1. Le gradient du premier poids vaut donc (−1) × 2 × 1 × 1 = −2.',
 'Un pas de descente à η = 0,1 fait passer w à 0,2. Pour ce seul changement, la prédiction devient 2 tanh(0,2), environ 0,395. La perte descend de 0,5 à environ 0,183.')
 +h('Plusieurs chemins demandent une somme',
 'Dans un réseau, un poids peut influencer plusieurs sorties. On applique la règle de la chaîne à chaque chemin, puis on additionne les contributions à la même perte. La rétropropagation organise ces sommes et ces produits en réutilisant les valeurs intermédiaires. Le calcul reste celui des fonctions composées.')
};

const problems={
 usuelles:[
 {text:'f(x) = 3. Calcule f′(2).',result:0,solution:'Une constante garde la même sortie quand x change. f′(x) = 0, donc f′(2) = 0.'},
 {text:'f(x) = x³. Calcule f′(2).',result:12,solution:'La règle de puissance donne f′(x) = 3x². En x = 2, cela vaut 3 × 4 = 12.'},
 {text:'f(x) = ln(x). Calcule f′(4).',result:.25,solution:'Sur x > 0, ln′(x) = 1/x. La pente en 4 vaut 1/4 = 0,25.'}],
 linearite:[
 {text:'f(x) = 3x² − 2x + 7. Calcule f′(2).',result:10,solution:'3x² donne 6x, −2x donne −2 et 7 donne 0. f′(x) = 6x−2, donc f′(2) = 10.'},
 {text:'f(x) = ½x² + 4x − 3. Calcule f′(−1).',result:3,solution:'f′(x) = x+4. Le facteur ½ se multiplie par le 2 de la puissance. En −1, la pente vaut 3.'}],
 produitDerive:[
 {text:'f(x) = (x²+1)(x+2). Calcule f′(1).',result:8,solution:'u′v + uv′ = 2x(x+2) + (x²+1). En 1, cela vaut 2 × 3 + 2 = 8.'},
 {text:'f(x) = x exp(x). Calcule f′(0).',result:1,solution:'f′(x) = exp(x) + x exp(x). En zéro, exp(0) = 1 et le second terme s’annule.'}],
 quotient:[
 {text:'f(x) = (x+1)/x. Calcule f′(2).',result:-.25,solution:'(u′v − uv′)/v² = [x−(x+1)]/x² = −1/x². En 2, cela vaut −0,25.'},
 {text:'f(x) = x/(x+1). Calcule f′(1).',result:.25,solution:'[1 × (x+1) − x × 1]/(x+1)² = 1/(x+1)². En 1, cela vaut 1/4.'}],
 composition:[
 {text:'f(x) = (3x+1)². Calcule f′(1).',result:24,solution:'La dérivée extérieure vaut 2u avec u = 3x+1. La dérivée intérieure vaut 3. Le produit donne 6(3x+1), soit 24 en 1.'},
 {text:'f(x) = ln(2x+1). Calcule f′(1).',result:2/3,solution:'La dérivée extérieure vaut 1/u. La dérivée intérieure vaut 2. On obtient 2/(2x+1), soit 2/3 en 1.'}],
 calculPartiel:[
 {text:'L(w,b) = ½(2w+b−4)². Pour w = 1 et b = 0, calcule ∂L/∂w.',result:-4,solution:'L’erreur vaut −2. On la multiplie par la dérivée de 2w+b−4 selon w, soit 2. Résultat −4.'},
 {text:'Même perte au même point. Calcule ∂L/∂b.',result:-2,solution:'L’erreur vaut encore −2. La dérivée de l’intérieur selon b vaut 1. Résultat −2.'}],
 bilanDerive:[
 {text:'L(w) = ½(2w−4)². Calcule L′(1).',result:-4,solution:'u = 2w−4, L = u²/2. Le facteur 2 extérieur annule le ½, puis u′ = 2. L′(w) = 2(2w−4), donc L′(1) = −4.'},
 {text:'F(x) = (x²+1)/(x+1). Calcule F′(1).',result:.5,solution:'Le numérateur de la dérivée vaut 2x(x+1)−(x²+1). En 1, cela fait 4−2 = 2. Le dénominateur vaut 4, donc 0,5.'},
 {text:'F(x) = exp(−x²). Calcule F′(0).',result:0,solution:'La composition donne exp(−x²) × (−2x). À zéro le second facteur s’annule.'}]
};
export function derivativePractice(root,kind){
 const items=problems[kind];let index=0,attempted=false;
 root.innerHTML='<p>Écris ta dérivée sur papier, puis entre sa valeur au point demandé. Les fractions comme 2/3 sont acceptées.</p><h3 class="practice-question"></h3><form class="derivative-form"><label>Valeur de la dérivée<input name="answer" type="text" inputmode="decimal" autocomplete="off" required></label><button class="primary">Vérifier mon calcul</button></form><p class="practice-feedback" role="status"></p><details class="practice-solution"><summary>Voir le calcul détaillé</summary><p></p></details><button class="soft practice-next">Exercice suivant</button>';
 const question=root.querySelector('h3'),form=root.querySelector('form'),answer=form.elements.answer,feedback=root.querySelector('.practice-feedback'),details=root.querySelector('details');
 function draw(){attempted=false;answer.value='';feedback.textContent='';details.open=false;question.textContent=items[index].text;details.querySelector('p').textContent=items[index].solution;}
 form.onsubmit=e=>{
  e.preventDefault();const text=answer.value.trim().replaceAll(',','.').replaceAll(' ','');
  const match=text.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))(?:\/([+-]?(?:\d+(?:\.\d*)?|\.\d+)))?$/);
  const number=match?Number(match[1])/(match[2]===undefined?1:Number(match[2])):NaN;
  if(!Number.isFinite(number)){feedback.textContent='Entre un nombre ou une fraction dont le dénominateur est non nul.';return;}
  attempted=true;
  const correct=Math.abs(number-items[index].result)<.002;
  feedback.textContent=correct?'La valeur est correcte. Compare aussi ta dérivée symbolique avec le raisonnement proposé.':'Cette valeur ne correspond pas à la dérivée au point demandé. Reprends les étapes ou ouvre la correction pour repérer où ton calcul diffère.';
 };
 details.ontoggle=()=>{if(details.open&&!attempted)feedback.textContent='Après lecture, referme la correction et refais le calcul avant de passer au suivant.';};
 root.querySelector('.practice-next').onclick=()=>{index=(index+1)%items.length;draw();answer.focus();};draw();
}

const readings={
 usuelles:
 h('Une règle sert à dériver une famille de fonctions',
 'Le calcul par limite reste la définition. Pour les fonctions usuelles, on peut établir cette limite une fois, puis réutiliser le résultat. Tu dois pouvoir reconnaître la famille de l’expression, appliquer sa règle et évaluer le résultat au point demandé.',
 'La dérivée de la constante c vaut zéro. Celle de x vaut un. Pour une puissance entière positive xⁿ, la règle est nxⁿ⁻¹. On multiplie par l’exposant puis on retire un à cet exposant.')
 +eq('(c)′ = 0     ·     (x)′ = 1     ·     (xⁿ)′ = nxⁿ⁻¹')
 +h('Pourquoi le carré donne 2x',
 'Dans (x+h)² = x²+2xh+h², le terme x² disparaît quand on soustrait la valeur de départ. Après division par h, il reste 2x+h. Sa limite vaut 2x. Pour le cube, le même développement donne 3x²+3xh+h² après division, puis 3x² à la limite.',
 'Pour calculer la dérivée de x³ au point 2, écris d’abord f′(x) = 3x². Remplace ensuite x par 2. Tu obtiens 12. Remplacer x par 2 dans f avant de dériver donnerait la constante 8 et ferait perdre toute information sur la pente.')
 +h('Les règles des autres fonctions',
 'exp(x) a pour dérivée exp(x). ln(x) a pour dérivée 1/x sur x > 0. La racine √x a pour dérivée 1/(2√x) sur x > 0. Elle est définie à zéro, mais sa pente y devient verticale et cette formule ne fournit pas un nombre fini.')
 +eq('(exp x)′ = exp x     ·     (ln x)′ = 1/x     ·     (√x)′ = 1/(2√x)')
 +p('Ces règles concernent directement l’entrée x. Pour exp(3x), le contenu de l’exponentielle change trois fois plus vite. La sous-leçon sur la composition expliquera le facteur supplémentaire.'),
 linearite:
 h('Dériver terme par terme',
 'Si deux quantités s’ajoutent, leur variation totale est la somme de leurs variations. Le quotient de différences se distribue sur la somme, donc la limite aussi lorsque les dérivées existent. Un coefficient constant multiplie la variation à chaque étape.')
 +eq('(f+g)′ = f′+g′     ·     (cf)′ = cf′')
 +h('Décomposer un polynôme',
 'Prenons f(x) = 3x²−2x+7. Le premier terme est trois fois un carré. Sa dérivée vaut trois fois 2x, soit 6x. Le deuxième terme est −2 fois l’identité, donc sa dérivée vaut −2. Le dernier est constant, donc sa dérivée vaut zéro.',
 'On rassemble les résultats pour obtenir f′(x) = 6x−2. En x = 2, cela donne 10. En x = 0, cela donne −2. Un même polynôme peut donc descendre dans une région et monter dans une autre.')
 +h('Les constantes demandent une attention particulière',
 'Dans 3x², le 3 multiplie une quantité qui varie. Dans x²+3, le 3 est ajouté indépendamment de x. Le premier donne un facteur 3 dans le gradient, le second donne une contribution nulle.',
 'Le facteur ½ de la perte quadratique utilise cette règle. Pour L(e) = e²/2, L′(e) = ½ × 2e = e. La pente est simplement l’erreur signée. Le facteur ½ simplifie donc le calcul tout en conservant le minimum.')
 +p('Cette règle évite aussi de différencier une somme de pertes d’un seul bloc. La dérivée d’une perte moyenne est la moyenne des dérivées individuelles.'),
 produitDerive:
 h('Deux facteurs qui changent ensemble',
 'Multiplier deux fonctions demande de tenir compte des deux variations. Si u et v changent de Δu et Δv, le produit devient uv+vΔu+uΔv+ΔuΔv. Après division par le déplacement d’entrée, le dernier terme devient négligeable dans la limite.')
 +eq('(uv)′ = u′v + uv′')
 +h('Conserver chaque facteur à sa place',
 'Pour F(x) = (x²+1)(x+2), pose u = x²+1 et v = x+2. Alors u′ = 2x et v′ = 1. Le premier morceau est 2x(x+2), le second (x²+1)×1. On additionne les deux.',
 'En x = 1, le premier facteur vaut 2 et le second 3. Leurs dérivées valent 2 et 1. La pente totale est 2×3+2×1 = 8. Multiplier simplement les dérivées donnerait 2 et oublierait l’effet des valeurs actuelles des facteurs.')
 +h('Vérifier par une autre écriture',
 'On peut développer F(x) = x³+2x²+x+2. La dérivation terme par terme donne 3x²+4x+1. En développant le résultat obtenu avec la règle du produit, on retrouve la même expression.',
 'Cette vérification est utile quand les deux méthodes sont accessibles. Pour x exp(x), développer en polynôme ne convient pas, mais la règle donne immédiatement exp(x)+x exp(x).'),
 quotient:
 h('Le dénominateur influence aussi la variation',
 'Pour un quotient u/v, il faut que v soit non nul au point étudié. On peut voir le quotient comme le produit de u et de 1/v. La dérivée de l’inverse produit un signe moins, car augmenter un dénominateur positif fait diminuer son inverse.')
 +eq('(u/v)′ = (u′v − uv′) / v²')
 +h('Calculer sans inverser l’ordre',
 'Pour F(x) = (x+1)/x, u = x+1, v = x, u′ = v′ = 1. Le numérateur devient 1×x−(x+1)×1 = −1. Le dénominateur est x². La dérivée vaut donc −1/x² pour x non nul.',
 'On peut vérifier en écrivant F(x) = 1+1/x. La constante ne change pas. Quand x positif augmente, 1/x diminue, ce qui explique le signe négatif. En x = 2, la pente vaut −0,25.')
 +h('Examiner le domaine avant de remplacer x',
 'Une formule dérivée ne permet pas de franchir une valeur interdite de la fonction initiale. En zéro, (x+1)/x reste indéfini. Dans d’autres expressions, une simplification algébrique peut masquer un trou du domaine initial.',
 'Dans une probabilité normalisée, le dénominateur varie avec les scores. C’est pourquoi dériver un quotient de probabilités demande de prendre aussi sa variation en compte.'),
 composition:
 h('Reconnaître les couches d’un calcul',
 'Les parenthèses font apparaître les fonctions composées. Dans (3x+1)², l’intérieur calcule 3x+1 et l’extérieur élève au carré. Dans ln(2x+1), l’intérieur est affine et l’extérieur est un logarithme. La dérivée de l’extérieur doit être évaluée sur la valeur produite par l’intérieur.')
 +eq('(f ∘ u)′(x) = f′(u(x))u′(x)')
 +h('Exemple complet avec une puissance',
 'Pour F(x) = (3x+1)², pose u = 3x+1. La dérivée extérieure est 2u. En réintroduisant u(x), elle devient 2(3x+1). La dérivée intérieure vaut 3. Leur produit donne 6(3x+1).',
 'En x = 1, u vaut 4 et F vaut 16. La pente vaut 24. Ces nombres apparaissent à trois étapes distinctes. Les écrire séparément permet d’éviter de confondre une valeur avec une sensibilité.')
 +h('Exemple complet avec le logarithme',
 'Pour F(x) = ln(2x+1), l’extérieur a une dérivée 1/u et l’intérieur a une dérivée 2. On obtient 2/(2x+1). Le domaine impose 2x+1 > 0, donc x > −½.',
 'La même méthode donne exp(−x²) × (−2x) pour la dérivée de exp(−x²). Le signe moins vient de l’intérieur. On peut composer autant d’étapes que nécessaire en gardant la valeur et la pente locale de chacune.'),
 calculPartiel:
 h('Faire le calcul après avoir choisi la variable',
 'La leçon précédente introduisait les coupes d’une surface. On va maintenant pratiquer leurs dérivées. Pour L(w,b)=½(2w+b−4)², entoure d’abord la variable demandée. Tous les autres paramètres sont gardés fixes.',
 'Selon w, l’intérieur 2w+b−4 a une dérivée de 2. Selon b, sa dérivée vaut 1. Le demi-carré apporte le même facteur d’erreur dans les deux cas. Il faut calculer la dépendance avant de remplacer les paramètres par des nombres.')
 +eq('∂L/∂w = 2(2w+b−4)     ·     ∂L/∂b = 2w+b−4')
 +h('Contrôler chaque coupe séparément',
 'Au point w=1 et b=0, l’erreur vaut −2. Les deux sensibilités valent donc −4 et −2. Pour contrôler le premier calcul, laisse b à zéro et perturbe seulement w. Pour le second, laisse w à un et perturbe seulement b.',
 'Si une contrainte supplémentaire impose b=w², un déplacement de w change aussi b. La fonction L(w,w²) demande une dérivée totale qui additionne les contributions des deux chemins. Les dérivées partielles correspondent au calcul où une seule coordonnée varie.'),
 bilanDerive:
 h('Une méthode pour aborder une expression nouvelle',
 'Commence par préciser la variable et le domaine. Repère ensuite l’opération extérieure. Une somme appelle la linéarité, un produit appelle la règle du produit, un quotient appelle sa règle, une fonction appliquée à une expression appelle la chaîne.',
 'Nomme les sous-expressions pour alléger le calcul. Calcule leurs dérivées avant de les recombiner. Écris ensuite la dérivée comme fonction, puis remplace la variable par la valeur demandée. Ce dernier ordre conserve la dépendance dont la dérivée a besoin.')
 +h('Retrouver la formule utilisée par le modèle',
 'Pour L(w) = ½(2w−4)², l’extérieur est un demi-carré. Pose e = 2w−4. La pente de L selon e vaut e. Celle de e selon w vaut 2. Leur produit donne 2(2w−4).',
 'En généralisant l’entrée 2 en x et la cible 4 en y, on obtient L(w) = ½(wx−y)² et L′(w) = (wx−y)x. Les observations x et y sont fixes pendant ce calcul. Le produit erreur × entrée est donc une conséquence des opérations du modèle.')
 +h('Contrôler le résultat',
 'Une vérification numérique compare [L(w+h)−L(w−h)]/(2h) à la dérivée annoncée. Prends h petit, par exemple 0,0001, sans le rendre trop proche de la précision de la machine. Une erreur de signe ou un facteur oublié apparaît souvent immédiatement.',
 'Vérifie aussi le sens. Si le modèle sous-estime une cible positive avec une entrée positive, augmenter w rapproche la prédiction de la cible. La pente de la perte doit alors être négative. Soustraire cette pente augmente le poids.')
};
export const calculusLessons=Object.fromEntries([
 ['usuelles','Les premières règles de dérivation'],
 ['linearite','Dériver une somme et un coefficient'],
 ['produitDerive','Dériver un produit'],
 ['quotient','Dériver un quotient'],
 ['composition','Dériver une fonction composée'],
 ['calculPartiel','Calculer selon un paramètre fixé'],
 ['bilanDerive','Calculer seul une dérivée de perte']
].map(([key,title])=>[key,{title,symbol:({usuelles:'Dérivées usuelles',linearite:'(cf+g)′ = cf′+g′',produitDerive:'(uv)′ = u′v+uv′',quotient:'(u/v)′ = (u′v−uv′)/v²',composition:'(f∘u)′ = (f′∘u)u′',calculPartiel:'∂L/∂w',bilanDerive:'L′(w) = (wx−y)x'})[key],intro:'',formula:'',why:'',task:'Résous chaque calcul avant de consulter sa correction. Cherche d’abord la dérivée comme fonction, puis sa valeur au point demandé.',answer:'Reprends une question après avoir refermé la solution et vérifie que tu peux reconstruire les étapes.',reading:readings[key],experiment:root=>derivativePractice(root,key)}]));
