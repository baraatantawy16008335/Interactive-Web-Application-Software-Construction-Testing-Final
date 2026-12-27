// Unit 7 widgets: Design by Contract (contract tracer, classifiers, invariant checker).
import { bench, $, $$, on, seg, esc } from '../viz.js';
import { sorter } from './sorter.js';

// ---------------------------------------------------------------- trace one call through the contract
export function u7Contract(el) {
  let bal = 100, amt = 30, impl = 'ok';
  const IMPL = [['ok', 'Correct'], ['fee', 'Bug: hidden fee of 1'], ['skip', 'Bug: never updates']];
  el.innerHTML = `${bench('handshake', 'Withdraw(amount): who broke the contract?', 'Change the values, read the checks')}
    <div class="bench-body">
      <div class="controls">
        <div class="field"><label for="u7b">opening balance</label><input id="u7b" class="num" type="number" value="${bal}" style="width:100%"></div>
        <div class="field"><label for="u7a">amount</label><input id="u7a" class="num" type="number" value="${amt}" style="width:100%"></div>
      </div>
      <p class="small muted" style="margin-bottom:6px">Implementation of the method body</p>
      ${seg(IMPL, impl)}
      <div data-out style="margin-top:14px" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const rows = [];
    let verdict = null, result = null;
    const check = (name, text, ok, blame) => {
      if (verdict) { rows.push([name, text, null]); return; }
      rows.push([name, text, ok]);
      if (!ok) verdict = blame;
    };
    const after = impl === 'ok' ? bal - amt : impl === 'fee' ? bal - amt - 1 : bal;
    check('Constructor precondition', `opening (${bal}) >= 0`, bal >= 0, ['Caller', 'The object was created with an invalid opening balance. It is rejected, so no account exists.']);
    check('Invariant (before)', `balance (${bal}) >= 0`, bal >= 0, ['Implementer', 'The object was already inconsistent.']);
    check('Precondition 1', `amount (${amt}) > 0`, amt > 0, ['Caller', 'An exception is raised before anything changes.']);
    check('Precondition 2', `amount (${amt}) <= balance (${bal})`, amt <= bal, ['Caller', 'An exception is raised before anything changes.']);
    check('Postcondition', `new balance (${after}) == ${bal} - ${amt}`, after === bal - amt, ['Implementer', 'The method did not do what it promised. It is a bug in the body.']);
    check('Invariant (after)', `balance (${after}) >= 0`, after >= 0, ['Implementer', 'The method left the object in an invalid state.']);
    if (!verdict) result = after;
    $(el, '[data-out]').innerHTML = rows.map(([n, t, ok]) => `<div style="display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap;padding:8px 12px;margin-bottom:6px;border:1px solid ${ok === false ? 'var(--bad)' : 'var(--line)'};border-radius:10px;background:${ok === false ? 'var(--bad-soft)' : ok ? 'var(--good-soft)' : 'transparent'};opacity:${ok === null ? .5 : 1}">
        <div style="min-width:0"><div class="small"><strong>${n}</strong></div><code style="overflow-wrap:anywhere">${esc(t)}</code></div>
        <span class="small" style="color:${ok === false ? 'var(--bad)' : ok ? 'var(--good)' : 'var(--muted)'}">${ok === null ? 'not reached' : ok ? 'passes' : 'FAILS'}</span></div>`).join('')
      + `<p style="margin-top:10px">${verdict ? `<strong style="color:var(--bad)">${verdict[0]}'s fault.</strong> ${verdict[1]}` : `<strong style="color:var(--good)">Contract honoured.</strong> Returns ${result}.`}</p>`;
  };
  const read = (sel, d) => { const s = $(el, sel).value; return s === '' || !Number.isFinite(+s) ? d : +s; };
  el.addEventListener('input', () => { bal = read('#u7b', bal); amt = read('#u7a', amt); draw(); });
  on(el, '.seg button', 'click', (e, b) => {
    impl = b.dataset.v;
    $$(el, '.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw();
  });
  draw();
}

// ---------------------------------------------------------------- precondition / postcondition / invariant
export function u7Classify(el) {
  const P = 'Precondition', Q = 'Postcondition', I = 'Invariant';
  sorter(el, {
    id: 'u7-classify', icon: 'list-checks', title: 'Which kind of contract clause?', options: [P, Q, I], cols: 240,
    items: [
      { t: 'The list passed to <code>average()</code> is not empty.', a: P, why: 'Input must be valid before execution.' },
      { t: 'The returned discount is between 0 and 100.', a: Q, why: 'A property of the returned value.' },
      { t: 'A queue object never holds more than its capacity.', a: I, why: 'A valid range that holds for the whole lifespan.' },
      { t: 'The file is open before <code>read()</code> is called.', a: P, why: 'The object must be in a specific state before invoking.' },
      { t: 'After <code>save()</code>, a log entry has been written.', a: Q, why: 'A promised side effect.' },
      { t: '<code>total</code> always equals the sum of the line prices.', a: I, why: 'A derived value kept consistent with the state.' },
      { t: 'The database connection is initialized before the report runs.', a: P, why: 'Required dependency available.' },
      { t: 'After <code>sort(a)</code>, the elements are in ascending order.', a: Q, why: 'State modified as expected.' },
    ],
  });
}

// ---------------------------------------------------------------- caller or implementer
export function u7Blame(el) {
  const C = "Caller's bug", M = "Implementer's bug";
  sorter(el, {
    id: 'u7-blame', icon: 'scales', title: 'Whose bug is it?', options: [C, M], cols: 260,
    items: [
      { t: '<code>requires: n &gt;= 0</code>. Someone calls <code>factorial(-3)</code> and it loops until the stack overflows.', a: C, why: 'The precondition was violated.' },
      { t: '<code>effects: returns the largest element</code>. For [-5, -2] (non-empty, as required) it returns 0.', a: M, why: 'Valid input, wrong result.' },
      { t: '<code>requires: the cart is not empty</code>. The page calls <code>checkout()</code> on an empty cart.', a: C, why: 'Required state was not met.' },
      { t: '<code>effects: stock decreases by qty</code>. A valid order succeeds but stock is unchanged.', a: M, why: 'Postcondition violated.' },
      { t: '<code>invariant: balance &gt;= 0</code>. A valid <code>withdraw</code> leaves the balance at -10.', a: M, why: 'A public method broke the invariant.' },
      { t: '<code>requires: user is logged in</code>. A script calls <code>deletePost()</code> with no session.', a: C, why: 'The caller skipped the precondition.' },
    ],
  });
}

// ---------------------------------------------------------------- invariant around public methods
export function u7Invariant(el) {
  const PRICES = [30, 45, 20, 60, 15];
  let cart, log;
  const reset = () => { cart = { items: [], total: 0 }; log = [['new Cart()', true, 'Constructor: the invariant holds from creation.']]; broken = false; };
  let broken = false;
  const sum = () => cart.items.reduce((s, v) => s + v, 0);
  const holds = () => cart.total === sum() && cart.items.length <= 3;
  el.innerHTML = `${bench('shield-check', 'Cart: watch the invariant', 'Call public methods')}
    <div class="bench-body">
      <pre class="code" style="margin-bottom:12px">invariant: total == sum of item prices
           items.Count &lt;= 3</pre>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn sm" data-op="add">Add(item)</button>
        <button class="btn sm" data-op="remove">RemoveLast()</button>
        <button class="btn sm" data-op="bug">RemoveFast() (buggy)</button>
        <button class="btn sm" data-op="addbug">AddNoLimit() (buggy)</button>
        <button class="btn sm" data-op="reset"><i class="ph ph-arrow-counter-clockwise"></i>Reset</button>
      </div>
      <div data-out style="margin-top:14px" aria-live="polite"></div>
    </div>`;
  const draw = () => {
    const ok = holds();
    $(el, '[data-out]').innerHTML = `<div class="readout" style="margin-top:0;margin-bottom:10px">
        <div><div class="k">items</div><div class="v">[${cart.items.join(', ')}]</div></div>
        <div><div class="k">total</div><div class="v">${cart.total}</div></div>
        <div><div class="k">invariant</div><div class="v" style="color:var(${ok ? '--good' : '--bad'})">${ok ? 'holds' : 'BROKEN'}</div></div></div>`
      + log.slice(-4).reverse().map(([n, good, note]) => `<div style="padding:8px 12px;margin-bottom:6px;border:1px solid var(${good ? '--line' : '--bad'});border-radius:10px;background:${good ? 'transparent' : 'var(--bad-soft)'}"><code>${esc(n)}</code><div class="small muted">${note}</div></div>`).join('');
  };
  on(el, '[data-op]', 'click', (e, b) => {
    const op = b.dataset.op;
    if (op === 'reset') { reset(); draw(); return; }
    const name = { add: 'Add(item)', remove: 'RemoveLast()', bug: 'RemoveFast()', addbug: 'AddNoLimit()' }[op];
    if (broken) { log.push([name, false, 'Check before the method FAILS: the object is already inconsistent. Fix the bug first (press Reset).']); draw(); return; }
    if (op === 'add' && cart.items.length >= 3) { log.push([name, true, 'Precondition fails (cart is full): exception, caller\'s fault. Nothing changed, the invariant still holds.']); draw(); return; }
    if ((op === 'remove' || op === 'bug') && !cart.items.length) { log.push([name, true, 'Precondition fails (cart is empty): exception, caller\'s fault. Nothing changed.']); draw(); return; }
    if (op === 'add' || op === 'addbug') { const p = PRICES[cart.items.length % PRICES.length]; cart.items.push(p); cart.total += p; }
    else { const p = cart.items.pop(); if (op === 'remove') cart.total -= p; }
    broken = !holds();
    log.push([name, !broken, broken
      ? `Before: holds. After: FAILS (${cart.total !== sum() ? `total is ${cart.total} but the items add up to ${sum()}` : `${cart.items.length} items, limit is 3`}). Bug in the class.`
      : 'Before: holds. After: holds.']);
    draw();
  });
  reset(); draw();
}

// ---------------------------------------------------------------- hands-on: the forecast postcondition
export function u7Forecast(el) {
  const Y = 'Meets the contract', N = 'Breaks it';
  sorter(el, {
    id: 'u7-forecast', icon: 'cloud-sun', title: 'GET /WeatherForecast: is this response allowed?', hint: 'Judge each response against what the lecture code guarantees.', options: [Y, N], cols: 240,
    items: [
      { t: '5 forecasts, first date is tomorrow, temperatures 46, 33, -8, -9, 12', a: Y, why: 'Right count, dates and range.' },
      { t: 'An item with <code>"temperatureC": -20</code>', a: Y, why: 'The lower bound of Next(-20, 55) is included.' },
      { t: 'An item with <code>"temperatureC": 55</code>', a: N, why: 'The upper bound is excluded.' },
      { t: 'Only 4 forecasts in the array', a: N, why: 'Range(1, 5) always yields 5.' },
      { t: 'The first forecast is dated today', a: N, why: 'index starts at 1, so the first date is tomorrow.' },
      { t: 'An item with <code>"summary": "Rainy"</code>', a: N, why: 'Not one of the 10 Summaries.' },
    ],
  });
}
