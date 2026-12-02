# Campus ML

Campus pédagogique en français pour explorer les fondations et les domaines d’application du machine learning. L’accueil reprend l’interface de RLClassroom.

- **MathClassroom** permet de manipuler les dérivées partielles sur une surface de perte en 3D et sa coupe en 2D, la tangente de tanh, la règle de la chaîne, les espérances et le clipping de PPO.
- **MLClassroom** relie la régression au choix de complexité d’un modèle avec des mesures distinctes pour l’ajustement et la validation.
- **NeuralClassroom** montre les représentations d’un petit réseau pendant son entraînement sur deux demi-lunes.
- **RLClassroom** conserve ses leçons, ses jeux et ses notebooks. Depuis une leçon, déplie la formule pour lire l’explication et ouvrir MathClassroom. Le bouton de reprise retrouve la leçon et ses réglages dans le même onglet.

- **VisionClassroom** relie les pixels, le calcul d’un filtre, la classification et la segmentation. Les labs permettent d’inspecter les neuf produits d’une fenêtre, d’entraîner un lecteur de traits et de mesurer le recouvrement de deux masques.

- **TimeSeriesClassroom** suit une station de vélos jour après jour. Les cours et le notebook comparent des prévisions saisonnières à un modèle ajusté sur le passé puis évalué à plusieurs horizons.

- **LanguageClassroom** permet d’ajuster une table de bigrammes sur ses propres phrases, de suivre le lissage et d’inspecter un calcul d’attention causale.

- **DataClassroom** suit des tickets bruts jusqu’au vecteur numérique, avec audit des unités et des doublons, imputation et encodage des catégories.

Depuis l’accueil, **Ouvrir le guide du campus** relie les fondations aux trois domaines d’application. Le schéma de **NeuralClassroom** permet de suivre une prédiction dans un réseau à trois entrées, quatre neurones cachés et deux scores.

Les liens directs vers les anciens cours continuent à fonctionner. La progression RL déjà enregistrée est incluse dans celle du campus.

## Ouvrir l’app

Sur macOS, double-clique sur **Ouvrir Campus ML.command** dans le Finder. Le lanceur utilise Python 3, démarre le serveur et ouvre le navigateur. Garde sa fenêtre de terminal ouverte pendant la session.

Depuis un terminal avec Python 3, tu peux aussi lancer le serveur depuis ce dossier.

```sh
python3 -m http.server 8472 --bind 127.0.0.1 --directory classroom/dist
```

Ouvre [Campus ML sur localhost](http://127.0.0.1:8472). Les fichiers sont servis directement, sans compilation ni dépendances JavaScript. Le navigateur effectue tous les calculs.

## Publication sur GitHub Pages

Chaque push sur `main` publie `classroom/dist` avec GitHub Actions. Dans les paramètres du dépôt, sous **Pages → Build and deployment**, sélectionne **GitHub Actions** comme source.

## Expériences du laboratoire RL

Les quatre onglets fonctionnent entièrement dans le navigateur. Le livreur peut avancer pas à pas ou en lecture animée, avec pause en quittant l’onglet. Les calculs accélérés sont limités à 100 tirages, 500 déplacements ou 25 balayages par clic.

- **Paddle RL** entraîne un réseau et permet de rejouer une décision.
- **Trois bornes** permet de jouer à la main ou de comparer ε-greedy à UCB1 avec les mêmes suites de gains.
- **Robot livreur** apprend une table avec Q-learning ou SARSA dans un entrepôt de 24 cases.
- **Planificateur** calcule les valeurs sur ce même terrain avec un modèle de glissade réglable. Les deux expériences de navigation proposent un trajet de test à graine fixe.

Les leçons associées se trouvent dans **Parcours**. Le [moteur tabulaire](classroom/dist/tabular.mjs) contient les tirages, les transitions, les mises à jour et les balayages affichés sous le capot.

## Suivre une décision du jeu

1. Dans **Laboratoire**, lance la lecture, puis clique sur **Inspecter cet état** pendant la chute de la balle.
2. Repère les trois valeurs Q et l’action sélectionnée. Lance une session de 200 épisodes. Les connexions et les valeurs affichées évoluent pour la même observation.
3. Clique sur **Rejouer cet état** pour voir l’agent agir. L’onglet **Sous le capot** affiche la fonction effectivement exécutée et les chiffres de la dernière transition terminale.
4. Le parcours **La boucle du RL** explique la cible et l’erreur temporelle. **De la politique à PPO** introduit une autre manière de choisir et d’améliorer les actions.

Les poids du modèle restent en mémoire pendant la navigation. Recharger la page redémarre le modèle. La progression des leçons est conservée dans le stockage local du navigateur. Les deux notebooks du catalogue se téléchargent au format Jupyter et utilisent Python 3 et sa bibliothèque standard.

## Lire le moteur

Le fichier [agent.mjs](classroom/dist/agent.mjs) contient le jeu, la propagation avant, le choix d’action, le semi-gradient de Q-learning et l’évaluation reproductible. Chaque épisode comporte huit décisions. Le réseau utilise quatre observations, huit neurones cachés et trois valeurs de sortie. L’entraînement s’arrête en quittant le laboratoire ou en masquant l’onglet.

## Parcours et ressources du campus

Chaque classroom propose ses onglets Parcours, Laboratoires et Notebooks. MathClassroom regroupe les fonctions, l’analyse, l’algèbre linéaire et les probabilités dans les catégories de maths pures, puis leurs applications en ML. Les mots soulignés ouvrent une notion liée et proposent un retour au cours avec ses réglages.

Les fondations comprennent 30 leçons de maths, 10 leçons ML et 8 leçons sur les réseaux. Les laboratoires offrent quatre expériences mathématiques, trois expériences ML et quatre expériences de réseaux. Six nouveaux notebooks Python guidés complètent les deux notebooks RL.

Le dépôt Git local conserve des étapes de travail. Utilise `git log --oneline` pour retrouver les versions enregistrées.
