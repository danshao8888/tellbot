const { match } = require('./model.js');

function rng(seed) {
  return () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 2**32);
}

const random = rng(24);
const cases = {
  'Always rock': () => 0,
  'Cycle': n => n % 3,
  'Reverse halfway': n => n < 500 ? n % 3 : 2 - n % 3,
  'Uniform random': () => Math.floor(random()*3)
};

for (const [name,policy] of Object.entries(cases)) {
  const game = match(rng(17), Infinity);
  let loss = 0;
  for (let n = 0; n < 1000; n++) {
    const player = policy(n);
    const r = game.play(player);
    loss -= Math.log(r.probabilities[player]);
  }
  const [lost,won] = game.score;
  console.log(name.padEnd(18), 'bot W/D/L', won, 1000-won-lost, lost, 'mean log loss', (loss/1000).toFixed(3));
}
