const nav = document.querySelector('#nav');
const menu = document.querySelector('.menu');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});

let language = 'tr';
const labels = {
  tr: { apple: 'Elma', flesh: 'Meyve eti', cell: 'Hücre', branch: 'Dal', tree: 'Ağaç',
        orchard: 'Bahçe', today: 'Bugün', week: 'Bir hafta sonra' },
  en: { apple: 'Apple', flesh: 'Flesh', cell: 'Cell', branch: 'Branch', tree: 'Tree',
        orchard: 'Orchard', today: 'Today', week: 'One week later' }
};
const directions = [
  { sign: '-', color: 'inside', layers: ['flesh', 'cell'] },
  { sign: '+', color: 'outside', layers: ['branch', 'tree', 'orchard'] },
  { sign: '^', color: 'time', layers: ['today', 'week'] }
];

function queryAll(selector) {
  return [...document.querySelectorAll(selector)];
}

const routeButtons = queryAll('.choices button');
const path = document.querySelector('#path');
function drawPath(index) {
  const { sign, color, layers } = directions[index];
  const words = labels[language];
  routeButtons.forEach((button, i) => button.setAttribute('aria-pressed', index === i));
  path.className = 'panel ' + color;
  path.querySelector('ol').innerHTML = ['apple', ...layers].map((id, i) => `
    <li style="animation-delay:${i * 60}ms">
      <svg aria-hidden="true"><use href="./layers.svg#${id}"/></svg>
      <b>${i ? sign.replace('-', '−') + (i+1) : 1}</b>
      <span>${words[id]}</span>
    </li>`).join('');
  path.querySelector('code').textContent = `apple.step("${sign}", ${layers.length + 1})`;
  path.querySelector('samp').textContent = words[layers[layers.length - 1]];
}
queryAll('[data-route]').forEach(item => {
  item.addEventListener('click', () => drawPath(Number(item.dataset.route)));
});

// Rows show calculation dependencies. In the mixed example +4 starts again from One.
const examples = [
  { method: 'line.step("+", 4)', rows: [[['+4', 2]]] },
  { method: 'line.sequential_step("+", 4, advance)', rows: [[['+2', 6], ['+3', 7], ['+4', 9]]] },
  { method: '^3 · 32 + 3', rows: [
    [['+2', 20], ['+3', 23]],
    [['+4', 40], ['+5', 45], ['−6', 39], ['−7', 32], ['^3', 35]]
  ] }
];
const modeButtons = queryAll('#moves button');
function drawMoves(index) {
  modeButtons.forEach((button, i) => button.setAttribute('aria-pressed', index === i));
  queryAll('.descriptions p').forEach((description, i) => description.hidden = index !== i);
  const { method, rows } = examples[index];
  const panel = document.querySelector('.computation');
  panel.querySelector('.entry span').textContent = index === 2
    ? (language === 'tr' ? 'Adil hedefler' : 'Direct targets')
    : (language === 'tr' ? 'Hedef ve değer' : 'Target and value');
  panel.querySelector('.entry code').textContent = index === 2 ? '+2, +4' : '{ 2: 6, 3: 1, 4: 2 }';
  panel.querySelector('.steps').innerHTML = rows.map(row => `
    <ol class="step-row">
      <li><b>1</b><small></small></li>
      ${row.map(([target, value], i) => `
        <li style="animation-delay:${(i + 1) * 65}ms"><b>${target}</b><small>${value}</small></li>`).join('')}
    </ol>`).join('');
  panel.querySelector('.terminal code').textContent = method;
  const lastRow = rows[rows.length - 1];
  panel.querySelector('samp').textContent = lastRow[lastRow.length - 1][1];
}
modeButtons.forEach((button, i) => button.addEventListener('click', () => drawMoves(i)));

const accuracyButtons = queryAll('.accuracy button');
function drawExperiment(index) {
  accuracyButtons.forEach((button, i) => button.setAttribute('aria-pressed', index === i));
  // Expected travel in the fixed three-ray case, research/paper.md §4.
  const p = [0.25, 0.5, 0.75, 1][index];
  const short = 121 / 6;
  const follow = 13.5 + 16 * (1 - p);
  const travel = [short, follow, Math.min(short, follow, 13.5 + 16 * p)];
  const format = new Intl.NumberFormat(language, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  queryAll('.bar-row').forEach((row, i) => {
    row.querySelector('output').value = format.format(travel[i]);
    row.querySelector('i').style.width = (100 * travel[i] / 30) + '%';
  });
  const change = format.format(Math.abs(follow / short - 1) * 100);
  document.querySelector('.result').textContent = language === 'tr'
    ? `Bu deneyde ipucunu izlemek, kısa kolu önce taramaya göre beklenen yolu %${change} ${follow < short ? 'azalttı' : 'artırdı'}.`
    : `In this experiment, following the cue ${follow < short ? 'reduced' : 'increased'} expected travel by ${change}% compared with checking the shorter ray first.`;
}
accuracyButtons.forEach((button, i) => button.addEventListener('click', () => drawExperiment(i)));

const code = document.querySelector('.snippet pre code');
function drawSnippet() {
  const words = labels[language];
  const layers = directions.map(({ sign, layers }) => {
    const entries = layers.map((id, i) => `${i + 2}: "${words[id]}"`).join(', ');
    return `    "${sign}": {${entries}},`;
  });
  const queries = directions.map(({ sign, layers }) =>
    `print(apple.step("${sign}", ${layers.length + 1}))  # ${words[layers[layers.length - 1]]}`);
  const source = `from mimline import MimLine

layers = {
${layers.join('\n')}
}
apple = MimLine("${words.apple}", roots=layers, nature=layers, rules={
    (d, "default"): lambda data, n, key=d: data[key][n] for d in layers
})

${queries.join('\n')}`;
  code.innerHTML = source.replace(/"[^"\n]*"|#.*|\b(from|import|lambda|for|in)\b/g, token => {
    const kind = token.startsWith('#') ? 'comment' : token.startsWith('"') ? 'string' : 'keyword';
    return `<span class="${kind}">${token}</span>`;
  });
}

const copyLabel = document.querySelector('#copy-code span');
let resetCopy;
document.querySelector('#copy-code').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(code.textContent);
    copyLabel.textContent = language === 'tr' ? 'Kopyalandı' : 'Copied';
  } catch {
    window.getSelection().selectAllChildren(code);
    copyLabel.textContent = language === 'tr' ? 'Kod seçildi' : 'Code selected';
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => copyLabel.textContent = language === 'tr' ? 'Kopyala' : 'Copy', 2000);
});

const translations = queryAll('[data-en]').map(node => ({ node, tr: node.textContent, en: node.dataset.en }));
const languageButtons = queryAll('.lang button');
function setLanguage(lang) {
  language = lang;
  document.documentElement.lang = lang;
  languageButtons.forEach(button => button.setAttribute('aria-pressed', button.lang === lang));
  translations.forEach(entry => entry.node.textContent = entry[lang]);
  queryAll('[data-readme]').forEach(link => {
    const file = lang === 'tr' ? 'README.tr.md' : 'README.md';
    link.href = link.href.replace(/README(?:\.tr)?\.md/, file)
      .replace(/#(?:lisans|license)$/, lang === 'tr' ? '#lisans' : '#license');
  });
  const selected = buttons => buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
  drawPath(selected(routeButtons));
  drawMoves(selected(modeButtons));
  drawExperiment(selected(accuracyButtons));
  drawSnippet();
}
languageButtons.forEach(button => button.addEventListener('click', () => setLanguage(button.lang)));
setLanguage(language);
