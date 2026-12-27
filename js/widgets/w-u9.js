// Unit 9 widgets: Code Deployment (Lecture 10) and k6 performance testing (Lab 10).
import { bench, $, $$, on, seg, scale, niceTicks, yGrid, xAxis, quantile, mean, rng, fmt, esc } from '../viz.js';
import { sorter } from './sorter.js';

const box = (html, col = 'var(--line)') => `<div class="small" style="padding:8px 10px;border-radius:8px;border:1px solid ${col};background:var(--surface-2)">${html}</div>`;
const pill = (txt, ok) => `<span style="display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-family:var(--mono);margin:2px 4px 2px 0;border:1px solid ${ok ? 'var(--good)' : 'var(--bad)'};color:${ok ? 'var(--good)' : 'var(--bad)'}">${txt}</span>`;

// ---------------------------------------------------------------- u9Pipeline
const STAGES = [
  ['Compile', 'Build'], ['Resolve dependencies', 'Build'], ['Automated tests', 'Build'], ['Package + version', 'Package'], ['Deploy to production', 'Deploy'], ['Monitor', 'Monitor'],
];
const FAULTS = {
  none: { label: 'No failure', at: -1 },
  syntax: { label: 'Syntax error', at: 0, catch: 'Compilation checks the syntax. The build fails, so no artifact exists and users see nothing.' },
  dep: { label: 'Missing library', at: 1, catch: 'Dependency resolution cannot retrieve the library. The build stops.' },
  test: { label: 'Failing unit test', at: 2, catch: 'Automated tests in the build catch wrong behaviour before anything is packaged.' },
  file: { label: 'File left out', at: 3, catch: 'Packaging must gather all necessary files and organize them. A check of the package catches it; otherwise it fails in production.' },
  config: { label: 'Wrong production config', at: 4, catch: 'Testing and validation in production fails. Configuration management should prevent it. Roll back to the previous version.', roll: true },
  leak: { label: 'Memory leak after hours', at: 5, catch: 'Performance monitoring (resource utilization) and error logs reveal it. Roll back, or fix and release a new version. A soak test could have found it earlier.', roll: true },
};
export function u9Pipeline(el) {
  let fault = 'none', i = -1;
  const render = () => {
    const f = FAULTS[fault];
    const failed = f.at >= 0 && i >= f.at;
    const end = f.at >= 0 ? f.at : STAGES.length - 1;
    const done = i >= end;
    const list = STAGES.map(([n, g], k) => {
      let col = 'var(--line)', mark = '·', txt = 'var(--muted)';
      if (k <= i && !(failed && k > f.at)) { col = 'var(--good)'; mark = '✓'; txt = 'var(--ink)'; }
      if (failed && k === f.at) { col = 'var(--bad)'; mark = '✕'; }
      return `<div style="display:flex;gap:8px;align-items:center;padding:6px 10px;border:1px solid ${col};border-radius:8px;color:${txt}"><span style="width:14px;font-family:var(--mono)">${mark}</span><span style="flex:1">${n}</span><span class="tiny muted">${g}</span></div>`;
    }).join('');
    let msg = 'Pick a failure to inject, then press Next and watch where it is caught.';
    if (i >= 0 && !done) msg = `<strong>${STAGES[i][0]}</strong> passed.`;
    if (done) msg = f.at < 0 ? '<strong>v1.4.0 is live</strong> and monitoring shows it is healthy.' : `<strong style="color:var(--bad)">Caught at: ${STAGES[f.at][0]}.</strong> ${f.catch}`;
    el.innerHTML = `${bench('rocket-launch', 'Ship release v1.4.0', 'Inject a failure')}
    <div class="bench-body">
      <div class="controls" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${Object.entries(FAULTS).map(([k, v]) => `<button type="button" class="btn sm" data-f="${k}" aria-pressed="${k === fault}" style="${k === fault ? 'border-color:var(--accent);color:var(--accent)' : ''}">${v.label}</button>`).join('')}</div>
      <div style="display:grid;gap:6px;margin-bottom:10px">${list}</div>
      ${box(msg)}
      ${done && f.roll ? `<div style="margin-top:8px">${box('<strong>Rollback:</strong> production returns to v1.3.0, the last good versioned artifact. This works only because the plan defined a fallback and the build versioned its artifacts.', 'var(--accent-viz)')}</div>` : ''}
      <div style="display:flex;gap:8px;margin-top:10px">
        <button class="btn sm" data-next ${done ? 'disabled' : ''}><i class="ph ph-caret-right"></i>Next</button>
        <button class="btn sm" data-reset><i class="ph ph-arrow-counter-clockwise"></i>Reset</button>
      </div>
    </div>`;
  };
  on(el, '[data-f]', 'click', (e, b) => { fault = b.dataset.f; i = -1; render(); });
  on(el, '[data-next]', 'click', () => { i++; render(); });
  on(el, '[data-reset]', 'click', () => { i = -1; render(); });
  render();
}

// ---------------------------------------------------------------- sorters
export function u9BuildPack(el) {
  sorter(el, {
    id: 'u9-pack', icon: 'package', title: 'Which packaging aspect?', cols: 250,
    hint: 'Match each activity to the common aspect of packaging.',
    options: ['File organization', 'Dependency management', 'Transpilation', 'Artifacts', 'Metadata', 'Distribution format'],
    items: [
      { t: 'Arranging assets and configuration files into a standard folder structure.', a: 'File organization', why: 'Standardized, logical structure.' },
      { t: 'Making sure the needed libraries are bundled or correctly referenced.', a: 'Dependency management', why: 'External libraries, frameworks, modules.' },
      { t: 'Turning the TypeScript sources into JavaScript output.', a: 'Transpilation', why: 'The lecture names TypeScript here.' },
      { t: 'The resulting container image that is ready to deploy.', a: 'Artifacts', why: 'Build artifacts are ready for distribution.' },
      { t: 'Attaching version 2.1, release notes and the license.', a: 'Metadata', why: 'Versioning and metadata.' },
      { t: 'Producing a macOS installer for one group of users and an npm package for another.', a: 'Distribution format', why: 'Formats specific to the platform or framework.' },
    ],
  });
}

export function u9Plan(el) {
  sorter(el, {
    id: 'u9-plan', icon: 'list-checks', title: 'Sort the deployment plan', cols: 260,
    hint: 'Which component of the deployment plan covers each activity?',
    options: ['Release mgmt', 'Environment setup', 'Strategy', 'Configuration', 'Testing', 'Training', 'Communication', 'Monitoring & support'],
    items: [
      { t: 'Creating the release package from the version-controlled repository.', a: 'Release mgmt', why: 'Versions, version control, release packages.' },
      { t: 'Installing the production database and opening the network ports.', a: 'Environment setup', why: 'Infrastructure: servers, databases, network settings.' },
      { t: 'Deciding to release to 5% of users first, with a fallback if errors rise.', a: 'Strategy', why: 'Phased rollout and rollback belong to the strategy.' },
      { t: 'Deciding where the production API keys and connection strings are stored.', a: 'Configuration', why: 'Configuration files or databases.' },
      { t: 'Running functional and performance tests on the production system.', a: 'Testing', why: 'Testing and validation.' },
      { t: 'Preparing a user manual and a workshop for staff.', a: 'Training', why: 'User training and documentation.' },
      { t: 'Emailing clients that the service is down Friday 1 to 2 a.m.', a: 'Communication', why: 'Stakeholders are told about downtime.' },
      { t: 'Setting up logging and deciding who answers support tickets.', a: 'Monitoring & support', why: 'Ongoing monitoring and support.' },
    ],
  });
}

export function u9Monitor(el) {
  sorter(el, {
    id: 'u9-monitor', icon: 'heartbeat', title: 'Which monitoring aspect?', cols: 250,
    hint: 'Read the production symptom.',
    options: ['Performance', 'Errors & logging', 'Security', 'Scalability'],
    items: [
      { t: 'The search page now takes 4 seconds to respond.', a: 'Performance', why: 'Response time is a performance measure.' },
      { t: 'An unhandled exception appears 50 times in the log, always for the same input.', a: 'Errors & logging', why: 'Capture errors and identify patterns.' },
      { t: 'Unusual network traffic tries to reach the admin page.', a: 'Security', why: 'Unauthorized access attempts.' },
      { t: 'Users doubled this term; can the current capacity take another doubling?', a: 'Scalability', why: 'Growth and capacity.' },
      { t: 'CPU stays at 95% and throughput drops at normal traffic.', a: 'Performance', why: 'Resource utilization and throughput show a bottleneck.' },
    ],
  });
}

// ---------------------------------------------------------------- shared VU chart
function vuChart(points, label) {
  const W = 360, H = 190, x0 = 40, x1 = 350, y0 = 160, y1 = 14;
  const maxT = points[points.length - 1][0] || 1, maxV = Math.max(10, ...points.map(p => p[1]));
  const x = scale(0, maxT, x0, x1), y = scale(0, maxV * 1.1, y0, y1);
  const line = points.map(([t, v]) => `${x(t).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="viz" viewBox="0 0 ${W} ${H}" style="width:100%;max-width:560px;display:block" role="img" aria-label="${esc(label)}">
    ${yGrid(y, niceTicks(0, maxV, 4), x0, x1, v => fmt(v, 0))}
    <polygon points="${x(0)},${y0} ${line} ${x(maxT)},${y0}" fill="color-mix(in srgb, var(--accent-viz) 16%, transparent)"/>
    <polyline points="${line}" fill="none" stroke="var(--accent-viz)" stroke-width="2.5"/>
    ${xAxis(x, niceTicks(0, maxT, 4), y0, v => fmt(v, 0))}
    <text x="${x0}" y="9" font-size="10" fill="var(--faint)">VUs</text><text x="${x1}" y="${H - 1}" text-anchor="end" font-size="10" fill="var(--faint)">${label}</text>
  </svg>`;
}

// ---------------------------------------------------------------- u9LoadShapes
const SHAPES = {
  load: { name: 'Load', unit: 'minutes', pts: [[0, 0], [5, 500], [25, 500], [30, 0]], q: 'Can the system handle the normal number of users smoothly?', focus: 'Response time and throughput', ex: '500 students using the portal during course registration.', finds: 'Ramp-up, steady load, ramp-down: how it behaves under expected traffic.' },
  stress: { name: 'Stress', unit: 'minutes', pts: [[0, 0], [5, 500], [10, 500], [15, 1000], [20, 1000], [25, 2000], [30, 2000], [35, 0]], q: 'Where does it break, how does it degrade, and does it recover?', focus: 'Capacity limits', ex: '2,000 students on a portal designed for 500.', finds: 'Breaking point, performance degradation, recovery.' },
  spike: { name: 'Spike', unit: 'minutes', pts: [[0, 0], [2, 100], [10, 100], [10.5, 2000], [13, 2000], [13.5, 100], [20, 100], [22, 0]], q: 'What happens if a massive number of users arrive at once?', focus: 'Recovery', ex: 'Exam results announcement, flash sale, ticket release.', finds: 'The response to a sudden surge the system has no time to adjust to.' },
  soak: { name: 'Soak', unit: 'hours', pts: [[0, 0], [1, 500], [23, 500], [24, 0]], q: 'Does the system stay healthy after running for many hours?', focus: 'Resource leaks', ex: '500 users for 24 hours (banking, hospital, streaming).', finds: 'Memory leaks, DB connection accumulation, cache issues, slow degradation.' },
};
export function u9LoadShapes(el) {
  let m = 'load';
  const render = () => {
    const s = SHAPES[m];
    el.innerHTML = `${bench('chart-line', 'Four workload shapes', 'Pick a test type')}
    <div class="bench-body">
      <div class="controls" style="margin-bottom:10px">${seg(Object.entries(SHAPES).map(([k, v]) => [k, v.name]), m)}</div>
      ${vuChart(s.pts, 'time in ' + s.unit)}
      <p class="tiny muted" style="margin:4px 0 8px">Shapes and timings are illustrative.</p>
      ${box(`<strong>${s.q}</strong><br>Main focus: ${s.focus}.<br>Example: ${s.ex}<br>Looks for: ${s.finds}`)}
    </div>`;
  };
  on(el, '.seg button', 'click', (e, b) => { m = b.dataset.v; render(); });
  render();
}

// ---------------------------------------------------------------- u9Percentiles
const sample = (kind) => {
  const r = rng(11), between = (a, b) => Math.round(a + r() * (b - a));
  const make = (n, a, b) => Array.from({ length: n }, () => between(a, b));
  if (kind === 'healthy') return [...make(46, 70, 180), ...make(4, 200, 420)];
  if (kind === 'tail') return [...make(42, 70, 180), ...make(4, 200, 420), ...make(4, 900, 1600)];
  return make(50, 320, 620);
};
export function u9Percentiles(el) {
  let kind = 'tail', p = 95, limit = 500;
  let data = sample(kind);
  const update = () => {
    const s = [...data].sort((a, b) => a - b), v = quantile(data, p / 100), avg = mean(data);
    const max = 1700, x = scale(0, max, 10, 350);
    const bins = {};
    const dots = s.map(d => {
      const b = Math.round(x(d) / 7); bins[b] = (bins[b] || 0) + 1;
      return `<circle cx="${b * 7}" cy="${120 - bins[b] * 6}" r="2.8" fill="${d <= v ? 'var(--accent-viz)' : 'var(--faint)'}"/>`;
    }).join('');
    const vline = (val, col, txt, ty) => `<line x1="${x(val)}" x2="${x(val)}" y1="${ty + 3}" y2="122" stroke="${col}" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${Math.min(300, x(val) + 3)}" y="${ty}" font-size="10" fill="${col}">${txt}</text>`;
    const p95 = quantile(data, .95), ok95 = p95 < limit, okAvg = avg < 300;
    $(el, '[data-out]').innerHTML = `
      <svg class="viz" viewBox="0 0 360 145" style="width:100%;max-width:560px;display:block" role="img" aria-label="Fifty response times with average and percentile markers">
        ${dots}
        ${vline(avg, 'var(--ink-2)', 'avg', 12)}${vline(v, 'var(--accent-viz)', 'p(' + p + ')', 26)}${vline(limit, 'var(--bad)', 'limit', 40)}
        ${xAxis(x, [0, 400, 800, 1200, 1600], 123, t => t + '')}
      </svg>
      <div class="small" style="margin:6px 0">avg = <strong>${fmt(avg, 0)} ms</strong> · med p(50) = <strong>${fmt(quantile(data, .5), 0)}</strong> · p(90) = <strong>${fmt(quantile(data, .9), 0)}</strong> · p(95) = <strong>${fmt(p95, 0)}</strong> · max = <strong>${s[s.length - 1]}</strong></div>
      ${box(`${p}% of requests completed in <strong>${fmt(v, 0)} ms</strong> or less.`)}
      <div style="margin-top:8px">${pill(`'avg<300' ${okAvg ? '✓ pass' : '✗ fail'}`, okAvg)}${pill(`'p(95)<${limit}' ${ok95 ? '✓ pass' : '✗ fail'}`, ok95)}${pill(okAvg && ok95 ? 'test PASSED (exit 0)' : 'test FAILED (non-zero exit)', okAvg && ok95)}</div>`;
    $(el, '[data-pv]').textContent = 'p(' + p + ')';
    $(el, '[data-lv]').textContent = limit + ' ms';
  };
  const render = () => {
    el.innerHTML = `${bench('gauge', 'Percentiles and thresholds', '50 sample response times')}
    <div class="bench-body">
      <div class="controls" style="margin-bottom:10px">${seg([['healthy', 'Healthy'], ['tail', 'Slow tail'], ['slow', 'All slower']], kind)}</div>
      <label class="small" style="display:block">Percentile: <strong data-pv></strong><input type="range" min="1" max="100" value="${p}" data-p style="width:100%"></label>
      <label class="small" style="display:block;margin-bottom:8px">Threshold limit for p(95): <strong data-lv></strong><input type="range" min="100" max="1700" step="50" value="${limit}" data-l style="width:100%"></label>
      <div data-out></div>
    </div>`;
    update();
  };
  on(el, '.seg button', 'click', (e, b) => { kind = b.dataset.v; data = sample(kind); render(); });
  on(el, '[data-p]', 'input', (e, t) => { p = +t.value; update(); });
  on(el, '[data-l]', 'input', (e, t) => { limit = +t.value; update(); });
  render();
}

// ---------------------------------------------------------------- u9Stages
const PRESETS = {
  spike: { name: 'Lab spike', s: [[2, 10], [2, 500], [2, 10]] },
  load: { name: 'Load', s: [[30, 50], [120, 50], [30, 0]] },
  stress: { name: 'Stress', s: [[30, 100], [30, 200], [30, 400], [30, 800], [30, 0]] },
  soak: { name: 'Soak', s: [[300, 100], [14400, 100], [300, 0]] },
};
const dur = s => s >= 3600 && s % 3600 === 0 ? s / 3600 + 'h' : s >= 60 && s % 60 === 0 ? s / 60 + 'm' : s + 's';
export function u9Stages(el) {
  let rows = PRESETS.spike.s.map(r => [...r]), preset = 'spike';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(+v) || 0));
  const output = () => {
    let t = 0;
    const pts = [[0, 1]];
    rows.forEach(([d, v]) => { t += d; pts.push([t, v]); });
    const peak = Math.max(...rows.map(r => r[1]));
    $(el, '[data-out]').innerHTML = `${vuChart(pts, 'time in seconds')}
      <div class="small" style="margin:6px 0">Total duration <strong>${t} s</strong> · peak <strong>${peak} VUs</strong></div>
      <pre class="code" style="margin:0">${esc(`export const options = {\n    stages: [\n${rows.map(([d, v]) => `        { duration: '${dur(d)}', target: ${v} },`).join('\n')}\n    ],\n};`)}</pre>`;
  };
  const inp = 'width:100%;min-width:0;padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:var(--sunken);color:var(--ink);font-family:var(--mono)';
  const render = () => {
    el.innerHTML = `${bench('sliders', 'Build the stages', 'Edit and watch the ramp')}
    <div class="bench-body">
      <div class="controls" style="margin-bottom:10px">${seg(Object.entries(PRESETS).map(([k, v]) => [k, v.name]), preset)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 40px;gap:6px;max-width:420px;margin-bottom:10px">
        <span class="tiny muted">duration (seconds)</span><span class="tiny muted">target (VUs)</span><span></span>
        ${rows.map(([d, v], i) => `<input type="number" min="1" value="${d}" data-r="${i}" data-c="0" aria-label="Stage ${i + 1} duration" style="${inp}"><input type="number" min="0" value="${v}" data-r="${i}" data-c="1" aria-label="Stage ${i + 1} target" style="${inp}"><button type="button" class="btn sm" data-del="${i}" aria-label="Remove stage ${i + 1}" ${rows.length === 1 ? 'disabled' : ''}>✕</button>`).join('')}
      </div>
      <button type="button" class="btn sm" data-add ${rows.length >= 8 ? 'disabled' : ''} style="margin-bottom:10px"><i class="ph ph-plus"></i>Add stage</button>
      <div data-out></div>
    </div>`;
    output();
  };
  on(el, '.seg button', 'click', (e, b) => { preset = b.dataset.v; rows = PRESETS[preset].s.map(r => [...r]); render(); });
  on(el, 'input[data-r]', 'input', (e, t) => {
    if (t.value === '') return;
    rows[+t.dataset.r][+t.dataset.c] = t.dataset.c === '0' ? clamp(t.value, 1, 86400) : clamp(t.value, 0, 100000);
    output();
  });
  on(el, '[data-add]', 'click', () => { rows.push([...rows[rows.length - 1]]); render(); });
  on(el, '[data-del]', 'click', (e, b) => { rows.splice(+b.dataset.del, 1); render(); });
  render();
}
