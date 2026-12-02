// Un échange dure huit pas. La balle descend vers la raquette.
export const actions = ['Gauche', 'Rester', 'Droite'];
export const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function serve(random) {
  return {x: 0.1 + random() * 0.8, y: 0, dx: (random() - 0.5) * 0.075, paddle: 0.5};
}
export function observe(s) {
  return [(s.x - s.paddle) * 2, s.y * 2 - 1, s.dx / 0.04, s.paddle * 2 - 1];
}
export function step(state, action) {
  const paddle = clamp(state.paddle + (action - 1) * 0.085, 0.09, 0.91);
  let x = state.x + state.dx;
  let dx = state.dx;
  if (x < 0 || x > 1) {
    x = x < 0 ? -x : 2 - x;
    dx = -dx;
  }
  const next = {x, dx, y: state.y + 0.125, paddle};
  const done = next.y >= 1;
  const caught = Math.abs(x - paddle) <= 0.12;
  // Le signal dense indique si ce mouvement rapproche la raquette de la balle.
  const approach = Math.abs(x - state.paddle) - Math.abs(x - paddle);
  const reward = done ? (caught ? 1 : -1) : 1.5 * approach;
  return {next, reward, done, caught: done && caught};
}
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
export function createModel(random) {
  const weights = (rows, cols) => Array.from({length: rows}, () => Array.from({length: cols}, () => (random() - 0.5) * 0.8));
  return {w1: weights(8, 4), b1: Array(8).fill(0), w2: weights(3, 8), b2: Array(3).fill(0)};
}
export function predict(model, inputs) {
  const hidden = model.w1.map((row, i) => Math.tanh(dot(row, inputs) + model.b1[i]));
  const q = model.w2.map((row, i) => dot(row, hidden) + model.b2[i]);
  return {hidden, q};
}
export function greedy(q) { return q.indexOf(Math.max(...q)); }
export function learn(model, inputs, action, reward, nextInputs, done, rate = 0.018) {
  const {hidden, q} = predict(model, inputs);
  const future = done ? 0 : Math.max(...predict(model, nextInputs).q);
  const target = reward + 0.9 * future;
  const error = target - q[action];
  // Semi-gradient : la cible reste fixe pendant cette mise à jour.
  for (let h = 0; h < hidden.length; h++) {
    const gradient = error * model.w2[action][h] * (1 - hidden[h] ** 2);
    for (let j = 0; j < inputs.length; j++) {
      model.w1[h][j] += rate * gradient * inputs[j];
    }
    model.b1[h] += rate * gradient;
    model.w2[action][h] += rate * error * hidden[h];
  }
  model.b2[action] += rate * error;
  return {target, error, q, future, loss: error ** 2 / 2};
}
export function trainEpisode(model, random, epsilon, rate) {
  let state = serve(random);
  while (true) {
    const inputs = observe(state);
    const action = random() < epsilon ? Math.floor(random() * 3) : greedy(predict(model, inputs).q);
    const {next, done, caught, reward} = step(state, action);
    const update = learn(model, inputs, action, reward, observe(next), done, rate);
    if (done) return {state, inputs, action, reward, caught, ...update};
    state = next;
  }
}
export function evaluate(model) {
  // Mêmes services, sans exploration ni gradient, à chaque évaluation.
  const random = seeded(739);
  let hits = 0;
  for (let i = 0; i < 64; i++) {
    let state = serve(random);
    while (true) {
      const result = step(state, greedy(predict(model, observe(state)).q));
      if (result.done) { hits += Number(result.caught); break; }
      state = result.next;
    }
  }
  return hits / 64;
}
