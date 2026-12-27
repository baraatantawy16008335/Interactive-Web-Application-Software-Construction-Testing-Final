// Unit 6 simulators: Design Abstractions & Layered Design.
import { bench, on, seg } from '../viz.js';
import { sorter } from './sorter.js';

const box = 'border:1px solid var(--line);border-radius:10px;padding:10px 12px;';

// 1. Which kind of abstraction?
export function u6Abstraction(el) {
  const F = 'Functional', D = 'Data', C = 'Control';
  sorter(el, {
    id: 'u6-abstraction', icon: 'shapes', title: 'Functional, data or control?',
    hint: 'What is being hidden: a task, data, or the flow of execution?', options: [F, D, C], cols: 250,
    items: [
      { t: '<code>CalculateTotal()</code> on a shopping cart', a: F, why: 'A method that wraps one task.' },
      { t: 'A <code>Stack</code> offering only push and pop', a: D, why: 'An ADT: operations without exposing storage.' },
      { t: '<code>RetryWith<wbr>ExponentialBackoff(<wbr>ExecuteProcess)</code>', a: C, why: 'Hides the loop, the condition and the waiting.' },
      { t: 'A dictionary of courses and grades', a: D, why: 'Student record example: an abstract data type.' },
      { t: 'A DSL command to switch a machine on or off', a: C, why: 'DSLs express control flow in domain terms.' },
      { t: '<code>GenerateInvoice()</code>', a: F, why: 'Related functionality behind one call.' },
      { t: 'A linked list with insert, delete and traverse', a: D, why: 'A data structure encapsulating how elements are organized.' },
      { t: '<code>AddToCart(Cart, Item)</code>', a: F, why: 'The Functions item of the cart example.' },
    ],
  });
}

// 2. Same interface, different hidden implementation
export function u6ADT(el) {
  const st = { impl: 'array', items: ['A', 'B'], last: 'Stack holds A, then B on top.' };
  const render = () => {
    const inside = st.impl === 'array'
      ? `<div class="small muted">array slots</div><div style="display:flex;gap:4px;flex-wrap:wrap">${[0, 1, 2, 3, 4, 5].map(i => `<span style="${box}min-width:44px;text-align:center;font-family:var(--mono)"><span class="tiny muted">[${i}]</span><br>${st.items[i] || '·'}</span>`).join('')}</div>`
      : `<div class="small muted">linked nodes, head first</div><div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;font-family:var(--mono)">${[...st.items].reverse().map(v => `<span style="${box}">${v} | next</span><span>→</span>`).join('')}<span>null</span></div>`;
    el.innerHTML = `${bench('eye-slash', 'One ADT, two implementations', 'Data abstraction')}
    <div class="bench-body">
      <div class="controls" style="margin-bottom:12px">${seg([['array', 'Array inside'], ['list', 'Linked list inside']], st.impl)}
        <div style="display:flex;gap:8px"><button class="btn sm primary" data-act="push" ${st.items.length >= 6 ? 'disabled' : ''}>Push</button><button class="btn sm" data-act="pop" ${st.items.length ? '' : 'disabled'}>Pop</button></div></div>
      <div style="${box}background:var(--sunken)"><div class="small muted">What the caller sees (the interface)</div><code>Push(x)</code> <code>Pop()</code><div style="margin-top:6px">${st.last}</div></div>
      <div style="${box}border-style:dashed;margin-top:10px"><div class="small muted" style="margin-bottom:4px">Hidden inside the abstraction</div>${inside}</div>
      <p class="small muted" style="margin-top:10px">Switch the inside: the interface and the results do not change.</p>
    </div>`;
  };
  on(el, '[data-v]', 'click', (e, b) => { st.impl = b.dataset.v; render(); });
  on(el, '[data-act]', 'click', (e, b) => {
    if (b.dataset.act === 'push' && st.items.length < 6) { const v = 'ABCDEF'[st.items.length]; st.items.push(v); st.last = `<code>Push("${v}")</code> done.`; }
    else if (b.dataset.act === 'pop' && st.items.length) st.last = `<code>Pop()</code> returned <strong>${st.items.pop()}</strong> (last in, first out).`;
    render();
  });
  render();
}

// 3. Follow a request down and back up through the layers
const LAYERS = [['ui', 'Presentation', 'monitor'], ['biz', 'Business', 'gear'], ['dal', 'Data Access', 'plugs-connected'], ['db', 'Database', 'database']];
const ACTIONS = {
  add: {
    label: 'Add 2 to cart',
    ok: [['ui', 'Captures the click and the quantity 2.'], ['biz', 'Applies the rule: quantity is positive and in stock. Passes.'], ['dal', 'CartRepository turns the request into a create operation.'], ['db', 'Stores the cart row.'], ['dal', 'Returns the saved row, hiding the SQL.'], ['biz', 'Calculates the new total.'], ['ui', 'Shows "Added. Total updated."']],
    skip: [['ui', 'Captures the click and the quantity 2.'], ['db', 'The screen runs SQL itself. No stock check, and the UI now depends on table names.'], ['ui', 'Shows "Added". It looks fine today, which is why this bug survives.']],
  },
  bad: {
    label: 'Add -3 to cart',
    ok: [['ui', 'Captures the input -3.'], ['biz', 'Applies the rule: quantity must be positive. <strong>Rejected.</strong> Nothing goes further down.'], ['ui', 'Shows "Quantity must be at least 1."']],
    skip: [['ui', 'Captures the input -3.'], ['db', 'The screen writes -3 straight to the table. <strong>Bad data is saved</strong> because the rule was never run.'], ['ui', 'Shows "Added". The cart total is now negative.']],
  },
  view: {
    label: 'View cart',
    ok: [['ui', 'Asks for the cart to display.'], ['biz', 'Checks this user may see the cart.'], ['dal', 'CartRepository performs a read.'], ['db', 'Returns rows.'], ['dal', 'Maps rows to cart objects.'], ['biz', 'Calculates total and discounts.'], ['ui', 'Draws the list and total.']],
    skip: [['ui', 'Asks for the cart.'], ['db', 'The screen queries the tables directly.'], ['ui', 'Has to calculate totals itself. Every other screen must copy that logic.']],
  },
};
export function u6Layers(el) {
  const st = { a: 'add', skip: false, i: 0 };
  const render = () => {
    const path = ACTIONS[st.a][st.skip ? 'skip' : 'ok'];
    const [cur, text] = path[st.i], seen = path.slice(0, st.i + 1).map(p => p[0]);
    const bad = st.skip && st.i > 0;
    el.innerHTML = `${bench('arrows-down-up', 'Follow a request through the layers', `step ${st.i + 1}/${path.length}`)}
    <div class="bench-body">
      <div class="controls" style="margin-bottom:12px">${seg(Object.entries(ACTIONS).map(([k, v]) => [k, v.label]), st.a)}
        <button class="chip" data-skip aria-pressed="${st.skip}"><i class="ph ph-bug"></i>Skip-a-layer bug</button></div>
      <div style="display:grid;gap:6px">${LAYERS.map(([k, name, icon]) => {
        const skipped = st.skip && (k === 'biz' || k === 'dal');
        const on_ = k === cur, col = bad ? 'var(--bad)' : 'var(--accent)';
        return `<div style="${box}display:flex;gap:10px;align-items:center;${on_ ? `border:2px solid ${col};` : ''}${skipped ? 'opacity:.4;text-decoration:line-through;' : seen.includes(k) ? '' : 'opacity:.55;'}"><i class="ph ph-${icon}"></i><strong>${name}</strong>${on_ ? `<span style="margin-left:auto;color:${col};font-size:13px">request is here</span>` : ''}</div>`;
      }).join('')}</div>
      <p style="margin-top:12px;min-height:48px;${bad ? 'color:var(--bad)' : ''}">${text}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm primary" data-act="next" ${st.i >= path.length - 1 ? 'disabled' : ''}><i class="ph ph-arrow-right"></i>Next</button><button class="btn sm" data-act="reset"><i class="ph ph-arrow-counter-clockwise"></i>Restart</button></div>
    </div>`;
  };
  on(el, '[data-v]', 'click', (e, b) => { st.a = b.dataset.v; st.i = 0; render(); });
  on(el, '[data-skip]', 'click', () => { st.skip = !st.skip; st.i = 0; render(); });
  on(el, '[data-act]', 'click', (e, b) => {
    st.i = b.dataset.act === 'next' ? Math.min(st.i + 1, ACTIONS[st.a][st.skip ? 'skip' : 'ok'].length - 1) : 0;
    render();
  });
  render();
}

// 4. Where does each layer run?
const TIERS = {
  two: {
    label: '2-tier', boxes: [['Tier 1: Client', ['Presentation']], ['Tier 2: Server', ['Business', 'Data Access']]],
    pros: ['Simpler architecture', 'Only two parts to build and connect'], cons: ['Business and data access sit together, so they are harder to change or scale separately'],
    note: 'Client-server. Pros and cons here are a summary: the slides only say it is simpler.',
  },
  three: {
    label: '3-tier', boxes: [['Tier 1: Client', ['Presentation']], ['Tier 2: Application server', ['Business']], ['Tier 3: Data / resources', ['Data Access', 'RDBMS, queues, mainframes']]],
    pros: ['Clear responsibilities', 'More modular, maintainable and scalable'], cons: ['More parts to build, deploy and connect'],
    note: 'The three logical layers of the lecture.',
  },
  n: {
    label: 'n-tier (extra)', boxes: [['Client', ['Presentation']], ['Web server', ['Serves pages, routes requests']], ['Application server', ['Business']], ['Cache / message queue', ['Speed and async work']], ['Data server', ['Data Access, database']]],
    pros: ['Each part can be scaled or replaced on its own'], cons: ['Most complex to deploy and debug', 'More network hops'],
    note: 'Extra: n-tier is not on the slides, which only name 2-tier and 3-tier.',
  },
};
export function u6Tiers(el) {
  let k = 'two';
  const render = () => {
    const t = TIERS[k];
    el.innerHTML = `${bench('tree-structure', 'Where does each layer run?', 'Switch the architecture')}
    <div class="bench-body">
      ${seg(Object.entries(TIERS).map(([v, x]) => [v, x.label]), k)}
      <div style="display:grid;gap:4px;margin-top:12px">${t.boxes.map(([name, parts], i) => `${i ? '<div style="text-align:center;color:var(--muted)">↕ network</div>' : ''}<div style="${box}"><div class="small muted">${name}</div>${parts.map(p => `<span class="chip accent" style="margin:3px 4px 0 0">${p}</span>`).join('')}</div>`).join('')}</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:12px">
        <div style="flex:1;min-width:200px"><strong style="color:var(--good)">Pros</strong><ul>${t.pros.map(p => `<li>${p}</li>`).join('')}</ul></div>
        <div style="flex:1;min-width:200px"><strong style="color:var(--bad)">Cons</strong><ul>${t.cons.map(p => `<li>${p}</li>`).join('')}</ul></div>
      </div>
      <p class="small muted">${t.note}</p>
    </div>`;
  };
  on(el, '[data-v]', 'click', (e, b) => { k = b.dataset.v; render(); });
  render();
}

// 5. Which layer owns it?
export function u6WhichLayer(el) {
  const P = 'Presentation', B = 'Business', D = 'Data Access';
  sorter(el, {
    id: 'u6-which-layer', icon: 'stack', title: 'Which layer?',
    hint: 'Assign each responsibility to its layer.', options: [P, B, D], cols: 250,
    items: [
      { t: 'Draw the checkout page layout', a: P, why: 'Visual aspects and user experience.' },
      { t: 'Apply a 10% discount to orders over a limit', a: B, why: 'A business rule and calculation.' },
      { t: 'Run the query that loads a customer', a: D, why: 'Retrieval from the data source (Read).' },
      { t: 'Capture what the user typed in a form', a: P, why: 'Capturing user input.' },
      { t: 'Approve, then ship, then invoice an order', a: B, why: 'A workflow.' },
      { t: 'A repository that deletes a record', a: D, why: 'CRUD lives here.' },
      { t: 'Refuse a withdrawal above the balance', a: B, why: 'Validation enforcing system behavior.' },
      { t: 'Call an external API to fetch stored data', a: D, why: 'External APIs are listed as data sources.' },
    ],
  });
}
