// The first index is a row (y), the second is a column (x).
const side = 7;
function grid(size, sample) {
  return Array.from({length: size}, (_, y) => Array.from({length: size}, (_, x) => sample(x, y)));
}

function stripe(direction, position, contrast = 1, noise = 0, seed = 0) {
  return grid(side, (x, y) => {
    const signal = (direction === 'vertical' ? x : y) === position ? contrast : 0;
    const texture = ((37*x + 19*y + 7*x*y + seed*11) % 17) / 16;
    return signal + noise * texture;
  });
}

// Valid cross-correlation: top-left corner at (x,y), stride 1, no padding.
function responseAt(image, kernel, x, y) {
  let total = 0;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      total += image[y + row][x + col] * kernel[row][col];
    }
  }
  return total;
}

const horizontalChange = grid(3, x => (x-1)/3);
const verticalChange = grid(3, (_, y) => (y-1)/3);
const kernels = {dx: horizontalChange, dy: verticalChange, mean: grid(3, () => 1/9)};

function mapOf(image, kernel) {
  return grid(image.length - 2, (x, y) => responseAt(image, kernel, x, y));
}

const fmt = value => new Intl.NumberFormat('fr-FR', {maximumFractionDigits: 3}).format(Math.abs(value)<1e-10?0:value);
const svg = (size, cells) => '<svg viewBox="0 0 '+size+' '+size+'" aria-hidden="true">'+cells+'</svg>';
function tileMap(values, color, outline) {
  const size=values.length;
  const cells=values.flatMap((row,y)=>row.map((v,x)=>'<rect x="'+(x+.035)+'" y="'+(y+.035)+'" width=".93" height=".93" rx=".06" fill="'+color(v)+'"/>'));
  if(outline) cells.push('<rect x="'+(outline.x+.05)+'" y="'+(outline.y+.05)+'" width="'+(outline.size-.1)+'" height="'+(outline.size-.1)+'" fill="none" stroke="#dc8215" stroke-width=".14"/>');
  return svg(size,cells.join(''));
}
const gray = v => 'rgb('+[0,1,2].map(()=>Math.round(30+214*v)).join(',')+')';
function signed(v) {
  const base=[239,243,235], end=v<0?[129,76,145]:[36,115,85];
  return 'rgb('+base.map((c,i)=>Math.round(c+(end[i]-c)*Math.min(1,Math.abs(v)))).join(',')+')';
}
const figure = (title, drawing) => '<figure>'+drawing+'<figcaption>'+title+'</figcaption></figure>';
const select = (name,title,options) => '<label>'+title+'<select name="'+name+'">'+options.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';
const range = (name,title,max,start,min=0) => '<label>'+title+' <output></output><input name="'+name+'" type="range" min="'+min+'" max="'+max+'" value="'+start+'"></label>';
function ranges(root) {
  root.querySelectorAll('input[type="range"]').forEach(el=>{el.previousElementSibling.textContent=el.value;});
}
function codeBlock(root, ...functions) {
  const details=document.createElement('details');
  details.className='lesson-check';
  details.innerHTML='<summary>Sous le capot · fonctions exécutées</summary><pre><code></code></pre>';
  details.querySelector('code').textContent=functions.map(fn=>fn.toString()).join('\n\n');
  root.append(details);
}

export function pixels(root) {
  root.innerHTML='<div class="studio-tools vision-tools">'+range('red','Rouge',255,255)+range('green','Vert',255,128)+range('blue','Bleu',255,0)+'</div><div class="pixel-readout"><span></span><p class="live-calculation"></p></div>';
  function draw(){
    ranges(root);
    const rgb=Array.from(root.querySelectorAll('input'),e=>Number(e.value));
    root.querySelector('.pixel-readout span').style.backgroundColor='rgb('+rgb.join(',')+')';
    root.querySelector('p').textContent='Valeurs stockées ('+rgb.join(' ; ')+') · entrées divisées par 255 ('+rgb.map(n=>fmt(n/255)).join(' ; ')+')';
  }
  root.oninput=draw;draw();
}

export function filterBench(root) {
  root.innerHTML='<div class="studio-tools vision-tools">'+select('axis','Motif',[['vertical','Trait vertical'],['horizontal','Trait horizontal']])+select('kernel','Noyau',[['dx','Variation selon x'],['dy','Variation selon y'],['mean','Moyenne locale']])+range('position','Position du trait',5,3,1)+range('x','Colonne de sortie x',4,1)+range('y','Ligne de sortie y',4,2)+'</div><div class="diagram-pair vision-pair"></div><p class="live-calculation"></p><div class="vision-sum"></div>';
  function draw() {
    ranges(root);
    const val=name=>root.querySelector('[name="'+name+'"]').value;
    const x=+val('x'), y=+val('y');
    const image=stripe(val('axis'),+val('position'));
    const kernel=kernels[val('kernel')], response=mapOf(image,kernel);
    root.querySelector('.diagram-pair').innerHTML=figure('Image 7 × 7 · fenêtre utilisée en orange',tileMap(image,gray,{x,y,size:3}))+figure('Réponse 5 × 5 · violet négatif, vert positif',tileMap(response,signed,{x,y,size:1}));
    const divisor=val('kernel')==='mean'?9:3;
    root.querySelector('.live-calculation').textContent='Case ('+x+', '+y+') · somme des neuf produits = '+fmt(response[y][x]);
    const terms=kernel.map((row,j)=>row.map((w,i)=>Math.round(w*divisor)+' × '+image[y+j][x+i]).join(' + '));
    root.querySelector('.vision-sum').textContent='Détail ligne par ligne · [ ('+terms.join(') + (')+') ] / '+divisor;
  }
  root.oninput=draw;draw();codeBlock(root,responseAt,mapOf);
}

function features(image) {
  function strength(kernel) {
    const values=mapOf(image,kernel).flat();
    return values.reduce((sum,value)=>sum+Math.abs(value),0)/values.length;
  }
  return [strength(horizontalChange),strength(verticalChange)];
}

// The label 1 denotes a vertical stripe. Start with two zero weights.
function probability(weights, input) {
  return 1/(1+Math.exp(-(weights[0]*input[0]+weights[1]*input[1])));
}
function trainEpoch(weights, examples) {
  const gradient=[0,0];
  for (const {input,label} of examples) {
    const error=probability(weights,input)-label;
    gradient[0]+=error*input[0];
    gradient[1]+=error*input[1];
  }
  return weights.map((weight,i)=>weight-2*gradient[i]/examples.length);
}
function samples(positions,contrast,noise,seed) {
  return positions.flatMap(pos=>[0,1].map(label=>({
    label,input:features(stripe(label?'vertical':'horizontal',pos,contrast,noise,seed+pos+label))
  })));
}
export function classifier(root) {
  const training=samples([2,4],1,0,0), test=samples([1,3,5],.78,.18,4);
  let weights=[0,0],epochs=0;
  root.innerHTML='<div class="studio-tools vision-tools">'+select('axis','Image à classer',[['vertical','Trait vertical'],['horizontal','Trait horizontal']])+range('position','Position du trait',5,3,1)+'</div><div class="button-row"><button class="primary" data-train>Entraîner 10 époques</button><button class="soft" data-reset>Réinitialiser</button></div><div class="diagram-pair vision-pair"></div><p class="live-calculation"></p><p data-score></p>';
  function draw() {
    ranges(root);
    const axis=root.querySelector('select').value;
    const image=stripe(axis,+root.querySelector('input').value,.78,.18,8);
    const [ex,ey]=features(image);
    const prob=probability(weights,[ex,ey]);
    const accuracy=data=>data.filter(s=>Number(probability(weights,s.input)>=.5)===s.label).length+' / '+data.length;
    root.querySelector('.diagram-pair').innerHTML=figure('Entrée · trait avec texture',tileMap(image,gray))+figure('Intensité des variations selon x',tileMap(mapOf(image,horizontalChange).map(row=>row.map(Math.abs)),signed));
    root.querySelector('.live-calculation').textContent='eₓ = '+fmt(ex)+' · eᵧ = '+fmt(ey)+' · poids ('+weights.map(fmt).join(' ; ')+') · P(vertical) = '+fmt(prob);
    root.querySelector('[data-score]').textContent=epochs+' époques · entraînement '+accuracy(training)+' · test sur six autres images '+accuracy(test)+' · à égalité, la décision est « vertical ».';
  }
  root.querySelector('[data-train]').onclick=()=>{for(let i=0;i<10;i++)weights=trainEpoch(weights,training);epochs+=10;draw();};
  root.querySelector('[data-reset]').onclick=()=>{weights=[0,0];epochs=0;draw();};
  root.oninput=draw;draw();codeBlock(root,features,probability,trainEpoch);
}

export function masks(root) {
  root.innerHTML='<div class="studio-tools vision-tools">'+range('shift','Décalage horizontal',4,0)+'</div><div class="diagram-pair vision-pair"></div><p class="live-calculation"></p>';
  function draw() {
    ranges(root);
    const shift=+root.querySelector('input').value;
    let intersection=0,union=0;
    const image=grid(7,(x,y)=>{
      const truth=x<3&&y>=2&&y<=4;
      const prediction=x>=shift&&x<shift+3&&y>=2&&y<=4;
      if(truth&&prediction)intersection++;
      if(truth||prediction)union++;
      return Number(truth)+2*Number(prediction);
    });
    root.querySelector('.diagram-pair').innerHTML=figure('Annotation seule · 9 pixels',tileMap(image,v=>v%2?'#735987':'#e7ece5'))+figure('Violet · manqué / orange · en trop / vert · commun',tileMap(image,v=>['#e7ece5','#735987','#d99b48','#3a8168'][v]));
    root.querySelector('.live-calculation').textContent='Intersection '+intersection+' pixels · union '+union+' pixels · IoU = '+intersection+' / '+union+' = '+fmt(intersection/union);
  }
  root.oninput=draw;draw();
}

export function visionArt() {
  const image=stripe('vertical',3);
  return '<svg viewBox="0 0 295 130" aria-hidden="true"><g transform="translate(30 12) scale(0.82)"><svg width="124" height="124">'+tileMap(image,gray)+'</svg></g><path d="M142 63h22m-5-5 5 5-5 5" fill="none" stroke="#72a58c" stroke-width="2"/><g transform="translate(176 22)"><svg width="84" height="84">'+tileMap(mapOf(image,horizontalChange),signed)+'</svg></g></svg>';
}
