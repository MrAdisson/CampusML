// Les expériences utilisent des générateurs locaux pour rejouer les mêmes tirages.
import {seeded} from './agent.mjs';

export const rates = [0.35, 0.65, 0.50];
export function newBandit(){
  return {
    counts: [0, 0, 0], means: [0, 0, 0], wins: 0, turns: 0, regret: 0, last: null,
    random: seeded(27), reels: rates.map((_, i) => seeded(1483 + i * 6121))
  };
}
function argmax(values, random){
  const best = Math.max(...values);
  const ties = values.map((value, i) => value === best ? i : -1).filter(i => i >= 0);
  return ties[Math.floor(random() * ties.length)];
}
export function ucbScore(mean, visits, turns){
  if (visits === 0) return Infinity;
  return mean + Math.sqrt(2 * Math.log(turns) / visits);
}
export function chooseArm(game, strategy, epsilon){
  if (strategy === 'ucb'){
    const scores = game.means.map((mean, arm) => ucbScore(mean, game.counts[arm], game.turns));
    return argmax(scores, game.random);
  }
  if (game.random() < epsilon) return Math.floor(game.random() * rates.length);
  return argmax(game.means, game.random);
}
export function pull(game, arm){
  const reward = Number(game.reels[arm]() < rates[arm]);
  const before = game.means[arm];
  const count = ++game.counts[arm];
  game.means[arm] += (reward - before) / count;
  game.turns++;
  game.wins += reward;
  game.regret += Math.max(...rates) - rates[arm];
  game.last = {arm, reward, before, count, after: game.means[arm]};
}

export const width = 6, height = 4, size = width * height;
export const start = 18, goal = 23;
export const directions = ['Nord', 'Est', 'Sud', 'Ouest'];
export const arrows = ['↑', '→', '↓', '←'];
const offsets = [[0,-1],[1,0],[0,1],[-1,0]];
export const gamma = 0.9;
export function isPit(cell){ return cell > start && cell < goal; }
export function terminal(cell){ return cell === goal || isPit(cell); }
function move(cell, action){
  const [dx,dy] = offsets[action];
  const x = cell % width + dx, y = Math.floor(cell / width) + dy;
  if (x < 0 || x >= width || y < 0 || y >= height) return cell;
  return y * width + x;
}
// Le modèle donne toutes les issues d'une commande, y compris les chocs contre un bord.
export function outcomes(cell, action, slip){
  if (terminal(cell)) return [{next:cell, probability:1, reward:0}];
  const choices = [[action,1-slip],[(action+1)%4,slip/2],[(action+3)%4,slip/2]];
  return choices.filter(([,p])=>p>0).map(([direction,probability])=>{
    const next = move(cell,direction);
    const reward = next === goal ? 1 : isPit(next) ? -1 : -0.02;
    return {next,probability,reward,direction};
  });
}
function sampleOutcome(options, random){
  let draw = random();
  for (const option of options){
    draw -= option.probability;
    if (draw <= 0) return option;
  }
  return options[options.length-1];
}
function chooseMove(row, epsilon, random){
  const best = Math.max(...row);
  const preferred = directions.map((_,i)=>i).filter(i=>row[i]===best);
  const exploring = epsilon > 0 && random() < epsilon;
  const action = exploring ? Math.floor(random()*4) : preferred[Math.floor(random()*preferred.length)];
  return {action,preferred,exploring};
}
export function newCourier(){
  return {
    table: Array.from({length:size},()=>[0,0,0,0]), visits: Array(size).fill(0),
    random:seeded(245), cell:start, action:null, steps:0, episodes:0, wins:0, last:null
  };
}
export function courierStep(game, method, epsilon, slip){
  const cell = game.cell;
  const decision = game.action ?? chooseMove(game.table[cell],epsilon,game.random);
  const {action} = decision;
  const {next,reward,direction} = sampleOutcome(outcomes(cell,action,slip),game.random);
  const finished = terminal(next);
  const nextDecision = finished ? null : chooseMove(game.table[next],epsilon,game.random);
  const nextAction = nextDecision?.action ?? null;
  const future = finished ? 0 : method === 'sarsa' ? game.table[next][nextAction] : Math.max(...game.table[next]);
  const target = reward + gamma * future;
  const before = game.table[cell][action];
  game.table[cell][action] += 0.3 * (target - before);
  game.visits[cell]++;
  game.steps++;
  game.last = {cell, ...decision, direction, next, reward, target, before, after:game.table[cell][action], nextAction};
  game.cell = next;
  game.action = nextDecision;
  if (finished){
    game.episodes++;
    game.wins += Number(next === goal);
    game.cell = start;
    game.action = null;
  }
}
// Une espérance pondère chaque issue possible par sa probabilité.
export function actionValue(values, cell, action, slip){
  return outcomes(cell,action,slip).reduce((sum,{next,probability,reward})=>{
    const future = terminal(next) ? 0 : values[next];
    return sum + probability * (reward + gamma * future);
  },0);
}
export function sweep(values, slip){
  // Toutes les cases lisent la même carte Vₖ pour produire Vₖ₊₁.
  return values.map((_,cell)=>{
    if (terminal(cell)) return 0;
    return Math.max(...directions.map((_,action)=>actionValue(values,cell,action,slip)));
  });
}

// Un trajet d'évaluation suit les commandes gloutonnes, sans mise à jour des valeurs.
export function trialStep(scores, cell, slip, random){
  const decision = chooseMove(scores(cell),0,random);
  const outcome = sampleOutcome(outcomes(cell,decision.action,slip),random);
  return {cell,...decision,...outcome};
}
export function testRoute(scores, slip){
  const random=seeded(9017);
  const path=[start];
  let cell=start;
  for(let i=0;i<80;i++){
    cell=trialStep(scores,cell,slip,random).next;
    path.push(cell);
    if(terminal(cell))break;
  }
  return path;
}
