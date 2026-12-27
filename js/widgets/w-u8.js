// Unit 8 widgets: TDD, integration and E2E testing, Jest, Playwright.
import { bench, on, seg, esc } from '../viz.js';
import { sorter } from './sorter.js';

const pre = (s) => `<pre class="code" style="margin:6px 0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(s)}</pre>`;
const tag = (txt, kind) => {
  const c = kind === 'good' ? 'var(--good)' : kind === 'bad' ? 'var(--bad)' : 'var(--muted)';
  const bg = kind === 'good' ? 'var(--good-soft)' : kind === 'bad' ? 'var(--bad-soft)' : 'var(--sunken)';
  return `<span style="display:inline-block;padding:2px 9px;border-radius:999px;border:1px solid ${c};background:${bg};color:${c};font-size:12px;font-family:var(--mono);margin:2px 4px 2px 0">${txt}</span>`;
};
const note = (html) => `<div class="small" style="padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--surface-2);margin-top:10px">${html}</div>`;
const row = (html) => `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${html}</div>`;
const stepper = (i, n) => row(`<button class="btn sm" data-a="back" ${i === 0 ? 'disabled' : ''}>Back</button><button class="btn sm" data-a="next" ${i === n - 1 ? 'disabled' : ''}>Next step</button><button class="btn sm" data-a="reset"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button>`);

// ---------------------------------------------------------------- u8TddCycle
export function u8TddCycle(el) {
  const T1 = `test('2 is even', () => {\n  expect(isEven(2)).toBe(true);\n});`;
  const T2 = `test('3 is not even', () => {\n  expect(isEven(3)).toBe(false);\n});`;
  const S = [
    ['RED', T1, '// isEven() is not written yet', [['2 is even', false]], 'Write one small test first. It fails: <code>isEven is not defined</code>. That is expected.'],
    ['GREEN', T1, `function isEven(n) {\n  return true;   // the minimum\n}`, [['2 is even', true]], 'Write the minimum code that passes. It looks silly, but it is all the tests ask for.'],
    ['RED', T1 + '\n' + T2, `function isEven(n) {\n  return true;\n}`, [['2 is even', true], ['3 is not even', false]], 'Add the next test. It fails and shows what the code still cannot do.'],
    ['GREEN', T1 + '\n' + T2, `function isEven(n) {\n  if (n % 2 === 0) {\n    return true;\n  } else {\n    return false;\n  }\n}`, [['2 is even', true], ['3 is not even', true]], 'Now write enough real logic to pass both.'],
    ['REFACTOR', T1 + '\n' + T2, `function isEven(n) {\n  return n % 2 === 0;\n}`, [['2 is even', true], ['3 is not even', true]], 'Clean the structure without changing behaviour. Re-run: still green. Then repeat the cycle.'],
  ];
  let i = 0;
  const render = () => {
    const [ph, tests, impl, res, why] = S[i];
    const col = { RED: 'var(--bad)', GREEN: 'var(--good)', REFACTOR: 'var(--accent)' }[ph];
    el.innerHTML = `${bench('arrows-clockwise', 'Red, Green, Refactor on isEven (extra example)', `step ${i + 1}/${S.length}`)}
    <div class="bench-body">
      <div style="display:flex;gap:6px;margin-bottom:8px">${['RED', 'GREEN', 'REFACTOR'].map(p => `<div style="flex:1;text-align:center;padding:6px 2px;border-radius:8px;font-size:12px;font-weight:700;border:2px solid ${p === ph ? col : 'var(--line)'};color:${p === ph ? col : 'var(--muted)'}">${p}</div>`).join('')}</div>
      <div class="tiny muted">Tests</div>${pre(tests)}
      <div class="tiny muted">Code</div>${pre(impl)}
      <div>${res.map(([n, ok]) => tag((ok ? 'PASS ' : 'FAIL ') + n, ok ? 'good' : 'bad')).join('')}</div>
      ${note(why)}${stepper(i, S.length)}
    </div>`;
  };
  on(el, '[data-a]', 'click', (e, b) => { const a = b.dataset.a; i = a === 'next' ? Math.min(i + 1, S.length - 1) : a === 'back' ? Math.max(i - 1, 0) : 0; render(); });
  render();
}

// ---------------------------------------------------------------- u8Integration
export function u8Integration(el) {
  const M = ['Checkout', 'PaymentService', 'Database'];
  const ready = [true, true, false];
  const render = () => {
    const role = M.map((_, i) => {
      if (ready[i]) return 'real';
      if (i > 0 && ready[i - 1]) return 'stub';
      if (i < 2 && ready[i + 1]) return 'driver';
      return 'none';
    });
    const nReady = ready.filter(Boolean).length;
    const needs = role.map((r, i) => r === 'stub' ? `a <strong>stub</strong> for ${M[i]} (dummy implementation answering ${M[i - 1]})` : r === 'driver' ? `a <strong>driver</strong> in place of ${M[i]} (test code that calls ${M[i + 1]})` : '').filter(Boolean);
    const msg = nReady === 0 ? 'Nothing is built yet, so there is nothing to test.'
      : nReady === 3 ? 'All three are real: integrate them and test the interfaces. No stubs or drivers needed.'
        : 'To test what exists now you need ' + needs.join(' and ') + '.';
    el.innerHTML = `${bench('puzzle-piece', 'Stub or driver?', 'Toggle what is built')}
    <div class="bench-body">
      <p class="small muted">Calls go downward. Tap a module to mark it built or not built.</p>
      ${M.map((m, i) => {
        const r = role[i];
        const c = r === 'real' ? 'var(--good)' : r === 'none' ? 'var(--line)' : 'var(--accent)';
        const label = { real: 'real code', stub: 'STUB stands in', driver: 'DRIVER stands in', none: 'not built' }[r];
        return `${i ? '<div style="text-align:center;color:var(--muted)">&darr; calls</div>' : ''}<button type="button" data-i="${i}" aria-pressed="${ready[i]}" style="display:flex;justify-content:space-between;gap:8px;width:100%;max-width:420px;margin:0 auto;padding:10px 12px;border-radius:10px;border:2px ${ready[i] ? 'solid' : 'dashed'} ${c};background:var(--sunken);color:var(--ink);cursor:pointer;font:inherit"><strong>${m}</strong><span class="small" style="color:${c === 'var(--line)' ? 'var(--muted)' : c}">${label}</span></button>`;
      }).join('')}
      ${note(msg)}
    </div>`;
  };
  on(el, '[data-i]', 'click', (e, b) => { const i = +b.dataset.i; ready[i] = !ready[i]; render(); });
  render();
}

// ---------------------------------------------------------------- u8Which
export function u8Which(el) {
  sorter(el, {
    id: 'u8Which', icon: 'sort-ascending', title: 'TDD, integration or end-to-end?', hint: 'Pick the best match for each situation.',
    options: ['TDD', 'Integration', 'E2E'],
    items: [
      { t: 'Before coding a discount rule, you write a failing test for it.', a: 'TDD', why: 'Test-first development.' },
      { t: 'You check that the order service and the inventory service agree on the message format.', a: 'Integration', why: 'Interface between components.' },
      { t: 'A script registers a user, buys a ticket and checks the email, all on a production-like site.', a: 'E2E', why: 'Whole user workflow.' },
      { t: 'The API layer is tested together with a real test database.', a: 'Integration', why: 'Components combined and tested as a group.' },
      { t: 'You clean up a function while a suite written beforehand stays green.', a: 'TDD', why: 'The Refactor step.' },
      { t: 'You verify the checkout journey from the first click to the confirmation page.', a: 'E2E', why: 'Start to finish, from the user view.' },
    ],
  });
}

// ---------------------------------------------------------------- u8Jest
const CASES = [
  ['expect(5).toBe(5);', true, 'Same primitive value.'],
  ['expect([1, 2]).toBe([1, 2]);', false, 'Two different arrays. toBe uses Object.is, which compares the reference.'],
  ['expect([1, 2]).toEqual([1, 2]);', true, 'toEqual compares contents deeply.'],
  ['expect({ id: 1 }).toBe({ id: 1 });', false, 'Two separate objects. Use toEqual.'],
  ["const u = { id: 1 };\nexpect(u).toBe(u);", true, 'One object, so it is the same reference.'],
  ["expect('5').toBe(5);", false, 'A string is not a number.'],
  ['expect([1, 2]).toContain(2);', true, 'The array contains 2.'],
  ["expect('abc').toMatch(/a/);", true, 'The string matches the pattern.'],
  ["expect({ id: 1 }).toHaveProperty('name');", false, 'There is no name property.'],
  ['expect(0).toBeDefined();', true, '0 is a value. Only undefined fails.'],
  ['expect(5).not.toBe(5);', false, 'not flips the matcher, and 5 is 5.'],
  ['// extra example, not on the slides\nexpect([1, 2]).toHaveLength(2);', true, 'The length is 2.'],
  ["// extra example, not on the slides\nexpect(() => JSON.parse('{')).toThrow();", true, 'The function throws. toThrow needs a function, not the result of a call.'],
];
export function u8Jest(el) {
  let i = 0, pick = null, right = 0, done = 0;
  const render = () => {
    const [src, ok, why] = CASES[i];
    el.innerHTML = `${bench('check-square', 'Mini test runner: predict first', `<span class="num">${right}/${done}</span> correct`)}
    <div class="bench-body">
      <div class="tiny muted">Test ${i + 1} of ${CASES.length}</div>${pre(src)}
      ${row(`<button class="btn sm" data-p="1" ${pick !== null ? 'disabled' : ''}>I predict PASS</button><button class="btn sm" data-p="0" ${pick !== null ? 'disabled' : ''}>I predict FAIL</button>`)}
      ${pick === null ? note('Predict, then the runner shows the result.') : note(`${tag(ok ? 'PASS' : 'FAIL', ok ? 'good' : 'bad')} <strong>${pick === ok ? 'You were right.' : 'Not quite.'}</strong> ${why}`)}
      ${row(`<button class="btn sm" data-next ${pick === null ? 'disabled' : ''}>${i === CASES.length - 1 ? 'Start again' : 'Next test'}</button>`)}
    </div>`;
  };
  on(el, '[data-p]', 'click', (e, b) => { if (pick !== null) return; pick = b.dataset.p === '1'; done++; if (pick === CASES[i][1]) right++; render(); });
  on(el, '[data-next]', 'click', () => { if (i === CASES.length - 1) { i = 0; right = 0; done = 0; } else i++; pick = null; render(); });
  render();
}

// ---------------------------------------------------------------- u8Hooks
export function u8Hooks(el) {
  let n = 2, i = 0;
  const log = () => {
    const out = [['beforeAll', 'once, before the first test (e.g. connect to the test database)']];
    'ABC'.slice(0, n).split('').forEach(t => out.push(
      ['  beforeEach', `before test ${t} (e.g. prepare fresh data)`],
      ['    >> test ' + t, `test ${t} runs`],
      ['  afterEach', `after test ${t} (e.g. clean up its data)`]));
    out.push(['afterAll', 'once, after the last test (e.g. close the connection)']);
    return out;
  };
  const render = () => {
    const L = log(), shown = L.slice(0, i);
    const count = k => shown.filter(x => x[0].trim() === k).length;
    el.innerHTML = `${bench('list-numbers', 'Hook order tracer', `${i}/${L.length} lines`)}
    <div class="bench-body">
      <div class="controls">${seg([['2', '2 tests'], ['3', '3 tests']], String(n))}</div>
      <pre class="code" style="min-height:${L.length * 1.55 + 1}em;margin:10px 0 6px">${shown.map(x => esc(x[0])).join('\n') || 'Press Next to run the suite.'}</pre>
      <div>${['beforeAll', 'beforeEach', 'afterEach', 'afterAll'].map(k => tag(`${k} x${count(k)}`)).join('')}</div>
      ${note(i ? L[i - 1][1] : 'Guess the next line before you press.')}
      ${row(`<button class="btn sm" data-a="next" ${i === L.length ? 'disabled' : ''}>Next line</button><button class="btn sm" data-a="all">Run all</button><button class="btn sm" data-a="reset"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button>`)}
    </div>`;
  };
  on(el, '.seg button', 'click', (e, b) => { n = +b.dataset.v; i = 0; render(); });
  on(el, '[data-a]', 'click', (e, b) => { const L = log().length, a = b.dataset.a; i = a === 'next' ? Math.min(i + 1, L) : a === 'all' ? L : 0; render(); });
  render();
}

// ---------------------------------------------------------------- u8Mock
export function u8Mock(el) {
  let mode = 'real', db = 'up';
  const render = () => {
    const real = mode === 'real';
    const pass = !real || db === 'up';
    const boxes = ['GET /users route', 'getUsers()', real ? (db === 'down' ? 'Real database (DOWN)' : 'Real database') : 'Mocked result'];
    const err = !real && db === 'error';
    el.innerHTML = `${bench('plugs', 'Real dependency or mock?', 'Test: success path expects 200')}
    <div class="bench-body">
      <div class="controls">${seg([['real', 'Real getUsers'], ['mock', 'jest.mock']], mode)} ${seg(real ? [['up', 'DB up'], ['down', 'DB down']] : [['up', 'Resolves'], ['error', 'Rejects']], db)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:12px">${boxes.map((b, i) => `${i ? '<span class="muted">&rarr;</span>' : ''}<span style="padding:6px 10px;border-radius:8px;border:2px solid ${i === 2 ? (real ? (db === 'down' ? 'var(--bad)' : 'var(--line)') : 'var(--good)') : 'var(--line)'};background:var(--sunken);font-size:12px">${b}</span>`).join('')}</div>
      <div style="margin-top:10px">
        ${err ? tag('PASS error test: got 500', 'good') : tag(pass ? 'PASS got 200' : 'FAIL got 500', pass ? 'good' : 'bad')}
        ${tag('time: ' + (real ? (db === 'down' ? 'waits for timeout' : 'about 800 ms') : 'about 10 ms'))}
        ${tag('isolated: ' + (real ? 'no' : 'yes'), real ? 'bad' : 'good')}
      </div>
      ${note(real ? (db === 'down' ? 'The route code is correct, yet the test fails because the database is down. The result tells you nothing about your logic.' : 'It passes, but it depends on a network, a connection string and whatever data is stored. Timings are illustrative.') : (err ? 'The mock rejects on demand, so you can test the catch branch without breaking a real database. This test expects 500.' : 'The test chooses the data. It checks only the route logic, so it is fast and repeatable. Note: getUsers.js itself is now not covered.'))}
    </div>`;
  };
  on(el, '.seg button', 'click', (e, b) => {
    const v = b.dataset.v;
    if (v === 'real' || v === 'mock') { mode = v; db = 'up'; } else db = v;
    render();
  });
  render();
}

// ---------------------------------------------------------------- u8Pyramid
export function u8Pyramid(el) {
  const L = [
    ['e2e', 'E2E', 36, 1, 'Slow', 'High cost: browser, environment, data', 'Few: critical user journeys', 'Broken user flows, frontend calling the wrong endpoint, UI problems', 'Add a product in the shop and verify the cart. High confidence.'],
    ['int', 'Integration', 66, 2, 'Medium', 'Medium: services and a database', 'Some', 'Interface mismatches, data transformation and communication failures', 'Send an add-product request and check the cart in the database.'],
    ['unit', 'Unit', 100, 3, 'Fast', 'Low', 'Many', 'Wrong logic inside one function or module', 'calculateTotal(100, 2) returns 200.'],
  ];
  let cur = 'unit';
  const render = () => {
    const s = L.find(x => x[0] === cur);
    el.innerHTML = `${bench('triangle', 'The testing pyramid', 'Tap a layer')}
    <div class="bench-body">
      ${L.map(x => `<button type="button" data-l="${x[0]}" aria-pressed="${x[0] === cur}" style="display:block;width:${x[2]}%;margin:4px auto;padding:12px 4px;border-radius:8px;border:2px solid ${x[0] === cur ? 'var(--accent)' : 'var(--line)'};background:${x[0] === cur ? 'var(--accent-soft)' : 'var(--sunken)'};color:var(--ink);font:inherit;font-weight:700;cursor:pointer">${x[1]}</button>`).join('')}
      ${note(`<strong>${s[1]}</strong><br>Speed: ${s[4]}<br>Cost: ${s[5]}<br>How many: ${s[6]}<br>Catches: ${s[7]}<br>Example: ${esc(s[8])}`)}
    </div>`;
  };
  on(el, '[data-l]', 'click', (e, b) => { cur = b.dataset.l; render(); });
  render();
}

// ---------------------------------------------------------------- u8Locator
const LOC = [
  ['<button class="btn btn-warning">Add to cart</button>', [
    ["getByRole('button', { name: 'Add to cart' })", 1, 'Best: role plus visible name is how a user finds it. Styling changes do not break it.'],
    ["locator('button.btn-warning')", 0, 'Breaks when the colour or CSS class changes, and may match several buttons.'],
    ["locator('div > div:nth-child(3) > button')", 0, 'Depends on the page structure. Any layout change breaks it.']]],
  ['<label for="e">Email</label>\n<input id="e" type="email">', [
    ["locator('input').first()", 0, 'Picks whatever input comes first. A new field changes the target.'],
    ["getByLabel('Email')", 1, 'Best for labeled form fields.'],
    ["getByPlaceholder('Email')", 0, 'This input has no placeholder, so nothing matches.']]],
  ['<input placeholder="Search">', [
    ["getByText('Search')", 0, 'Placeholder text is an attribute, not visible page text.'],
    ["locator('#root input:nth-of-type(1)')", 0, 'Tied to internal structure.'],
    ["getByPlaceholder('Search')", 1, 'Best for inputs with placeholder text.']]],
  ['<span data-testid="cart-total">$28.30</span>', [
    ["getByText('$28.30')", 0, 'The price changes with the cart, so the locator stops matching.'],
    ["getByTestId('cart-total')", 1, 'A stable test identifier survives changing text and styling.'],
    ["locator('span')", 0, 'Matches many spans. Strict mode makes the action fail.']]],
];
export function u8Locator(el) {
  let i = 0, pick = null;
  const render = () => {
    const [html, opts] = LOC[i];
    el.innerHTML = `${bench('crosshair', 'Pick the best locator', `element ${i + 1}/${LOC.length}`)}
    <div class="bench-body">
      ${pre(html)}
      ${opts.map((o, k) => `<button type="button" class="btn sm" data-k="${k}" style="display:block;width:100%;text-align:left;margin:6px 0;height:auto;white-space:normal;overflow-wrap:anywhere;font-family:var(--mono);${pick !== null && (k === pick || o[1]) ? `border-color:${o[1] ? 'var(--good)' : 'var(--bad)'};color:${o[1] ? 'var(--good)' : 'var(--bad)'}` : ''}">${esc(o[0])}</button>`).join('')}
      ${pick === null ? note('Which one would a user recognise?') : note(`${tag(opts[pick][1] ? 'Good choice' : 'Fragile', opts[pick][1] ? 'good' : 'bad')} ${opts[pick][2]}`)}
      ${row(`<button class="btn sm" data-next>${i === LOC.length - 1 ? 'Start again' : 'Next element'}</button>`)}
    </div>`;
  };
  on(el, '[data-k]', 'click', (e, b) => { pick = +b.dataset.k; render(); });
  on(el, '[data-next]', 'click', () => { i = (i + 1) % LOC.length; pick = null; render(); });
  render();
}
