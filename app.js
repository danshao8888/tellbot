const $ = s => document.querySelector(s);
const names = ['Rock', 'Paper', 'Scissors'];
const outcomes = ['LOSS', 'DRAW', 'WIN'];
const pad = n => String(n).padStart(2, '0');
const tips = [
  'Counts how often you use each move.',
  'Looks at what you played after the same move.',
  'Looks for repeats of your last two moves.',
  'Looks for repeats of your last three moves.',
  'Tracks how you switch moves after a win, loss or draw.'
];
const buttons = [...document.querySelectorAll('[data-move]')];
let game = Tellbot.match();

function inspect(index) {
  const round = game.history[index];
  const probs = round?.probabilities ?? [1/3, 1/3, 1/3];
  const best = Math.max(...probs);
  const top = probs.filter(p => best - p < 1e-9).length;
  $('#stamp').textContent = round ? 'ROUND ' + pad(index+1) : 'PRE-GAME';
  $('#guess').textContent = !round ? 'A blank slate.' : top > 1
    ? 'No clear favorite.' : 'I expected ' + names[probs.indexOf(best)] + '.';
  $('#bars').innerHTML = probs.map((p,i) =>
    '<div class="bar-label">' + names[i] + '<span>' + (100*p).toFixed(1) +
    '%</span></div><div class="bar"><i class="' + (p===best && top===1 ? 'topvote' : '') +
    '" style="width:' + 100*p + '%"></i></div>').join('');
  if (!round) return;
  const w = Math.max(...round.weights);
  const leader = round.weights.indexOf(w);
  $('#expert').textContent = w < .20001 ? 'Five strategies tied' :
    Tellbot.experts[leader] + ' · ' + Math.round(w*100) + '% weight';
  $('#why').textContent = 'Bot chose ' + names[round.bot] + '. ' +
    (w < .20001 ? 'Each predictor had equal influence.' : tips[leader]);
  [...$('#rows').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.index == index));
}

function play(move) {
  const round = game.play(move);
  if (!round) return;
  const n = game.history.length;
  const label = outcomes[round.result+1];
  $('#human').textContent = game.score[0];
  $('#bot').textContent = game.score[1];
  $('#round').textContent = game.over ? 'GAME OVER' : 'ROUND ' + pad(n+1);
  $('#call').textContent = game.over ? (game.score[0]===7 ? 'You beat me!' : 'I got you!') :
    ['I win this one.', 'We match!', 'You got me!'][round.result+1];
  $('#caption').textContent = 'You ' + names[move] + '  /  Me ' + names[round.bot] +
    (game.over ? '  ·  Play again?' : '  ·  Next move locked');
  $('#face').style.color = ['#c6fa64','#acdefc','#ff987c'][round.result+1];
  $('#mouth').setAttribute('transform',round.result===1 ? 'translate(0 139) scale(1 -1)' : '');
  $('#ties').textContent = (n - game.score[0] - game.score[1]) + ' DRAW(S)';
  if (n===1) $('#rows').replaceChildren();
  const row = document.createElement('button');
  row.className = 'record';
  row.dataset.index = n-1;
  row.innerHTML = '<span>#' + pad(n) + '</span>' + names[move] + ' / ' + names[round.bot] +
    '<b class="' + label[0].toLowerCase() + '">' + label + '</b>';
  row.onclick = () => inspect(n-1);
  $('#rows').prepend(row);
  $('#rows').scrollTop = 0;
  inspect(n-1);
  if (game.over) {
    buttons.forEach(b => b.disabled = true);
    $('#reset').textContent = '↻ Play again';
    $('#reset').focus();
  }
}

buttons.forEach((b, i) => b.onclick = () => play(i));
$('#how').onclick = () => $('dialog').showModal();
$('#reset').onclick = () => location.reload();
document.addEventListener('keydown', e => {
  if (!e.repeat && !e.metaKey && !e.altKey && !e.ctrlKey && !$('dialog').open && /^[123]$/.test(e.key)) {
    play(Number(e.key) - 1);
  }
});
inspect(-1);
