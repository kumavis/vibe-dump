'use strict';

const study = window.AVATAR_STUDY;
const $ = (id) => document.getElementById(id);
const svg = $('timeline-chart');
const host = $('chart-host');
const tooltip = $('chart-tip');
const mode = $('chart-mode');
const chars = study.decks.map((deck) => deck.key);
const capital = (word) => word[0].toUpperCase() + word.slice(1);
const number = new Intl.NumberFormat('en-US');
const fmt = (n) => number.format(n);
const percent = (n) => (n * 100).toFixed(1) + '%';
const points = (n) => (n * 100).toFixed(1) + ' pp';
const html = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const pairName = (p) => p.split(':').map(capital).join(' vs. ');
const rate = (v) => v[0] / (v[0] + v[1]);
const displayKind = {holdout: 'Independent result', review: 'Full-field check', screen: 'Screen result', pilot: 'Focused pilot test'};
const palette = {aang: '#ead098', iroh: '#eea775', katara: '#91c6fa', toph: '#b5cf85', zuko: '#eea19a'};
const boundaries = Object.fromEntries(study.events.map((e) => [e.id, e.x]));
const gapSeries = [
  {key: 'mean', label: 'Mean gap', color: '#79d1c3'},
  {key: 'worst', label: 'Worst matchup', color: '#f1b970'},
];
const pairColors = ['#81cafa', '#f5b477', '#9cd990', '#e994ce', '#c0b3ff',
  '#f0d172', '#76d5c8', '#ee9392', '#9daff5', '#c3b28d'];
const pairSeries = study.pairKeys.map((key, i) => ({key, label: pairName(key), color: pairColors[i]}));

for (const key of study.pairKeys) {
  const [deck, opponent] = key.split(':').map(capital);
  mode.add(new Option(deck + ' win rate vs. ' + opponent, key));
}
$('total-games').textContent = fmt(study.total);
const heroGallery = $('hero-gallery');
const heroCards = $('hero-art');
let selectedDeck = Math.max(0, study.decks.findIndex((deck) => deck.key === 'iroh'));
let previewedHero;

function previewHero(deck) {
  if (previewedHero === deck) return;
  previewedHero = deck;
  const {name, art} = deck.commander;
  $('hero-preview-image').src = art;
  $('hero-preview-name').textContent = name;
}

for (const [index, deck] of study.decks.entries()) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'art-window';
  card.setAttribute('aria-label', 'View ' + capital(deck.key) + '’s artwork');
  card.setAttribute('aria-pressed', String(index === selectedDeck));
  const turn = document.createElement('span');
  turn.className = 'art-turn';
  const img = document.createElement('img');
  img.src = deck.commander.image;
  img.width = 488;
  img.height = 680;
  img.alt = '';
  const back = document.createElement('img');
  back.className = 'art-back';
  back.src = 'https://backs.scryfall.io/normal/0/a/0aeebaf5-8c7d-4636-9e82-8c27447861f7.jpg';
  back.alt = '';
  back.width = 488;
  back.height = 680;
  turn.append(img, back);
  card.append(turn);
  let spin;
  card.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') previewHero(deck);
  });
  card.addEventListener('focus', () => previewHero(deck));
  card.addEventListener('click', () => {
    if (index === selectedDeck) previewHero(deck);
    else showDeck(index);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && spin?.playState !== 'running') {
      spin = turn.animate([{transform: 'rotateY(0deg)'}, {transform: 'rotateY(360deg)'}],
        {duration: 670, easing: 'cubic-bezier(.3,.6,.35,1)'});
    }
  });
  heroCards.append(card);
}
previewHero(study.decks[selectedDeck]);
heroGallery.addEventListener('pointerleave', () => previewHero(study.decks[selectedDeck]));
heroGallery.addEventListener('focusout', (event) => {
  if (!heroGallery.contains(event.relatedTarget)) previewHero(study.decks[selectedDeck]);
});

const state = {idx: 0, preview: null, activeEvent: 'gorge', records: [], geometry: null, plotted: [], cursor: null};
const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, text = '') {
  const node = document.createElementNS(NS, tag);
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, String(val));
  if (text !== '') node.textContent = text;
  return node;
}
function svgLine(parent, x1, y1, x2, y2, extra = {}) {
  parent.append(s('line', {x1, y1, x2, y2, ...extra}));
}
function label(parent, x, y, text, extra = {}) {
  parent.append(s('text', {x, y, ...extra}, text));
}
function currentRecords() {
  if (mode.value === 'balance') return study.points.filter((p) => p.mean !== undefined);
  if (mode.value === 'all-matchups') return study.points.filter((p) => Object.keys(p.pairs).length);
  return study.points.filter((p) => p.pairs[mode.value]);
}
function currentSeries() {
  if (mode.value === 'balance') return gapSeries;
  if (mode.value === 'all-matchups') return pairSeries;
  return [{key: mode.value, label: 'Win rate', color: gapSeries[0].color}];
}
function seriesValue(point, key) {
  return mode.value === 'balance' ? point[key] : point.pairs[key] && rate(point.pairs[key]);
}
function activeIndex() {
  return state.preview ?? state.idx;
}
function fmtX(x) {
  if (x === 0) return '0';
  return (Math.round(x / 100) / 10).toLocaleString('en-US', {maximumFractionDigits: 1}) + 'k';
}
function chapterLabels(w, x, xmin, xmax) {
  const names = ['forge', 'gorge', 'reserve', 'postcombat', 'illustrated', 'targeted', 'historical'];
  const desktop = ['Forge Default', 'Gorge native', 'Draw reserve', 'Postcombat pilot', 'Illustrated decks', 'Worst matchup first', 'Frozen finalists'];
  const mobile = ['Forge', 'Gorge', 'Reserve', 'Postcombat', 'Illustrated', 'Targeted', 'Fixed decks'];
  const rangesOnPlot = [];
  names.forEach((key, i) => {
    const left = boundaries[key];
    if (left === undefined) return;
    const right = boundaries[names[i + 1]] ?? study.total;
    const a = Math.max(left, xmin);
    const b = Math.min(right, xmax);
    if (b <= a) return;
    rangesOnPlot.push({x1: x(a), x2: x(b), word: w < 580 ? mobile[i] : desktop[i], i});
  });
  return rangesOnPlot;
}
function updateLegend() {
  const base = currentSeries().map(({label, color}) =>
    '<span class="legend-key"><i class="swatch" style="background:' + color + '"></i>' + html(label) + '</span>').join('');
  $('chart-legend').innerHTML = base +
    '<span class="legend-key"><i class="swatch solid"></i>Screen</span><span class="legend-key"><i class="swatch hollow"></i>Independent / pilot test</span>';
}
function draw() {
  const xmin = 0, xmax = study.total;
  const w = Math.max(240, Math.round(host.getBoundingClientRect().width));
  const h = w < 550 ? 356 : 450;
  const margin = {left: w < 520 ? 44 : 62, right: w < 520 ? 14 : 28, top: 58, bottom: 64};
  const left = margin.left, right = w - margin.right;
  const top = margin.top, bottom = h - margin.bottom;
  const isGap = mode.value === 'balance';
  const overlay = mode.value === 'all-matchups';
  const maxY = isGap ? .5 : 1;
  const x = (q) => left + (q - xmin) * (right - left) / (xmax - xmin);
  const y = (q) => bottom - q * (bottom - top) / maxY;
  state.geometry = {left, right, top, bottom, w, h, x, y};
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.style.height = h + 'px';
  svg.replaceChildren();
  svg.append(s('title', {id: 'chart-title'}, isGap ? 'Balance gaps by games completed' : overlay ? 'All ten matchups by games completed' : pairName(mode.value) + ' win rate by games completed'));
  svg.append(s('desc', {id: 'chart-desc'}, 'Vertical dividers mark changes in pilots or deck rules. Each point is one batch. Use the checkpoint navigation to read exact values.'));
  const defs = s('defs');
  const clip = s('clipPath', {id: 'plot-clip'});
  clip.append(s('rect', {x: left - 6, y: top - 6, width: right - left + 12, height: bottom - top + 12}));
  defs.append(clip);
  svg.append(defs);
  chapterLabels(w, x, xmin, xmax).forEach((region) => {
    const shade = ['#2a383b', '#413936', '#313a47', '#293c3a', '#303a47'][region.i];
    svg.append(s('rect', {x: region.x1, y: top, width: region.x2 - region.x1, height: bottom - top, fill: shade, opacity: .31}));
    svg.append(s('rect', {x: region.x1, y: 8, width: region.x2 - region.x1, height: 25, fill: shade}));
    const wordWidth = 6.8 * region.word.length + 11;
    if (region.x2 - region.x1 >= wordWidth) {
      label(svg, (region.x1 + region.x2) / 2, 25, region.word, {class: 'phase', 'text-anchor': 'middle'});
    } else if (region.x2 - region.x1 > 28) {
      label(svg, (region.x1 + region.x2) / 2, 25, ['F', 'G', 'R', 'P', 'I'][region.i], {class: 'phase', 'text-anchor': 'middle'});
    }
  });
  const band = isGap ? [0, .05] : [.45, .55];
  svg.append(s('rect', {x: left, y: y(band[1]), width: right - left,
    height: y(band[0]) - y(band[1]), fill: '#47605d', opacity: .44}));
  const ticks = isGap ? [0, .1, .2, .3, .4, .5] : [0, .25, .5, .75, 1];
  ticks.forEach((tick) => {
    svgLine(svg, left, y(tick), right, y(tick), {class: 'grid'});
    label(svg, left - 9, y(tick) + 4, Math.round(tick * 100) + (isGap ? '' : '%'),
      {class: 'axis', 'text-anchor': 'end'});
  });
  label(svg, left, 49, isGap ? 'Distance from 50% (percentage points)' : overlay ? 'Win rate of the first-named deck' : capital(mode.value.split(':')[0]) + ' decisive win rate',
    {class: 'units'});
  const choices = [1000, 2500, 5000, 10000, 20000, 30000, 40000, 50000, 75000, 100000, 150000, 200000];
  const desired = (xmax - xmin) / Math.max(3, (right - left) / 115);
  const step = choices.find((size) => size >= desired) || 250000;
  const xt = [];
  for (let n = Math.ceil(xmin / step) * step; n <= xmax; n += step) xt.push(n);
  if (!xt.length || x(xt[0]) - left > 52) xt.unshift(xmin);
  if (right - x(xt.at(-1)) > 55) xt.push(xmax);
  xt.forEach((tick) => {
    svgLine(svg, x(tick), bottom, x(tick), bottom + 5, {stroke: '#66717c'});
    label(svg, x(tick), bottom + 52, fmtX(tick), {class: 'axis', 'text-anchor': 'middle'});
  });
  label(svg, (left + right) / 2, h - 2, 'Completed games', {class: 'units', 'text-anchor': 'middle'});
  for (const event of study.events) {
    if (!event.major || event.x <= xmin || event.x >= xmax) continue;
    svgLine(svg, x(event.x), 8, x(event.x), bottom, {class: 'major'});
  }

  const group = s('g', {'clip-path': 'url(#plot-clip)'});
  const records = state.records;
  const series = currentSeries();
  for (const {key, color} of series) {
    const paths = [];
    let previousPhase;
    for (const p of records) {
      const value = seriesValue(p, key);
      if (value === undefined) continue;
      if (p.phase !== previousPhase) {
        paths.push([]);
        previousPhase = p.phase;
      }
      paths.at(-1).push(x(p.x) + ',' + y(value));
    }
    for (const path of paths) {
      if (path.length < 2) continue;
      group.append(s('path', {d: 'M' + path.join(' L'), fill: 'none', stroke: color,
        'stroke-width': isGap && key === 'mean' ? 2.3 : 1.5, 'stroke-opacity': overlay ? .65 : .94,
        'stroke-linejoin': 'round', 'stroke-linecap': 'round'}));
    }
  }
  state.plotted = records.map((p) => series.flatMap(({key, color}) => {
    const value = seriesValue(p, key);
    if (value === undefined) return [];
    const x0 = x(p.x), y0 = y(value);
    const held = p.kind !== 'screen';
    const radius = overlay ? (held ? 2.7 : 1.7) : (held ? 4 : 2.7);
    const dot = s('circle', {cx: x0, cy: y0, r: radius,
      fill: held ? '#191d23' : color, stroke: color, 'stroke-width': 1.25, 'pointer-events': 'none'});
    group.append(dot);
    return [{x: x0, y: y0, radius, dot}];
  }));
  svg.append(group);
  state.cursor = s('line', {y1: top, y2: bottom, class: 'focus-line'});
  svg.append(state.cursor);
  highlight(activeIndex());
  for (const e of study.events) {
    if (e.x < xmin || e.x > xmax || e.id === 'forge') continue;
    const markerX = x(e.x);
    const railY = bottom + 20;
    const g = s('g', {class: 'marker-hit'});
    g.append(s('circle', {cx: markerX, cy: railY, r: 9, fill: 'transparent'}));
    g.append(s('rect', {x: markerX - 2.7, y: railY - 2.7, width: 5.4, height: 5.4,
      fill: e.id === state.activeEvent ? '#ffcb88' : '#ab8f6a', transform: 'rotate(45 ' + markerX + ' ' + railY + ')'}));
    g.append(s('title', {}, e.label));
    g.addEventListener('click', (evt) => {
      evt.stopPropagation();
      selectEvent(e.id);
    });
    svg.append(g);
  }
}
function highlight(index, previous) {
  if (previous !== undefined) {
    for (const {dot, radius} of state.plotted[previous] ?? []) {
      dot.setAttribute('r', radius);
      dot.setAttribute('stroke-width', '1.25');
    }
  }
  const p = state.records[index];
  if (!p || !state.cursor) return;
  for (const {dot} of state.plotted[index]) {
    dot.setAttribute('r', mode.value === 'all-matchups' ? 4.5 : 6);
    dot.setAttribute('stroke-width', '2.4');
  }
  const x = state.geometry.x(p.x);
  state.cursor.setAttribute('x1', x);
  state.cursor.setAttribute('x2', x);
}
function detail() {
  const p = state.records[activeIndex()];
  $('point-prev').disabled = state.idx <= 0;
  $('point-next').disabled = state.idx >= state.records.length - 1;
  if (!p) {
    $('chart-detail').innerHTML = '<h3>No checkpoints for this view</h3>';
    return;
  }
  let values = '<span>' + fmt(p.x) + ' completed</span><span>' + html(displayKind[p.kind]) + '</span>';
  if (mode.value === 'balance') {
    values += '<span>Mean gap <b>' + points(p.mean) + '</b></span><span>Worst <b>' + points(p.worst) + '</b></span>';
    const worst = Object.entries(p.pairs).filter(([, counts]) => Math.abs(Math.abs(rate(counts) - .5) - p.worst) < 1e-10);
    values += '<span>' + worst.map(([key]) => html(pairName(key))).join(' · ') + '</span>';
  } else if (mode.value !== 'all-matchups') {
    const v = p.pairs[mode.value];
    values += '<span><b>' + percent(rate(v)) + '</b> · ' + fmt(v[0]) + ' wins / ' + fmt(v[0] + v[1]) + ' decisive</span>';
    if (v.length === 4) values += '<span>95% interval ' + percent(v[2]) + '–' + percent(v[3]) + '</span>';
  }
  const changes = p.changes.length ?
    '<ul aria-label="Deck changes">' + p.changes.map((c) => '<li>' + html(c) + '</li>').join('') + '</ul>' : '';
  $('chart-detail').innerHTML = '<h3>' + html(p.name) + '</h3><div class="checkpoint-values">' + values +
    '</div><div id="checkpoint-matrix" class="matrix-wrap" hidden></div><p>' + html(p.note) + '</p>' + changes;
  if (Object.keys(p.pairs).length) {
    const wrapper = $('checkpoint-matrix');
    wrapper.hidden = false;
    wrapper.replaceChildren(matrixTable(p.pairs, 'Win rates at ' + p.name));
  }
}
function pin(index) {
  if (state.records.length === 0) return;
  const previous = activeIndex();
  state.idx = Math.max(0, Math.min(index, state.records.length - 1));
  state.preview = null;
  tooltip.hidden = true;
  highlight(state.idx, previous);
  detail();
}
function resetChart(jumpTo) {
  state.records = currentRecords();
  const target = Number.isFinite(jumpTo) ? jumpTo : study.total;
  const index = state.records.reduce((nearest, p, i) =>
    Math.abs(p.x - target) <= Math.abs(state.records[nearest].x - target) ? i : nearest, 0);
  state.idx = index;
  state.preview = null;
  tooltip.hidden = true;
  updateLegend();
  draw();
  detail();
}
function selectEvent(id) {
  const event = study.events.find((e) => e.id === id);
  state.activeEvent = event.id;
  for (const button of $('milestones').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.event === event.id));
  }
  $('milestone-note').innerHTML = '<h3>' + html(event.title) + '</h3><p>' + html(event.text) + '</p>';
  if (mode.value === 'balance' && ['rebuild', 'reserve', 'postcombat-test'].includes(id)) mode.value = 'katara:toph';
  const start = id === 'targeted' ? study.points.find((point) => point.phase === 'targeted')?.x : event.x;
  resetChart(start ?? event.x);
}
function nearestCheckpoint(evt) {
  if (!state.geometry) return null;
  const rect = svg.getBoundingClientRect();
  const {left, right, top, bottom, x} = state.geometry;
  const gx = evt.clientX - rect.left, gy = evt.clientY - rect.top;
  if (gx < left || gx > right || gy < top || gy > bottom) return null;
  let closest = null;
  for (const [i, p] of state.records.entries()) {
    const dx = Math.abs(x(p.x) - gx);
    const dy = Math.min(...state.plotted[i].map((dot) => Math.abs(dot.y - gy)));
    if (!closest || dx < closest.dx || (dx === closest.dx && dy < closest.dy)) closest = {i, dx, dy};
  }
  return closest?.i ?? null;
}
function preview(index) {
  if (index === state.preview) return;
  const previous = activeIndex();
  state.preview = index;
  highlight(activeIndex(), previous);
  detail();
}
function tooltipValues(p) {
  const rows = pairSeries.filter(({key}) => p.pairs[key])
    .map(({key, color}) => ({label: pairName(key), color, value: rate(p.pairs[key])}))
    .sort((a, b) => b.value - a.value);
  return '<ul>' + rows.map(({label, color, value}) =>
    '<li><span><i class="swatch" style="background:' + color + '"></i>' + html(label) +
    '</span><b>' + percent(value) + '</b></li>').join('') + '</ul>';
}
svg.addEventListener('pointermove', (evt) => {
  if (evt.pointerType === 'touch') return;
  const index = nearestCheckpoint(evt);
  const changed = state.preview !== index || tooltip.hidden;
  preview(index);
  tooltip.hidden = index === null;
  if (index === null) return;
  const p = state.records[index];
  if (changed) {
    tooltip.innerHTML = '<strong>' + html(p.name) + '</strong><span>' + fmt(p.x) +
      ' completed games</span>' + tooltipValues(p);
  }
  const rect = svg.getBoundingClientRect();
  const {w, h} = state.geometry;
  const tip = tooltip.getBoundingClientRect();
  const gx = evt.clientX - rect.left, gy = evt.clientY - rect.top;
  const side = gx + tip.width + 16 < w ? gx + 12 : gx - tip.width - 12;
  tooltip.style.left = Math.max(8, side) + 'px';
  tooltip.style.top = Math.max(6, Math.min(gy + 14, h - tip.height - 8)) + 'px';
});
svg.addEventListener('pointerleave', () => {
  tooltip.hidden = true;
  preview(null);
});
svg.addEventListener('click', (evt) => {
  const index = nearestCheckpoint(evt);
  if (index !== null) pin(index);
});
host.addEventListener('keydown', (evt) => {
  if (evt.key === 'ArrowLeft' || evt.key === 'ArrowRight') {
    evt.preventDefault();
    pin(state.idx + (evt.key === 'ArrowRight' ? 1 : -1));
  }
});
$('point-prev').addEventListener('click', () => pin(state.idx - 1));
$('point-next').addEventListener('click', () => pin(state.idx + 1));
mode.addEventListener('change', () => resetChart(state.records[state.idx]?.x));
for (const e of study.events.filter((event) => event.id !== 'forge')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = e.label;
  button.dataset.event = e.id;
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => selectEvent(e.id));
  $('milestones').append(button);
}
const initialEvent = study.events.find((event) => event.id === 'gorge');
$('milestone-note').innerHTML = '<h3>' + html(initialEvent.title) + '</h3><p>' + html(initialEvent.text) + '</p>';
$('milestones').querySelector('[data-event=gorge]').setAttribute('aria-pressed', 'true');
resetChart(study.total);
new ResizeObserver(draw).observe(host);

const pilotName = {bot: 'Stock Gorge', 'katara-draw-reserve': 'Draw reserve', 'katara-postcombat': 'Postcombat'};
$('pilot-bars').innerHTML = study.pilot.filter((r) => r.opponent === 'all').map((row) => {
  const share = Number(row.win_rate);
  const description = percent(share) + ' win rate, ' + fmt(Number(row.deck_outs)) + ' deck-outs in ' + fmt(Number(row.completed)) + ' games';
  return '<div class="pilot-row" aria-label="' + html(pilotName[row.policy] + ', ' + description) + '"><span>' +
    html(pilotName[row.policy]) + '</span><div class="pilot-track" aria-hidden="true"><span style="width:' +
    percent(share) + '"></span></div><strong>' + percent(share) + '</strong><small>' + fmt(Number(row.deck_outs)) + ' deck-outs</small></div>';
}).join('');

function cellColor(r) {
  const t = Math.abs(r - .5) * 2;
  const anchor = [57, 81, 82];
  const edge = r < .5 ? [109, 55, 51] : [32, 112, 94];
  const rgb = anchor.map((a, i) => Math.round(a + (edge[i] - a) * Math.pow(t, .65)));
  return 'rgb(' + rgb.join(',') + ')';
}
function matrixTable(data, title) {
  const table = document.createElement('table');
  const perspective = 'Each percentage is the row deck’s win rate against the column deck.';
  table.setAttribute('aria-label', title + '. ' + perspective);
  table.innerHTML = '<caption>' + perspective + '</caption>' +
    '<thead><tr><th scope="col" class="matrix-corner">Row vs. column</th>' +
    chars.map((c) => '<th scope="col">' + capital(c) + '</th>').join('') + '</tr></thead><tbody>' +
    chars.map((a) => '<tr><th scope="row">' + capital(a) + '</th>' + chars.map((b) => {
      const stats = a < b ? data[a + ':' + b] : data[b + ':' + a];
      if (!stats) return '<td aria-label="' + (a === b ? 'No mirror match' : 'Matchup was not played') + '">—</td>';
      const wins = stats[a < b ? 0 : 1], n = stats[0] + stats[1];
      const val = wins / n;
      return '<td style="background:' + cellColor(val) + '" class="' + (val >= .45 && val <= .55 ? 'in-band' : '') +
        '" title="' + capital(a) + ' won ' + fmt(wins) + ' of ' + fmt(n) + ' decisive games against ' +
        capital(b) + '">' + percent(val) + '</td>';
    }).join('') + '</tr>').join('') + '</tbody>';
  return table;
}
function showFinalMatrix(data) {
  $('matrix').replaceChildren(matrixTable(data, 'Head-to-head win rates of the finalist'));
  const rs = Object.values(data).map(rate);
  const gaps = rs.map((q) => Math.abs(q - .5));
  const vals = [
    [rs.filter((q) => q >= .45 && q <= .55).length + '/' + rs.length, 'Matchups in target'],
    [points(gaps.reduce((a, b) => a + b, 0) / gaps.length), 'Mean gap from even'],
    [points(Math.max(...gaps)), 'Worst matchup gap'],
  ];
  $('result-metrics').innerHTML = vals.map(([val, text]) => '<div class="result-metric"><strong>' + val + '</strong><span>' + text + '</span></div>').join('');
}
showFinalMatrix(study.finalPairs);
if (Object.keys(study.forgePairs || {}).length) {
  $('forge-matrix').replaceChildren(matrixTable(study.forgePairs, 'Forge Default on the same finalist'));
}

const galleryObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver((entries, observer) => {
  for (const {target, isIntersecting} of entries) {
    const {src} = target.dataset;
    if (!isIntersecting || !target.isConnected || !src) continue;
    target.src = src;
    delete target.dataset.src;
    observer.unobserve(target);
  }
}) : null;

function imageTag(card, cls, {art = false, eager = false, defer = false} = {}) {
  const source = defer && galleryObserver ? 'data-src' : 'src';
  return '<img class="' + cls + '" ' + source + '="' + html(art ? card.art : card.image) + '" alt="' +
    (art ? '' : html(card.name + ' card')) + '" ' + (eager ? '' : 'loading="lazy" ') + 'decoding="async">';
}
function cardLink(card, {count = false, defer = false} = {}) {
  return '<a class="card-link" href="' + html(card.page) + '" target="_blank" rel="noreferrer" aria-label="' + html(card.name + ' on Scryfall') + '">' +
    imageTag(card, 'card-image', {defer}) + (count && card.n > 1 ? '<b>×' + card.n + '</b>' : '') +
    '<span>' + html(card.name) + '</span></a>';
}
function copyList(deck) {
  return 'Commander\n1 ' + deck.commander.name + '\n\nDeck\n' +
    deck.cards.slice(1).map((card) => card.n + ' ' + card.name).join('\n');
}
function showDeck(index, focus = false, animate = true) {
  const deck = study.decks[index];
  selectedDeck = index;
  previewHero(deck);
  for (const [i, option] of Array.from(heroCards.children).entries()) {
    option.setAttribute('aria-pressed', String(i === index));
  }
  const container = $('deck-guide');
  const buttons = Array.from($('deck-tabs').querySelectorAll('button'));
  buttons.forEach((b, i) => {
    const wasSelected = b.getAttribute('aria-selected') === 'true';
    b.setAttribute('aria-selected', String(i === index));
    if (animate && i === index && !wasSelected) b.setAttribute('data-sweep', '');
    if (i !== index) b.removeAttribute('data-sweep');
    b.tabIndex = i === index ? 0 : -1;
  });
  galleryObserver?.disconnect();
  container.setAttribute('aria-labelledby', 'tab-' + deck.key);
  container.innerHTML = '<div class="deck-intro"><a href="' + html(deck.commander.page) +
    '" target="_blank" rel="noreferrer">' + imageTag(deck.commander, 'commander-image', {eager: true}) +
    '</a><div><p class="label">' + html(deck.heading) + '</p><h3>' + html(deck.commander.name) +
    '</h3><p>' + html(deck.guide) + '</p><div class="spotlight">' +
    deck.features.map((i) => cardLink(deck.cards[i])).join('') + '</div><div class="deck-links">' +
    '<button id="copy-deck" type="button">Copy decklist</button><span id="copy-status" role="status"></span></div></div></div>' +
    '<details id="deck-text"><summary>Plain text list</summary><pre>' + html(copyList(deck)) + '</pre></details>' +
    '<section class="deck-gallery" aria-labelledby="gallery-heading"><h4 id="gallery-heading">All cards in the deck</h4>' +
    '<div class="card-gallery">' + deck.cards.map((card) => cardLink(card, {count: true, defer: true})).join('') + '</div></section>';
  if (galleryObserver) {
    for (const image of container.querySelectorAll('.card-gallery img[data-src]')) {
      galleryObserver.observe(image);
    }
  }
  const copyStatus = $('copy-status');
  const deckText = $('deck-text');
  $('copy-deck').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyList(deck));
      copyStatus.textContent = 'Copied';
    } catch {
      deckText.open = true;
      copyStatus.textContent = 'Plain text list opened';
    }
  });
  if (focus) buttons[index].focus();
}
for (const [i, deck] of study.decks.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'tab-' + deck.key;
  button.className = 'deck-tab';
  button.style.setProperty('--deck', palette[deck.key]);
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'deck-guide');
  button.innerHTML = imageTag(deck.commander, '', {art: true}) + '<span>' + capital(deck.key) + '</span>';
  button.addEventListener('click', () => showDeck(i));
  button.addEventListener('keydown', (evt) => {
    const n = study.decks.length;
    const next = {ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1}[evt.key];
    if (next !== undefined) { evt.preventDefault(); showDeck(next, true); }
  });
  $('deck-tabs').append(button);
}
showDeck(selectedDeck, false, false);
