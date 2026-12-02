// Pixel centres are sampled in the source image, including for label masks.
const inputWidth=12, inputHeight=6, outputSide=8;
function resample(source, mode, mirror=false) {
  const scale=mode==='pad'?Math.min(outputSide/inputWidth,outputSide/inputHeight):Math.max(outputSide/inputWidth,outputSide/inputHeight);
  const sx=mode==='stretch'?outputSide/inputWidth:scale;
  const sy=mode==='stretch'?outputSide/inputHeight:scale;
  const left=(outputSide-inputWidth*sx)/2, top=(outputSide-inputHeight*sy)/2;
  return Array.from({length:outputSide},(_,y)=>Array.from({length:outputSide},(_,x)=>{
    const destX=mirror?outputSide-1-x:x;
    const sourceX=Math.floor((destX+.5-left)/sx);
    const sourceY=Math.floor((y+.5-top)/sy);
    return source[sourceY]?.[sourceX]??null;
  }));
}
function picture(rows,mask){
  const cells=rows.flatMap((row,y)=>row.map((v,x)=>{
    const fill=v===null?'#d7e1d8':v?'#e1ba76':'#36594c';
    const mark=mask?.[y][x]?'<circle cx="'+(x+.5)+'" cy="'+(y+.5)+'" r=".17" fill="#783851"/>':'';
    return '<rect x="'+(x+.025)+'" y="'+(y+.025)+'" width=".95" height=".95" rx=".06" fill="'+fill+'"/>'+mark;
  }));
  return '<svg viewBox="0 0 '+rows[0].length+' '+rows.length+'" aria-hidden="true">'+cells.join('')+'</svg>';
}
export function geometry(root) {
  const source=Array.from({length:inputHeight},(_,y)=>Array.from({length:inputWidth},(_,x)=>Number(x>=2&&x<6&&y>=1&&y<5)));
  root.innerHTML=`<div class="studio-tools vision-tools"><label>Passage du rectangle au carré<select name="mode"><option value="pad">Conserver les proportions et compléter</option><option value="stretch">Étirer chaque axe</option><option value="crop">Remplir puis recadrer au centre</option></select></label></div>
  <div class="button-row"><label><input type="checkbox" name="mirror"> Miroir horizontal</label><label><input type="checkbox" name="align" checked> Appliquer aussi le miroir au masque</label></div>
  <div class="diagram-pair vision-pair"></div><p class="live-calculation"></p><details class="lesson-check"><summary>Sous le capot · rééchantillonnage au plus proche</summary><pre><code></code></pre></details>`;
  root.querySelector('code').textContent=resample.toString();
  function draw(){
    const mode=root.querySelector('select').value;
    const mirror=root.querySelector('[name=mirror]').checked,align=root.querySelector('[name=align]').checked;
    const image=resample(source,mode,mirror), labels=resample(source,mode,mirror&&align);
    root.querySelector('.diagram-pair').innerHTML='<figure>'+picture(source,null)+'<figcaption>Image source · 12 × 6, pièce carrée en ocre</figcaption></figure><figure>'+picture(image,labels)+'<figcaption>Entrée du modèle · 8 × 8, annotation en points bordeaux</figcaption></figure>';
    const positions=image.flatMap((row,y)=>row.flatMap((v,x)=>v?[{x,y}]:[]));
    const mismatches=image.flat().filter((v,i)=>Boolean(v)!==Boolean(labels.flat()[i])).length;
    root.querySelector('.live-calculation').textContent='Pièce après transformation · '+new Set(positions.map(p=>p.x)).size+' colonnes × '+new Set(positions.map(p=>p.y)).size+' lignes. Remplissage · '+image.flat().filter(v=>v===null).length+' pixels. Désaccord image / masque · '+mismatches+' pixels.';
  }
  root.oninput=draw;draw();
}
export const preparation={
  format:{
    title:'Préparer une image à la taille du modèle',symbol:'(H, W, C) · échelle et cadrage',
    reading:`<p class="lead">Avant la première prédiction, un fichier doit devenir un tableau de mesures organisé comme les entrées attendues par le modèle. Décoder une image JPEG restitue une grille. La préparation décide ensuite de son orientation, de sa taille, de ses canaux et de l’échelle numérique de leurs valeurs. Chacun de ces choix peut modifier le signal que l’on cherche à reconnaître.</p>
    <h2>Changer le nombre de pixels demande un choix spatial</h2><p>Un réseau entraîné avec des lots d’images carrées peut attendre une entrée 8 × 8. Face à une image 12 × 6, étirer les deux axes donne des facteurs 8/12 en largeur et 8/6 en hauteur. Un carré se transforme alors en rectangle. Pour garder les proportions, il faut une seule échelle pour les deux axes. La plus petite des deux permet de faire tenir toute l’image : on obtient 8 × 4, puis on ajoute deux lignes au-dessus et deux en dessous. La plus grande remplit le cadre, et oblige à couper des colonnes.</p>
    <h2>Quelle valeur donner à un nouveau pixel ?</h2><p>Pour chaque centre de pixel dans la destination, on retrouve sa position dans l’image source en défaisant le décalage puis la mise à l’échelle. Le plus proche voisin reprend la valeur du pixel source qui contient ce point. C’est lisible dans le lab et pratique pour un masque de classes. Pour une photo, l’interpolation bilinéaire combine quatre voisins pour des transitions plus douces. Avant une forte réduction, un filtrage peut être nécessaire : une rayure fine qui tombe entre les positions échantillonnées risque de disparaître.</p>
    <p>Pour inspecter une pièce industrielle, le rapport largeur/hauteur peut révéler un défaut. L’étirement fausserait cet indice. À l’inverse, un recadrage peut couper précisément le bord que l’on souhaite inspecter. La bonne transformation dépend de la cible. Une fois la convention choisie, conserve-la pour les images de validation et celles que l’utilisateur fournira.</p>`,
    task:'Compare les trois stratégies. Laquelle montre toute la pièce, conserve ses proportions à l’arrondi près et utilise 32 pixels de remplissage ?',
    answer:'L’option « Conserver les proportions et compléter » produit une zone utile de 8 × 4 dans le cadre 8 × 8. La grille entière est conservée à une résolution réduite. Les pixels de remplissage ne correspondent à aucune mesure du capteur.',experiment:geometry
  },
  augmenter:{
    title:'Augmenter les données sans déplacer la bonne réponse',symbol:'(image, cible) → (T(image), T(cible))',
    reading:`<p class="lead">Une augmentation crée une autre observation plausible à partir d’un exemple d’entraînement. C’est une hypothèse sur ce que le système devra reconnaître demain. Avant de choisir une transformation T, décide ce qu’elle devrait changer dans la réponse attendue.</p>
    <h2>Quand la cible suit l’image</h2><p>Une photo de vis reste une photo de vis après un miroir si la tâche consiste seulement à identifier le type d’objet et que sa latéralité n’a aucune importance. Son étiquette de classe peut alors rester identique. Pour la segmentation, l’étiquette est un masque attaché aux positions. Quand le miroir déplace un pixel vers la colonne W − 1 − x, sa classe doit subir exactement le même déplacement. Pour une boîte, on transforme aussi ses coordonnées. Une lettre ou une flèche directionnelle illustre une limite de l’hypothèse : le miroir peut changer le sens de la classe elle-même.</p>
    <h2>Suivre une pièce sur une grille</h2><p>Sur une image large de huit pixels, le miroir envoie la colonne 1 sur la colonne 6, et la colonne 2 sur la colonne 5. Si on conserve le vieux masque, on demande au modèle de détecter la pièce là où l’image montre du fond. Le lab compte tous les pixels où l’annotation contredit l’objet visible. Remettre le masque en face de la pièce rétablit une paire utilisable pour apprendre.</p>
    <h2>À quel moment séparer les observations ?</h2><p>Réserve les originaux de validation et de test avant de générer les variantes d’entraînement. Sinon, deux vues presque identiques de la même pièce peuvent tomber des deux côtés et donner l’illusion d’une bonne généralisation. Si la préparation centre les canaux par une moyenne calculée sur les photos, estime-la sur le lot d’entraînement puis réutilise-la telle quelle. Ce principe vaut aussi pour les tables de mesures. Tu peux <a href="#data/manquantes">le tester sur une médiane apprise à partir d’un historique</a>. Retrouve-le dans <a href="#ml/fuite">la leçon sur les fuites de données</a> et <a href="#ml/standardiser">la standardisation</a>.</p>`,
    task:'Active le miroir, puis retire le miroir du masque seul. Repère où le modèle recevrait un faux exemple de fond. Rétablis l’alignement et vérifie le désaccord.',
    answer:'Le vieux masque étiquette encore l’ancien emplacement. Les nouveaux pixels de la pièce seraient présentés comme du fond. En appliquant la même transformation aux deux tableaux, le désaccord revient à zéro.',experiment:geometry
  }
};
