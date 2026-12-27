import { K, T, W, compare, steps, code, table, terms } from './helpers.js';

// ---------------------------------------------------------------- code samples (RAW)
const INDEX_JS = `
const express = require('express');
const app = express();

app.use(express.json());

app.get('/users', (req, res) => {
  res.status(200).json([{ id: 1, name: 'Menna Singergy' }, { id: 2, name: 'Nadeen Serag' }]);
});

module.exports = app;          // exported, no app.listen()`;

const PKG_JSON = `
"scripts": {
  "start": "nodemon index.js",
  "test": "jest"
},
"devDependencies": {
  "jest": "^29.7.0",
  "supertest": "^7.0.0"
}`;

const INDEX_TEST = `
const request = require('supertest');
const app = require('./index');

describe('GET /users', () => {
  it('GET /users should return a list of users', async () => {
    const response = await request(app).get('/users');

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(response.body.length).toBe(2);
    expect(response.body[0]).toHaveProperty('id');
    expect(response.body[0]).toHaveProperty('name');
  });
});`;

const HOOKS_JS = `
beforeAll(() => console.log('beforeAll  - runs ONCE at the start'));
afterAll(() => console.log('afterAll   - runs ONCE at the end'));
beforeEach(() => console.log('   beforeEach - before EVERY test'));
afterEach(() => console.log('   afterEach  - after EVERY test'));

describe('Hooks order', () => {
  it('test A', () => { console.log('   >> test A runs'); expect(1 + 1).toBe(2); });
  it('test B', () => { console.log('   >> test B runs'); expect(2 * 2).toBe(4); });
});`;

const SERVER_JS = `
const express = require('express');
const app = express();
const getUsers = require('./getUsers');

app.get('/users', async (req, res) => {
  try {
    // Call to database
    const users = await getUsers();
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: 'Failed to retrieve users' });
  }
});

module.exports = app;`;

const GETUSERS_JS = `
require('dotenv').config();
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({ id: Number, name: String });
const User = mongoose.models.User || mongoose.model('User', userSchema);

const getUsers = async () => {
  if (mongoose.connection.readyState !== 1) {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not configured');
    }
    await mongoose.connect(process.env.MONGODB_URI);
  }
  return User.find({}, { _id: 0, id: 1, name: 1 }).lean();
};

module.exports = getUsers;`;

const SERVER_TEST = `
const request = require('supertest');
const app = require('./server');
const getUsers = require('./getUsers');

// Mock the getUsers module
jest.mock('./getUsers');

describe('API Tests on Local Port', () => {
  it('GET /users should return a list of users with the required properties', async () => {
    getUsers.mockResolvedValue([
      { id: 1, name: 'Menna Singergy' },
      { id: 2, name: 'Nadeen Serag' }
    ]);

    const response = await request(app).get('/users');
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toMatch(/json/);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body[0]).toHaveProperty('id');
    expect(response.body[0]).toHaveProperty('name');
  });

  it('should return 500 when retrieving users fails', async () => {
    getUsers.mockRejectedValue(new Error('Database error'));
    const response = await request(app).get('/users');
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Failed to retrieve users' });
  });
});`;

const EXAMPLE_SPEC = `
import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Playwright/);
});

test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await page.getByRole('link', { name: 'Get started' }).click();
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
});`;

const FIRST_SPEC = `
import { test, expect } from '@playwright/test';

test('home page has a search box', async ({ page }) => {
  // 1. Navigate
  await page.goto('https://practicesoftwaretesting.com');

  // 2. Assert
  await expect(page.getByPlaceholder('Search')).toBeVisible();
});`;

const TC2 = `
test('Add Combination Pliers to cart', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com/');

  await page.locator('[data-test="search-query"]').fill('Combination Pliers');
  await page.locator('[data-test="search-submit"]').click();

  await page.locator('[data-test="product-name"]')
    .filter({ hasText: 'Combination Pliers' }).first().click();

  await page.locator('[data-test="add-to-cart"]').click();
  await page.locator('[data-test="nav-cart"]').click();

  await expect(page.locator('[data-test="product-title"]'))
    .toContainText('Combination Pliers');
});`;

const ORGANIZE = `
test.describe('Product Search', () => {            // suite: groups related tests

  test.beforeEach(async ({ page }) => {             // hook: setup before every test
    await page.goto('https://practicesoftwaretesting.com/');
  });

  test('Search for pliers', async ({ page }) => {
    await page.locator('[data-test="search-query"]').fill('pliers');
    await page.locator('[data-test="search-submit"]').click();

    await expect(
      page.locator('[data-test="product-name"]')
        .filter({ hasText: /pliers/i }).first()
    ).toBeVisible();
  });
});`;

// ---------------------------------------------------------------- lecture
export const lecture = {
  id: 'l8', kind: 'lecture', num: 'L8', icon: 'test-tube',
  title: 'TDD, Integration & End-to-End Testing', navTitle: 'TDD & Testing Levels', mapLabel: 'TDD and E2E',
  short: 'Topics 9, 10 and 11: write tests first, test how parts talk to each other, then test the whole system like a user.',
  goals: [
    'Define TDD, run its red, green, refactor cycle and list its advantages and disadvantages.',
    'Explain integration testing, including components, interfaces, stubs and drivers.',
    'Explain end-to-end testing, its key concepts, benefits and costs.',
    'Pick the right kind of testing for a real-life scenario.',
  ],
  sections: [
    {
      id: 'three-approaches', title: 'The three approaches in one page',
      body: `<div class="prose"><p>This lecture covers <strong>Topics 9, 10 and 11</strong> together.</p></div>
${table(['Approach', 'Two ideas from the introduction'], [
  ['<strong>Test-Driven Development (TDD)</strong>', '<strong>Test-first approach:</strong> write tests before the actual code, so the code meets specific requirements and behaves as expected.<br><strong>Incremental development:</strong> small iterations, one test at a time, then the code for it, with continuous verification.'],
  ['<strong>Integration testing</strong>', '<strong>Component interaction validation:</strong> verify correct interaction and communication between software components or services.<br><strong>Identifying integration issues:</strong> incompatible interfaces, data transformation errors, communication failures.'],
  ['<strong>End-to-end testing</strong>', '<strong>Comprehensive system validation:</strong> verify the application as a whole, simulating real-world scenarios and user interactions.<br><strong>User-centric perspective:</strong> the system behaves correctly from the user\'s point of view, covering essential user flows.'],
])}`,
    },
    {
      id: 'tdd', title: 'TDD: definition and cycle',
      body: `<div class="prose">
<p><strong>Test-driven development (TDD)</strong> is a software development approach that emphasizes <strong>writing tests before writing the actual code</strong>. It follows a cycle of creating tests, writing code to pass those tests, and then refactoring the code.</p>
<p>Key concepts:</p>
<ul>
<li>Writing <strong>small automated tests</strong>.</li>
<li>Focusing on <strong>writing code to pass the tests</strong>.</li>
<li>Maintaining a <strong>high level of test coverage</strong>.</li>
</ul></div>
${steps([
  ['1. Write a failing test (Red)', 'Describe the behaviour you want. It fails because the code does not exist yet.'],
  ['2. Make the test pass (Green)', 'Write the code needed to pass it.'],
  ['3. Refactor', 'Improve the structure without changing behaviour. All tests still pass. Then repeat with the next test.'],
])}
${W('u8TddCycle')}
${T('A failing test in the Red phase is <strong>expected</strong>. It confirms the functionality is not there yet (Lab 8). Writing the code first and the tests afterwards is <strong>not</strong> TDD.')}`,
    },
    {
      id: 'tdd-pros-cons', title: 'TDD: advantages and disadvantages',
      body: `${compare(
  ['thumbs-up', 'Advantages', [
    '<strong>Improved code quality:</strong> modular, decoupled code; the expected behaviour is clear first, so code is more reliable.',
    '<strong>Faster feedback loop:</strong> automated tests run frequently and catch bugs early, so less debugging.',
    '<strong>Better design and maintainability:</strong> you think about behaviour and interfaces up front.',
    '<strong>Regression testing:</strong> the test suite is a safety net; re-run it to detect regressions.',
  ]],
  ['thumbs-down', 'Disadvantages', [
    '<strong>Initial time investment:</strong> slower start, especially for newcomers (can save time later on debugging and maintenance).',
    '<strong>Learning curve:</strong> a mindset shift with new techniques and practices.',
    '<strong>Over-reliance on tests:</strong> tests alone do not guarantee a bug-free app; still use manual testing and code reviews.',
    '<strong>Test maintenance:</strong> tests must be updated when functionality changes.',
  ]])}
${K('Scenario reading: "a change broke an old feature and we noticed immediately" is <strong>regression testing</strong>. "Everything is green so we skip code review" is <strong>over-reliance on tests</strong>.')}`,
    },
    {
      id: 'integration', title: 'Integration testing: definition and key concepts',
      body: `<div class="prose">
<p><strong>Integration testing</strong> is a software testing technique that focuses on verifying the <strong>proper interaction and communication between different components or modules</strong> of a system. The slide diagram shows Module A and Module B overlapping: the overlap is what you test.</p>
<ul>
<li><strong>Components:</strong> the interaction between modules, subsystems or services that make up the system.</li>
<li><strong>Interfaces:</strong> testing the interfaces between components to ensure the correct flow of data and communication.</li>
<li><strong>Test stubs and drivers:</strong> <strong>stubs</strong> (dummy implementations) and <strong>drivers</strong> (test components) simulate the behaviour of components that are not yet integrated or that depend on other components.</li>
</ul>
<p>(extra example) A <strong>stub</strong> stands in for a part that your code <em>calls</em>. A <strong>driver</strong> stands in for the part that <em>calls</em> your code.</p></div>
${W('u8Integration')}`,
    },
    {
      id: 'integration-pros-cons', title: 'Integration testing: advantages and disadvantages',
      body: `${compare(
  ['thumbs-up', 'Advantages', [
    '<strong>Early issue detection:</strong> integration defects are found early and resolved in time.',
    '<strong>Improved system reliability:</strong> stability when multiple components work together.',
    '<strong>Increased confidence</strong> that the integrated system meets the requirements.',
    '<strong>Defect localization:</strong> problems are traced to specific components or interfaces.',
  ]],
  ['thumbs-down', 'Disadvantages', [
    '<strong>Complexity</strong> grows with the number of components and interactions.',
    '<strong>Time and effort:</strong> design test cases, set up environments, manage dependencies.',
    '<strong>Test environment constraints:</strong> may need a production-like environment, which is costly.',
    '<strong>Dependency management:</strong> hard when some components are unavailable or still being built.',
  ]])}`,
    },
    {
      id: 'e2e', title: 'End-to-end testing',
      body: `<div class="prose">
<p><strong>End-to-end testing</strong> is a software testing approach that evaluates the <strong>entire system's behaviour and functionality</strong>, simulating <strong>real-world user scenarios from start to finish</strong>.</p>
<ul>
<li><strong>Full system testing:</strong> the complete system, including all integrated components, subsystems and external interfaces.</li>
<li><strong>Realistic user scenarios:</strong> realistic interactions and workflows across many components.</li>
<li><strong>Test environment:</strong> must closely resemble production.</li>
</ul></div>
${compare(
  ['thumbs-up', 'Advantages', [
    '<strong>Comprehensive validation:</strong> a holistic view that everything works together.',
    '<strong>Realistic user experience:</strong> finds usability, data flow and integration issues.',
    '<strong>Improved reliability:</strong> uncovers defects from component interactions.',
    '<strong>Higher quality assurance:</strong> lower risk of critical failures in production.',
  ]],
  ['thumbs-down', 'Disadvantages', [
    '<strong>Complex test design:</strong> covering all workflows is hard and time-consuming.',
    '<strong>Resource intensive:</strong> time, environments and data, so more costly than other approaches.',
    '<strong>Longer test execution time,</strong> especially for complex systems.',
  ]])}
${T('On the E2E slide the two lists are headed "Advantages / Disadvantages of <em>Integration</em> Testing". That is a copy-paste slip in the deck: their content is about end-to-end testing.')}`,
    },
    {
      id: 'conclusion', title: 'Conclusion: compare the three',
      body: `${table(['Term', 'Lecture conclusion'], [
  ['<strong>Software testing</strong>', 'Process of evaluating a software system to identify defects or errors.'],
  ['<strong>Test Driven Development</strong>', 'Development approach where tests are written before the code to ensure functionality.'],
  ['<strong>Integration testing</strong>', 'Testing phase where individual software modules are combined and tested as a group.'],
  ['<strong>End-to-end testing</strong>', 'Testing the entire system flow, from start to finish, to validate its functionality.'],
  ['<strong>Benefits of software testing</strong>', 'Improved software quality, bug identification, enhanced user experience, and reliability.'],
])}
${table(['', 'TDD', 'Integration', 'End-to-end'], [
  ['What it is', 'A development approach', 'A testing technique', 'A testing approach'],
  ['Focus', 'Tests drive the code', 'Interfaces between components', 'Whole user workflow'],
  ['Main cost', 'Up-front time, learning curve', 'Complexity, dependencies', 'Slow, resource heavy'],
])}
${K('TDD answers <em>when and why</em> you write tests. Integration and E2E answer <em>how much of the system</em> a test covers.')}
${W('u8Which')}`,
    },
  ],
};

// ---------------------------------------------------------------- labs
export const labs = [
  {
    id: 'lab8', kind: 'lab', num: 'Lab 8', icon: 'flask',
    title: 'Unit Testing with Jest & Supertest', navTitle: 'Jest & Supertest', mapLabel: 'Jest lab',
    short: 'Test an Express API with Jest and Supertest, fake the database with mocks, and measure coverage.',
    goals: [
      'Set up Jest and Supertest and read a test file line by line.',
      'Choose the right matcher and predict hook order.',
      'Mock a module and test both the success and the failure path.',
      'Compare AAA, TDD and BDD.',
    ],
    sections: [
      {
        id: 'unit-and-tools', title: 'Unit testing, Jest and Supertest',
        body: `<div class="prose">
<p><strong>Unit testing</strong> is testing <strong>individual, isolated components</strong> to ensure each part works correctly: pass sample arguments to the function under test, then assert on the output.</p></div>
${compare(
  ['hand', 'Manual testing', ['Human-executed, flexible and intuitive', 'Good for exploratory, usability and UI testing', 'Time-consuming, prone to human error']],
  ['robot', 'Automated testing', ['Script-driven, fast and repeatable', 'Ideal for regression, performance and load testing', 'High initial setup time, needs programming skills']])}
<div class="prose">
<p><strong>Jest</strong> is a JavaScript testing framework by Facebook (Meta) for JavaScript and TypeScript (React, Node.js, NestJS). It gives a <strong>test runner, assertion library and mocking library</strong>. It discovers files such as <code>index.test.js</code> or <code>index.spec.js</code>, runs <code>test()</code> / <code>it()</code> cases, compares with <code>expect()</code> and reports pass/fail in the terminal.</p>
<p><strong>Supertest</strong> is a library for testing HTTP APIs in Node.js. It simulates GET, POST and other requests <strong>without actually starting the server</strong>. Jest checks the behaviour; Supertest sends the requests.</p></div>
${table(['Level (hidden slide in the deck)', 'Purpose', 'Example tools'], [
  ['Unit', 'One function, class or method in isolation', 'Jest, JUnit, NUnit'],
  ['Integration', 'Interactions between units or services', 'Mocha, TestNG, PyTest'],
  ['Regression', 'New changes do not break old features', 'Selenium, Cypress, Jest'],
  ['End-to-end', 'Full workflow from UI to database', 'Cypress, Selenium, Playwright, TestCafe'],
  ['Load / performance', 'Response time, throughput, stability', 'JMeter, Gatling, LoadRunner'],
])}
<div class="prose"><p>Benefits of unit testing (hidden slide): early detection of issues, improved code quality, increased confidence, faster development, better documentation, easier refactoring, reduced time and cost.</p></div>`,
      },
      {
        id: 'setup-test', title: 'Setup and the first API test',
        body: `${steps([
  ['Install', '<code>npm i -D jest supertest</code> (same as <code>npm install jest supertest --save-dev</code>): stored under devDependencies.'],
  ['Add the script', '<code>"test": "jest"</code> in package.json, then run <code>npm test</code>.'],
  ['Create the test file', '<code>index.test.js</code> or <code>index.spec.js</code>.'],
])}
${code(INDEX_JS, 'index.js')}
${code(PKG_JSON, 'package.json (part)')}
${code(INDEX_TEST, 'index.test.js')}
<div class="prose">
<ul>
<li><code>describe()</code> groups related tests (a test suite). <code>it()</code> or <code>test()</code> defines one test case.</li>
<li>The test is <code>async</code> and uses <code>await</code> because it makes a request.</li>
<li><code>request(app).get('/users')</code> sends a fake GET to the app in memory.</li>
<li><code>app</code> is exported and <code>app.listen()</code> is not called, so Supertest can create a temporary listener.</li>
</ul></div>
${T('One breakdown slide says the request goes to a server "running at port 5001". The code and the other notes show that <strong>no server or real port is needed</strong> with <code>request(app)</code>.')}
${table(['Term', 'Meaning', 'Example'], [
  ['Test case', 'A single test that checks one behaviour', `<code>it('should return users', ...)</code>`],
  ['Test suite', 'A group of related test cases', `<code>describe('Users API', ...)</code>`],
  ['Assertion', 'Checks the result is as expected', '<code>expect(status).toBe(200)</code>'],
  ['Matcher', 'Method used to compare values', '<code>.toBe()</code>, <code>.toEqual()</code>'],
  ['Test runner', 'Executes tests and reports results', 'Jest'],
  ['Setup and teardown', 'Prepare and clean up resources', '<code>beforeEach()</code>, <code>afterAll()</code>'],
  ['Test fixture', 'Predefined data used in tests', '<code>const product = { id: 1, price: 100 }</code>'],
  ['Test coverage', 'How much code the tests execute', '<code>npm test -- --coverage</code>'],
  ['Edge case', 'Unusual or boundary conditions', `<code>it('should return an empty list', ...)</code>`],
])}`,
      },
      {
        id: 'matchers', title: 'Assertions (matchers)',
        body: `${table(['Matcher', 'Example', 'Meaning'], [
  ['<code>toBe()</code>', '<code>expect(5).toBe(5)</code>', 'Exact value using <code>Object.is</code>'],
  ['<code>toEqual()</code>', '<code>expect({id:1}).toEqual({id:1})</code>', 'Deep equality for arrays and objects'],
  ['<code>toBeDefined()</code>', '<code>expect(x).toBeDefined()</code>', 'Value is not <code>undefined</code>'],
  ['<code>not.toBe()</code>', '<code>expect(5).not.toBe(3)</code>', 'Value is not equal'],
  ['<code>toContain()</code>', '<code>expect([1,2]).toContain(2)</code>', 'Array or string contains a value'],
  ['<code>toMatch()</code>', `<code>expect('abc').toMatch(/a/)</code>`, 'String matches a pattern'],
  ['<code>toHaveProperty()</code>', `<code>expect(user).toHaveProperty('id')</code>`, 'Object has a property'],
  ['<code>toBeInstanceOf()</code>', '<code>expect(body).toBeInstanceOf(Array)</code>', 'Value is an instance of a class (used in the test file)'],
])}
${W('u8Jest')}
${T('<code>toBe</code> on two different objects or arrays <strong>fails</strong> even when they look identical: they are two references. Use <code>toEqual</code> to compare contents.')}`,
      },
      {
        id: 'hooks', title: 'Lifecycle hooks',
        body: `<div class="prose"><p>Hooks run setup and cleanup code around tests. <code>beforeAll</code> / <code>afterAll</code> run <strong>once</strong>, before any test and after all tests. <code>beforeEach</code> / <code>afterEach</code> run around <strong>every</strong> test.</p>
<p>Typical database use: connect in <code>beforeAll</code> (and run migrations, seed data), reset data in <code>beforeEach</code>, clean it in <code>afterEach</code>, drop and close the database in <code>afterAll</code>.</p></div>
${code(HOOKS_JS, 'hooks example')}
${W('u8Hooks')}`,
      },
      {
        id: 'mocking', title: 'Mocking',
        body: `<div class="prose">
<p><strong>Mocking</strong> replaces certain parts of your code with fake versions that simulate real behaviour, so you can test one part in isolation. Example: replace the real <code>getProducts()</code> database function with <code>jest.fn()</code>.</p></div>
${terms([
  ['intersect', 'Isolation', 'Test your logic, not the database or external API.'],
  ['lightning', 'Speed', 'No real API calls or queries, so tests run fast.'],
  ['sliders', 'Control', 'Simulate errors and edge cases that are hard to reproduce.'],
  ['shield-check', 'Reliability', 'Tests do not break because the database is down or the API is slow.'],
])}
${table(['Tool', 'What it does'], [
  ['<code>jest.fn()</code>', 'A fake function you control; it can track calls.'],
  ['<code>jest.mock(path)</code>', 'Fakes a whole module (for example axios or <code>./getUsers</code>), matched by its path.'],
  ['<code>mockReturnValue(v)</code>', 'Returns a plain value (synchronous functions).'],
  ['<code>mockResolvedValue(v)</code>', 'Returns a promise that resolves with v (async success).'],
  ['<code>mockRejectedValue(e)</code>', 'Returns a promise that rejects (async error handling).'],
])}
${code(SERVER_JS, 'server.js')}
${code(GETUSERS_JS, 'getUsers.js (the real database code)')}
${code(SERVER_TEST, 'server.test.js')}
<div class="prose"><p>Because the path was mocked, the route's <code>require('./getUsers')</code> receives the mock, and the test decides what it returns. You can mock several modules in one test file, one <code>jest.mock</code> per path (hidden slide in the deck). <code>.lean()</code> makes Mongoose return plain JavaScript objects.</p></div>
${W('u8Mock')}`,
      },
      {
        id: 'coverage-tdd', title: 'Coverage, AAA, TDD and BDD',
        body: `<div class="prose">
<p><strong>Test coverage</strong> measures how much of the source code is executed during automated testing. Run <code>npm test -- --coverage</code>, then open <code>coverage/lcov-report/index.html</code>. In the lab's report <code>index.js</code> and <code>server.js</code> are 100% but <code>getUsers.js</code> has 0% functions, because the mock replaced it and the real function never ran.</p>
<p><strong>AAA (Arrange, Act, Assert)</strong> (hidden slide): <strong>Arrange</strong> the app, data and mocks, <strong>Act</strong> by calling the endpoint, <strong>Assert</strong> with <code>expect</code>.</p>
<p><strong>TDD Red-Green-Refactor:</strong> Red, write a test and verify it fails. Green, write the <strong>minimum</strong> code to pass. Refactor, improve structure without changing behaviour. TDD helps you understand requirements first, encourages simpler code, detects defects early, gives confidence when refactoring and helps prevent regressions.</p></div>
${table(['', 'AAA', 'TDD', 'BDD'], [
  ['Full name', 'Arrange-Act-Assert', 'Test-Driven Development', 'Behavior-Driven Development'],
  ['Type', 'Test structure pattern', 'Development approach', 'Collaborative development approach'],
  ['Focus', 'Test organization', 'Test-driven implementation', 'Expected system behavior'],
  ['Steps', 'Arrange, Act, Assert', 'Red, Green, Refactor', 'Given, When, Then'],
  ['Question', 'How do we structure a test?', 'How do tests guide development?', 'How should the system behave?'],
])}
<div class="prose"><p><strong>Lab exercise:</strong> add a <code>/products</code> endpoint returning id, name and price; test it in <code>index.test.js</code> with Supertest; mock <code>getProducts</code> to return dummy data; run coverage.</p></div>`,
      },
    ],
  },
  {
    id: 'lab9', kind: 'lab', num: 'Lab 9', icon: 'browser',
    title: 'E2E Testing with Playwright', navTitle: 'Playwright E2E', mapLabel: 'Playwright lab',
    short: 'Drive a real browser like a user: locators, actions, assertions, auto-waiting and codegen.',
    goals: [
      'Explain horizontal and vertical E2E testing and why unit tests are not enough.',
      'Write and run a Playwright test.',
      'Pick a reliable locator and the right assertion.',
      'Turn a user story into test scenarios.',
    ],
    sections: [
      {
        id: 'e2e-levels', title: 'E2E testing and the testing levels',
        body: `<div class="prose">
<p><strong>End-to-end (E2E) testing</strong> verifies that a complete user workflow works correctly across the integrated application, from start to finish: the UI shows the right content and messages, frontend and backend work together (when the test uses the real backend), and a real user can complete a task.</p></div>
${compare(
  ['arrows-left-right', 'Horizontal E2E', ['Flow across multiple interconnected <strong>features or modules</strong>', 'Login, search, cart, checkout: one complete user journey']],
  ['arrows-down-up', 'Vertical E2E', ['One operation through multiple <strong>architectural layers</strong>', 'Add to cart: frontend (UI), backend (API), database']])}
${table(['Level (hidden slides)', 'What it tests', 'Example'], [
  ['Unit (many, fast)', 'One function or module in isolation', '<code>calculateTotal(100, 2)</code> returns 200'],
  ['Integration', 'Components communicate correctly (code, API, database)', 'Send an add-product request and check the cart in the database'],
  ['E2E (high confidence)', 'A complete user journey (browser, frontend, backend, database)', 'Open the shop, add a product, verify the cart'],
])}
<div class="prose"><p><strong>Why unit tests are not enough</strong> (hidden slide): units may pass but fail when integrated; they do not verify the browser experience; users click the UI, they do not call functions. Example: every unit passes, but the frontend calls the wrong endpoint, so "Add to cart" does nothing.</p></div>
${W('u8Pyramid')}`,
      },
      {
        id: 'challenges-playwright', title: 'Challenges, and what Playwright is',
        body: `${table(['Challenge', 'Problem', 'Answer'], [
  ['Slow execution', 'Opening pages and acting takes time', 'Focus on critical user journeys'],
  ['Maintenance', 'UI changes break locators', 'Reliable, user-facing locators'],
  ['Flaky tests', 'Pass or fail inconsistently', 'Auto-waiting and retrying assertions'],
  ['Difficult debugging', 'Failure may be in any part', 'Test reports, traces, debugging tools'],
])}
<div class="prose">
<p><strong>Playwright</strong> is an open-source E2E testing framework for modern web apps. It provides end-to-end testing, cross-browser testing (<strong>Chromium, Firefox, WebKit</strong>), API testing, visual regression testing and test automation (parallel execution, assertions, debugging). A hidden slide adds mobile viewports, UI Mode, Codegen, reports and traces.</p>
<p><strong>How it works:</strong> your test file, then the Playwright Test runner, then a real browser, then the web app.</p>
<ul>
<li><strong>Browser automation:</strong> it controls a real browser.</li>
<li><strong>Test isolation:</strong> each test gets a fresh browser context, like a new incognito session (no cookies, no session).</li>
<li><strong>Independent tests:</strong> a test should not depend on an earlier test.</li>
</ul></div>`,
      },
      {
        id: 'setup-run', title: 'Setup, structure and running tests',
        body: `<div class="prose"><p>Prerequisites: <strong>Node.js 22+</strong> and VS Code. Run <code>npm init playwright@latest</code> and choose JavaScript, tests folder <code>tests</code>, GitHub Actions No, install browsers Yes.</p></div>
${table(['File', 'Role'], [
  ['<code>playwright.config.js</code>', 'Configures browsers, timeouts and test settings'],
  ['<code>tests/example.spec.js</code>', 'Example test. Every file ending in <code>.spec.js</code> is a test file'],
  ['<code>package.json</code>', 'Dependencies and scripts'],
  ['<code>node_modules/</code>', 'Installed packages. Never edit or upload'],
])}
${code(EXAMPLE_SPEC, 'tests/example.spec.js')}
${table(['Command', 'What it does'], [
  ['<code>npx playwright test</code>', 'Runs all tests headless (no visible window)'],
  ['<code>npx playwright test --ui</code>', 'Interactive UI Mode'],
  ['<code>npx playwright test --headed</code>', 'Runs with a visible browser'],
  ['<code>npx playwright show-report</code>', 'Opens the HTML report'],
])}
<div class="prose"><p>The 2 example tests on 3 browsers give <strong>6 test runs</strong>. In <strong>UI Mode</strong>: tests on the left, actions with timings, a browser snapshot of each step in the middle, and source, errors and network calls at the bottom.</p></div>
${code(FIRST_SPEC, 'tests/first.spec.js')}
<div class="prose"><p><code>test()</code> defines a test case, <code>{ page }</code> is the browser tab Playwright provides, <code>await</code> waits for async work, <code>expect()</code> checks the result.</p></div>`,
      },
      {
        id: 'locators', title: 'Locators, actions, assertions, auto-waiting',
        body: `<div class="prose"><p>The browser turns HTML into a tree, the <strong>DOM</strong>. A <strong>locator</strong> tells Playwright how to find an element. Locators are <strong>strict</strong>: an action fails if the locator matches more than one element. Prefer locators that describe how a user identifies the element, not the internal HTML.</p></div>
${table(['Locator', 'When to use'], [
  [`<code>getByRole('button', { name: 'Add to cart' })</code>`, 'Buttons, links, accessible roles'],
  [`<code>getByLabel('Email')</code>`, 'Labeled form fields'],
  [`<code>getByPlaceholder('Search')</code>`, 'Inputs with placeholder text'],
  [`<code>getByText('Combination Pliers')</code>`, 'Visible text'],
  [`<code>getByTestId('cart-total')</code>`, 'Stable test identifiers'],
  [`<code>locator('div.card > h5')</code>`, 'Only when better locators are not available (CSS / XPath)'],
])}
${table(['Action', 'Assertion', 'Assertion checks'], [
  ['<code>click()</code>', '<code>toBeVisible()</code>', 'Element is visible'],
  [`<code>fill('Pliers')</code>`, '<code>toContainText()</code>', 'Element contains the text'],
  ['<code>check()</code>', '<code>toHaveCount()</code>', 'Number of matching elements'],
  [`<code>selectOption('name')</code>`, '<code>toHaveValue()</code>', 'Value of an input'],
  ['', '<code>toBeDisabled()</code>', 'Element is disabled'],
])}
${K('<strong>Auto-waiting:</strong> actions wait until the element is ready; supported assertions <strong>retry</strong> until they pass or time out. Avoid fixed sleeps such as <code>page.waitForTimeout(3000)</code>.')}
${W('u8Locator')}`,
      },
      {
        id: 'codegen-bdd', title: 'Codegen, organizing tests, BDD',
        body: `<div class="prose"><p><strong>Codegen</strong> records your browser actions into a test: <code>npx playwright codegen https://practicesoftwaretesting.com</code>. Search, use the Inspector's "Assert text", click a product, copy the code into a <code>.spec.js</code> file. It gives the <strong>initial</strong> test; you then review and improve its locators and assertions.</p></div>
${code(ORGANIZE, 'organizing tests (hidden slide in the deck)')}
<div class="prose"><p><strong>BDD</strong> (hidden slide) describes how the system should behave from the user's perspective. <strong>Given</strong> the user is on the Toolshop homepage, <strong>When</strong> they search for "pliers", <strong>Then</strong> at least one matching product appears. Given is similar to Arrange, When to Act, Then to Assert.</p></div>`,
      },
      {
        id: 'lab-task', title: 'Lab task and AI agents',
        body: `<div class="prose"><p><strong>App:</strong> practicesoftwaretesting.com. <strong>User story:</strong> as a guest shopper, I want to search for products and add them to my cart so that I can review my selected items before checkout.</p></div>
${table(['ID', 'Scenario', 'Kind of testing'], [
  ['TC-01', 'Search for pliers and verify results', 'Positive'],
  ['TC-02', 'Add Combination Pliers to the cart', 'Positive'],
  ['TC-03', 'Search for a nonexistent product', 'Negative'],
  ['TC-04', 'Verify an out-of-stock product cannot be added', 'Business rule'],
  ['TC-05', 'Add multiple products and verify the total', 'Calculation'],
])}
${code(TC2, 'TC-02 solution from the slides')}
<div class="prose">
<p>You complete TC-03 and TC-04 in <code>tests/exercise.spec.js</code> and run <code>npx playwright test tests/exercise.spec.js --headed</code>. <strong>Each test must include assertions.</strong></p>
<p><strong>Playwright AI agents:</strong> <strong>Planner</strong> explores the app and writes a test plan, <strong>Generator</strong> turns the plan into test files, <strong>Healer</strong> runs the suite and repairs failing tests. Setup: <code>npx playwright init-agents --loop=vscode</code>.</p></div>`,
      },
    ],
  },
];

// ---------------------------------------------------------------- questions (first option is correct)
const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
const pre = s => `<pre class="code">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`;
export const questions = [
  Q('l8-1', 'l8', 'What defines Test-Driven Development?', ['Tests are written before the actual code', 'Tests are written after all features are finished', 'Testers write tests while developers only write code', 'Code is verified only through manual testing'], 'TDD is test-first: write the test, then the code that passes it.'),
  Q('l8-2', 'l8', 'Which order is the TDD cycle?', ['Write a failing test, make it pass, refactor', 'Write code, write a test, refactor', 'Refactor, write a failing test, make it pass', 'Write a passing test, break it, fix it'], 'Red, Green, Refactor.'),
  Q('l8-3', 'l8', 'A developer writes a new test and it fails immediately. In TDD this is…', ['Expected, because the behaviour is not implemented yet', 'A sign the test must be deleted', 'A regression in the old code', 'Proof that TDD does not fit this project'], 'The Red phase confirms the functionality is missing.'),
  Q('l8-4', 'l8', 'Which is listed as a key concept of TDD?', ['Maintaining a high level of test coverage', 'Writing one large test for the whole system', 'Replacing code reviews with tests', 'Testing only through the user interface'], 'Small automated tests, code written to pass them, high coverage.'),
  Q('l8-5', 'l8', 'After a new feature is added, the old test suite is re-run and one test fails at once. Which TDD advantage is this?', ['Regression testing as a safety net', 'Lower initial time investment', 'A shorter learning curve', 'Less test maintenance'], 'Re-running tests detects regressions quickly.'),
  Q('l8-6', 'l8', 'Which is a disadvantage of TDD?', ['Initial time investment', 'Slower feedback on code', 'Less modular code', 'Bugs are found later'], 'Writing tests up front slows the start, though it can save time later.'),
  Q('l8-7', 'l8', '"All our TDD tests pass, so we can stop doing code reviews." What is the best critique?', ['Over-reliance on tests: they do not guarantee a bug-free application', 'TDD forbids automated tests once they pass', 'Code reviews only apply to untested code', 'Passing tests prove there are no defects'], 'The lecture says to keep manual testing and code reviews.'),
  Q('l8-8', 'l8', 'Why does TDD often lead to better design?', ['Writing tests first forces you to define behaviour and interfaces up front', 'It makes every class depend on the database', 'It removes the need to refactor', 'It generates the architecture automatically'], 'Thinking about behaviour and interfaces leads to modular code.'),
  Q('l8-9', 'l8', 'What does integration testing focus on?', ['Interaction and communication between components or modules', 'The logic of one function in isolation', 'Only the visual design of the UI', 'Server performance under heavy load'], 'It checks how parts work together.'),
  Q('l8-10', 'l8', 'Service A sends a date as text, service B expects a timestamp. Each passes its own unit tests. Which testing should catch this?', ['Integration testing', 'Unit testing', 'Code formatting checks', 'Refactoring'], 'A data transformation or interface mismatch is an integration issue.'),
  Q('l8-11', 'l8', 'What is a test stub in this lecture?', ['A dummy implementation that simulates a component', 'A report listing failed tests', 'The production database', 'A test that was skipped'], 'Stubs are dummy implementations; drivers are test components.'),
  Q('l8-12', 'l8', 'Your PaymentService is finished but the Checkout module that calls it does not exist yet. What lets you test it now?', ['A driver that calls PaymentService', 'A stub that replaces PaymentService', 'A load test', 'Waiting for the whole system, since nothing else works'], 'A driver stands in for the missing caller.'),
  Q('l8-13', 'l8', 'Which is an advantage of integration testing?', ['Defect localization to specific components or interfaces', 'No test environment is ever needed', 'Complexity falls as components are added', 'It removes dependencies between components'], 'It helps trace a problem to a component or interface.'),
  Q('l8-14', 'l8', 'Which is a disadvantage of integration testing?', ['Managing dependencies is hard when some components are still under development', 'It cannot find interface problems', 'It only works after release', 'It never needs test cases'], 'Dependency management is listed as a disadvantage.'),
  Q('l8-15', 'l8', 'Which activity is end-to-end testing?', ['Registering, adding an item, paying and receiving the confirmation in a production-like setup', 'Checking that a tax function returns 14 for 100', 'Calling one repository method with a fake connection', 'Renaming variables without changing behaviour'], 'A full user scenario from start to finish.'),
  Q('l8-16', 'l8', 'What kind of test environment does E2E testing require?', ['One that closely resembles production', 'Any machine with only the compiler', 'One where every component is stubbed', 'None, because it reads the code only'], 'This ensures accurate simulation of real conditions.'),
  Q('l8-17', 'l8', 'Why is E2E testing more costly than other approaches?', ['It needs significant time, environments and data, and runs slowly', 'It requires no tools', 'It tests only one function at a time', 'It must be rewritten in a new language each time'], 'Resource intensive with long execution time.'),
  Q('l8-18', 'l8', 'A team runs only E2E tests. What is the most likely drawback?', ['Slow, expensive runs and hard test design for all workflows', 'No view of the user experience', 'Component interactions are never exercised', 'The tests cannot detect data flow problems'], 'The other options are things E2E does do.'),
  Q('l8-19', 'l8', 'Which pairing is correct?', ['Integration testing: modules combined and tested as a group', 'TDD: tests written after release', 'E2E testing: one function in isolation', 'Software testing: the process of deploying code'], 'Straight from the conclusion slide.'),
  Q('l8-20', 'l8', 'Which is NOT listed among the benefits of software testing in the conclusion?', ['Guaranteed absence of bugs', 'Improved software quality', 'Enhanced user experience', 'Reliability'], 'Testing identifies bugs; it cannot guarantee none remain.'),
  Q('l8-21', 'l8', 'Following TDD, what comes next?' + pre(`test('total of [2, 3] is 5', () => {\n  expect(total([2, 3])).toBe(5);\n});\n// total() does not exist yet. The test was run and failed.`), ['Write enough of total() to make this test pass', 'Refactor total() for performance', 'Delete the test because it failed', 'Write an E2E test for the whole app first'], 'Red is done, so move to Green.'),
  Q('l8-22', 'l8', 'In TDD, what must stay true while refactoring?', ['Behaviour is unchanged and all tests still pass', 'New features are added at the same time', 'The tests are turned off until the end', 'Every test must fail again first'], 'Refactoring improves structure only.'),

  Q('lab8-1', 'lab8', 'What is the role of Supertest next to Jest?', ['It sends HTTP requests to the Express app without starting a real server', 'It replaces Jest as the test runner', 'It stores test data in a database', 'It records clicks in a browser'], 'Jest checks results; Supertest drives the HTTP endpoints.'),
  Q('lab8-2', 'lab8', 'Why does this test fail?' + pre(`expect([1, 2]).toBe([1, 2]);`), ['toBe uses Object.is, and these are two different array objects', 'toBe only works with strings', 'Arrays cannot be passed to expect', 'The numbers are in the wrong order'], 'Use toEqual for deep equality.'),
  Q('lab8-3', 'lab8', 'What does this assertion check?' + pre(`expect(response.headers['content-type']).toMatch(/json/);`), ['The content-type header matches the pattern "json"', 'The body is exactly the string "json"', 'The status code is 200', 'The body has a property named json'], 'toMatch tests a string against a pattern.'),
  Q('lab8-4', 'lab8', 'What is the output order for one describe with two tests and all four hooks?', ['beforeAll, beforeEach, A, afterEach, beforeEach, B, afterEach, afterAll', 'beforeEach, beforeAll, A, B, afterAll, afterEach', 'beforeAll, A, B, beforeEach, afterEach, afterAll', 'beforeAll, beforeEach, A, B, afterEach, afterAll'], 'All runs once; Each wraps every test.'),
  Q('lab8-5', 'lab8', 'Which mock call lets you test the route that returns status 500?' + pre(`try {\n  const users = await getUsers();\n  res.status(200).json(users);\n} catch (err) {\n  res.status(500).json({ message: 'Failed to retrieve users' });\n}`), [`getUsers.mockRejectedValue(new Error('DB Error'))`, `getUsers.mockResolvedValue(new Error('DB Error'))`, 'getUsers.mockReturnValue(500)', 'getUsers.mockResolvedValue([])'], 'A rejected promise makes await throw, which reaches catch. Resolving with an Error object would not throw.'),
  Q('lab8-6', 'lab8', 'This test hits the real database. Which line is missing?' + pre(`const app = require('./server');\nconst getUsers = require('./getUsers');\n\nit('returns users', async () => {\n  getUsers.mockResolvedValue([{ id: 1 }]);\n  const res = await request(app).get('/users');\n});`), [`jest.mock('./getUsers');`, `app.listen(5001);`, `beforeAll(getUsers);`, `jest.fn('./server');`], 'Without jest.mock the module is real and has no mockResolvedValue method, so the test cannot set up the fake.'),
  Q('lab8-7', 'lab8', 'Coverage shows getUsers.js with 0% functions although all tests pass. Why?', ['The tests mock getUsers, so the real function never runs', 'Jest cannot measure async functions', 'Coverage counts only test files', 'The file has a syntax error'], 'Coverage measures executed source code.'),
  Q('lab8-8', 'lab8', 'Which row correctly matches a name with its steps?', ['BDD: Given, When, Then', 'AAA: Red, Green, Refactor', 'TDD: Arrange, Act, Assert', 'BDD: Arrange, Build, Deploy'], 'AAA is Arrange-Act-Assert; TDD is Red-Green-Refactor.'),

  Q('lab9-1', 'lab9', 'A test logs in, searches, adds to cart and checks out. What type of E2E testing is it mainly?', ['Horizontal', 'Vertical', 'Unit', 'Visual regression'], 'It runs across multiple features of one journey.'),
  Q('lab9-2', 'lab9', 'All unit tests pass, but clicking "Add to cart" does nothing. Most likely explanation?', ['The frontend calls the wrong API endpoint, which unit tests did not cover', 'Unit tests always verify the browser UI', 'The assertions were retried too often', 'Playwright cannot click buttons'], 'Units can pass and still fail when integrated.'),
  Q('lab9-3', 'lab9', 'Which locator is preferred for an "Add to cart" button?', [`page.getByRole('button', { name: 'Add to cart' })`, `page.locator('div:nth-child(3) > button')`, `page.locator('//div[2]/div/button[1]')`, `page.locator('.btn.btn-warning')`], 'Role and name describe what the user sees and survive layout changes.'),
  Q('lab9-4', 'lab9', 'Why can this line fail on a page with two "Search" buttons?' + pre(`await page.getByRole('button', { name: 'Search' }).click();`), ['Locators are strict: an action fails if several elements match', 'click() needs a CSS selector', 'getByRole works only for links', 'await is not allowed before click()'], 'Narrow the locator so it matches one element.'),
  Q('lab9-5', 'lab9', 'What does this assertion verify?' + pre(`await expect(page).toHaveTitle(/Playwright/);`), ['The page title contains text matching "Playwright"', 'A heading with that text was clicked', 'The URL is exactly "Playwright"', 'The title is visible inside an input'], 'The regular expression matches part of the title.'),
  Q('lab9-6', 'lab9', 'What is the best fix for this flaky test?' + pre(`await page.getByRole('button', { name: 'Search' }).click();\nawait page.waitForTimeout(3000);\nconst shown = await page.getByText('Combination Pliers').isVisible();\nexpect(shown).toBe(true);`), [`await expect(page.getByText('Combination Pliers')).toBeVisible();`, 'Increase the wait to waitForTimeout(10000)', 'Remove every await', 'Run the test only on Firefox'], 'A web assertion retries until the result appears or times out.'),
  Q('lab9-7', 'lab9', 'Why does each Playwright test get a fresh browser context?', ['So tests are isolated, with no cookies or session from earlier tests', 'So tests can share a logged-in cart', 'So the browser never needs to open', 'So locators are no longer needed'], 'Tests should not depend on previous tests.'),
  Q('lab9-8', 'lab9', 'Which command runs the tests with a visible browser window?', ['npx playwright test --headed', 'npx playwright test', 'npx playwright show-report', 'npx playwright codegen'], 'The default run is headless.'),
];

// ---------------------------------------------------------------- glossary
export const glossary = [
  ['Test-Driven Development (TDD)', 'Approach where tests are written before the code: create a test, write code to pass it, refactor.', 'l8'],
  ['Red-Green-Refactor', 'The TDD cycle: write a failing test, make it pass, improve the code.', 'l8'],
  ['Feedback loop', 'How quickly developers learn whether code works; automated TDD tests make it fast.', 'l8'],
  ['Regression', 'An unintended side effect where a change breaks behaviour that worked before.', 'l8'],
  ['Component interaction validation', 'Verifying correct communication between software components or services.', 'l8'],
  ['Test stub', 'A dummy implementation that simulates a component.', 'l8'],
  ['Test driver', 'A test component that simulates the behaviour needed to exercise a part not yet integrated.', 'l8'],
  ['Defect localization', 'Tracing an issue to a specific component or interface.', 'l8'],
  ['End-to-end (E2E) testing', 'Evaluating the whole system through real-world user scenarios from start to finish.', 'l8'],
  ['User-centric perspective', 'Checking that the system behaves correctly from the point of view of the user.', 'l8'],
  ['Test environment', 'The setup tests run in; for E2E it should closely resemble production.', 'l8'],

  ['Jest', 'JavaScript testing framework by Meta: test runner, assertions and mocking.', 'lab8'],
  ['Supertest', 'Library that sends HTTP requests to a Node.js app without starting the server.', 'lab8'],
  ['Matcher', 'A method that compares values, such as toBe or toEqual.', 'lab8'],
  ['Lifecycle hook', 'beforeAll, beforeEach, afterEach, afterAll: setup and cleanup around tests.', 'lab8'],
  ['Mocking', 'Replacing a real part with a controlled fake to test in isolation.', 'lab8'],
  ['Test coverage', 'How much of the source code is executed by automated tests.', 'lab8'],
  ['AAA pattern', 'Arrange, Act, Assert: the structure of a test.', 'lab8'],

  ['Playwright', 'Open-source E2E framework that drives Chromium, Firefox and WebKit.', 'lab9'],
  ['Locator', 'Tells Playwright how to find an element; strict when acting.', 'lab9'],
  ['Auto-waiting', 'Actions wait for elements to be ready and assertions retry until a timeout.', 'lab9'],
  ['Flaky test', 'A test that passes or fails inconsistently.', 'lab9'],
  ['Codegen', 'Playwright tool that records browser actions into test code.', 'lab9'],
  ['Behavior-Driven Development (BDD)', 'Describing expected behaviour from the user view with Given, When, Then.', 'lab9'],
];

// ---------------------------------------------------------------- cheat cards
export const cheat = [
  ['l8', 'TDD', [
    'Tests BEFORE code. Red (failing test), Green (make it pass), Refactor.',
    'Concepts: small automated tests, code to pass them, high coverage.',
    'Pros: code quality, faster feedback, better design, regression safety net.',
    'Cons: initial time, learning curve, over-reliance, test maintenance.',
  ]],
  ['l8', 'Integration testing', [
    'Interaction and communication between components or modules.',
    'Components, interfaces, stubs (dummy implementations), drivers (test components).',
    'Finds: incompatible interfaces, data transformation errors, communication failures.',
    'Pros: early detection, reliability, confidence, defect localization.',
    'Cons: complexity, time and effort, environment constraints, dependency management.',
  ]],
  ['l8', 'End-to-end testing', [
    'Entire system, real user scenarios, start to finish, production-like environment.',
    'Pros: comprehensive validation, realistic UX, reliability, higher QA.',
    'Cons: complex test design, resource intensive, slow execution.',
    'Conclusion: integration = modules as a group; E2E = whole flow.',
  ]],
  ['lab8', 'Jest and Supertest', [
    'npm i -D jest supertest; "test": "jest"; npm test -- --coverage',
    'describe = suite, it/test = case, expect + matcher = assertion.',
    'toBe = Object.is; toEqual = deep equality; toContain, toMatch, toHaveProperty, toBeDefined, not.',
    'request(app).get(url): export app, no app.listen().',
    'Order: beforeAll, (beforeEach, test, afterEach) per test, afterAll.',
    'jest.mock(path), jest.fn(), mockReturnValue / ResolvedValue / RejectedValue.',
    'AAA: Arrange, Act, Assert.',
  ]],
  ['lab9', 'Playwright', [
    'npm init playwright@latest; npx playwright test [--headed | --ui]; show-report; codegen URL.',
    'Horizontal = across features; vertical = through layers.',
    'Prefer getByRole / Label / Placeholder / Text / TestId over CSS or XPath.',
    'Actions: click, fill, check, selectOption.',
    'Assertions: toBeVisible, toContainText, toHaveCount, toHaveValue, toBeDisabled, toHaveTitle.',
    'Auto-waiting; no waitForTimeout. Fresh context per test.',
    'Agents: Planner, Generator, Healer.',
  ]],
];
