const test = require('node:test');
const assert = require('node:assert/strict');
const { match, outcome, forecast, plan } = require('./model.js');

test('each move has a win, draw and loss', () => {
  for (const a of [0,1,2]) {
    assert.equal(outcome(a,a),0);
    assert.equal(outcome((a+1)%3,a),1);
    assert.equal(outcome(a,(a+1)%3),-1);
  }
});
test('the plan is fixed before input, including the first tie break', () => {
  let calls = 0;
  const g = match(() => { calls++; return 0.4; });
  assert.equal(calls, 1);
  assert.throws(() => g.play(9), RangeError);
  assert.equal(g.play(2).bot,1);
  assert.equal(calls, 2);
});
test('final score freezes, draws do not count', () => {
  const g = match(() => 0, 1);
  assert.equal(g.play(0).result, 0);
  assert.equal(g.over, false);
  g.play(0);
  assert.equal(g.over, true);
  assert.equal(g.play(2), null);
  assert.deepEqual(g.score,[0,1]);
});
test('all suffix lengths smooth short histories and normalize', () => {
  const h = [];
  for (let n=0;n<70;n++) {
    const p = plan(h,[0,-5,-1,-2,-4],()=>0);
    for (const values of [...p.votes,p.probabilities,p.weights]) {
      assert.ok(values.every(v => v>0));
      assert.ok(Math.abs(values.reduce((a,b)=>a+b)-1)<1e-9);
    }
    h.push({player:n%3,result:1});
  }
});
test('relative expert rotates the previous shift into the current frame', () => {
  const p = forecast([{player:0,result:1},{player:1,result:1}],4);
  assert.ok(p[2]>p[1] && p[2]>p[0]);
});
test('learns a repeated sequence and adapts to a switch', () => {
  const g = match(()=>0.25,200);
  const series = Array.from({length:120},(_,i)=>g.play(i<60?i%3:2));
  for (const end of [60,120]) assert.ok(series.slice(end-20,end).every(r=>r.result===-1));
});
test('a high expected payoff can favor a different move than countering the mode', () => {
  const history = [0,0,0,0,1,1,1].map(player=>({player,result:0}));
  const p = plan(history,[0,-60,-60,-60,-60],()=>0);
  assert.equal(p.bot,1);
  const flipped = plan(history.map(r=>({...r,player:r.player===1?2:0})),[0,-60,-60,-60,-60],()=>0);
  assert.equal(flipped.bot,0);
});
