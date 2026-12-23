// Rock = 0, paper = 1, scissors = 2. A move beats its predecessor mod 3.
const Tellbot = (() => {
  const moves = [0, 1, 2];
  const experts = ['Frequency', 'Last move', 'Last pair', 'Last triple', 'After result'];
  const outcome = (a, b) => [0, 1, -1][(a - b + 3) % 3];

  // Each suffix length gets a separate voice. Add-half smoothing keeps
  // unseen moves possible, including when the context has no matches yet.
  function forecast(history, order) {
    const n = history.length;
    const counts = [0.5, 0.5, 0.5];
    const relative = order === 4;
    const depth = relative ? 1 : order;
    const last = history[n - 1];
    for (let i = Math.max(depth, n - 48); i < n; i++) {
      if (relative) {
        const prev = history[i - 1];
        if (last.result === prev.result) {
          counts[(history[i].player - prev.player + last.player + 3) % 3]++;
        }
      } else {
        let matches = true;
        for (let j = 1; j <= depth; j++) {
          if (history[i - j].player !== history[n - j].player) matches = false;
        }
        if (matches) counts[history[i].player]++;
      }
    }
    const total = counts.reduce((a, b) => a + b);
    return counts.map(v => v / total);
  }

  function plan(history, scores, random) {
    const votes = experts.map((_, i) => forecast(history, i));
    const raw = scores.map(score => Math.exp(score - Math.max(...scores)));
    const weights = raw.map(w => w / raw.reduce((a, b) => a + b));
    const probabilities = moves.map(m =>
      votes.reduce((sum, v, i) => sum + weights[i] * v[m], 0));
    // A win is +1 and a loss is -1. Countering the mode alone ignores risk.
    const values = moves.map(m =>
      moves.reduce((sum, other) => sum + probabilities[other] * outcome(m, other), 0));
    const best = moves.filter(m => Math.max(...values) - values[m] < 1e-10);
    const bot = best[Math.floor(random() * best.length)];
    return { probabilities, weights, votes, bot };
  }

  function match(random = Math.random, target = 7) {
    const history = [];
    const score = [0, 0];
    let scores = experts.map(() => 0);
    let pending = plan(history, scores, random);
    // Capture a plan before exposing play(). The UI only sees it on reveal.
    function play(player) {
      if (!moves.includes(player)) throw new RangeError('Unknown move');
      if (!pending) return null;
      const result = outcome(player, pending.bot);
      const round = { ...pending, player, result };
      if (result) score[result === 1 ? 0 : 1]++;
      scores = scores.map((s, i) => 0.9 * s + Math.log(pending.votes[i][player]));
      history.push(round);
      pending = score.includes(target) ? null : plan(history, scores, random);
      return round;
    }
    return { play, history, score, get over() { return pending === null; } };
  }

  return { match, experts, outcome, forecast, plan };
})();
if (typeof module !== 'undefined') module.exports = Tellbot;
