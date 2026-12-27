import { K, T, W, terms, compare, steps, code, table } from './helpers.js';

export const lecture = {
  id: 'l1', kind: 'lecture', num: 'L1', icon: 'flask',
  title: 'Introduction to Software Construction and Testing',
  navTitle: 'Construction & Testing', mapLabel: 'Intro & testing',
  short: 'What construction and testing are, the five methodologies, the kinds of testing, tools, best practices and ethics.',
  goals: ['List the six construction activities', 'Name the five testing levels', 'Match each methodology to its one-line idea', 'Separate black, gray and white box testing', 'Recall the ethics principles'],
  sections: [
    {
      id: 'construction', title: 'Software construction',
      body: `<div class="prose">
        <p><strong>Software construction</strong> is the process of creating software, including the <strong>design, development, testing, and deployment</strong> of software systems.</p>
      </div>
      ${table(['Activity', 'What it involves'], [
        ['<strong>Requirements analysis</strong>', 'Identify the needs of the system: functional and non-functional requirements'],
        ['<strong>Design</strong>', 'Detailed design: architecture, data structures, algorithms, user interfaces'],
        ['<strong>Implementation</strong>', 'Write the code using programming languages, development tools, and SE principles'],
        ['<strong>Testing</strong>', 'Verify and validate that the system meets requirements and works as expected'],
        ['<strong>Deployment</strong>', 'Install, configure, and deploy the system in the production environment'],
        ['<strong>Maintenance</strong>', 'Update, modify, and fix the system over time as user needs change'],
      ])}
      ${K('The activities are connected. A bad requirement causes a bad design, a bad design creates difficult code, and difficult code is difficult to test.')}`
    },
    {
      id: 'testing', title: 'Software testing and its levels',
      body: `<div class="prose">
        <p><strong>Software testing</strong> is the process of evaluating the <strong>quality, functionality, and performance</strong> of software to ensure it meets the requirements and expectations of its users.</p>
      </div>
      ${terms([
        ['cube', 'Unit testing', 'Tests individual components or modules to ensure they function correctly.'],
        ['plugs-connected', 'Integration testing', 'Tests how different components or modules work together.'],
        ['desktop', 'System testing', 'Tests the entire system against the specified requirements.'],
        ['handshake', 'Acceptance testing', 'Tests that the software meets the acceptance criteria of the customer or end user.'],
        ['arrow-u-up-left', 'Regression testing', 'Tests the software after changes or updates to ensure no new defects were introduced.'],
      ])}
      ${W('u1Levels')}
      ${T('Unit is one component alone, integration is components together, system is the whole product. If the question says "login, database and API work together" the answer is integration, not system.')}`
    },
    {
      id: 'methodologies', title: 'The five construction methodologies',
      body: `<div class="prose"><p>Know the one-line idea of each model. Typical questions give a scenario and ask which model fits (practise in Lab 1 below).</p></div>
      ${table(['Methodology', 'Approach'], [
        ['<strong>Waterfall</strong>', '<strong>Linear</strong> approach: requirements, design, implementation, testing, deployment run in a sequential manner.'],
        ['<strong>Agile</strong>', '<strong>Iterative and incremental</strong>. Delivers working software in short iterations with frequent feedback and adaptation to changing requirements.'],
        ['<strong>V-model</strong>', '<strong>Verification and Validation</strong> model. Shaped like a V: requirements at the top, then design, implementation, testing, deployment. Each development phase has a matching testing phase.'],
        ['<strong>Spiral</strong>', '<strong>Risk-driven</strong>. Iteratively builds and evaluates software, focusing on identifying and mitigating risks.'],
        ['<strong>Extreme Programming (XP)</strong>', '<strong>Iterative and incremental</strong>. Emphasizes customer satisfaction, teamwork, and frequent deliveries.'],
      ])}
      ${W('u1VModel')}
      ${K('Keyword shortcuts: Waterfall = linear/sequential. Agile = iterative + feedback. V-model = a test phase for every development phase. Spiral = risk. XP = customer satisfaction, teamwork, frequent deliveries.')}
      ${T('Agile and XP are both "iterative and incremental". XP is a specific Agile methodology, so do not pick it unless the scenario mentions its practices (TDD, pair programming, very short cycles).')}`
    },
    {
      id: 'types', title: 'Testing methodologies (types)',
      body: `${table(['Type', 'Definition'], [
        ['<strong>Black box</strong>', 'Testing <strong>without</strong> knowledge of the internal workings or code'],
        ['<strong>White box</strong>', 'Testing <strong>with</strong> knowledge of the internal workings or code'],
        ['<strong>Gray box</strong>', 'Testing with <strong>some</strong> knowledge of the internal workings or code'],
        ['<strong>Functional</strong>', 'Testing software for its intended functionality'],
        ['<strong>Non-functional</strong>', 'Testing performance, scalability, security, and other non-functional requirements'],
        ['<strong>Regression</strong>', 'Testing after changes or updates to ensure no new defects were introduced'],
        ['<strong>Acceptance</strong>', 'Testing to ensure the software meets the acceptance criteria of the customer or end user'],
        ['<strong>Exploratory</strong>', 'Unscripted, unstructured testing to discover new issues or defects'],
      ])}
      ${W('u1Boxes')}
      ${K('Think of the code as a box. Black: you cannot see inside. White: you can see everything. Gray: you can see a bit.')}
      ${T('Exploratory testing is unscripted. If a tester follows written test cases step by step it is not exploratory.')}`
    },
    {
      id: 'tools', title: 'Tools and technologies',
      body: `<div class="prose"><p>You are expected to name an example tool per category.</p></div>
      ${compare(['hammer', 'Software construction', [
        '<strong>IDEs:</strong> Eclipse, Visual Studio, IntelliJ IDEA',
        '<strong>Version control:</strong> Git, SVN, Mercurial',
        '<strong>Agile project management:</strong> Jira, Trello, Asana',
        '<strong>Code editors:</strong> Sublime Text, Atom, Emacs',
        '<strong>Build automation:</strong> Maven, Gradle, Ant',
        '<strong>Deployment automation:</strong> Ansible, Puppet, Chef',
        '<strong>CI/CD:</strong> Jenkins, Travis CI, CircleCI',
        '<strong>Code analysis:</strong> SonarQube, CodeCoverage',
        '<strong>Code generation:</strong> Eclipse Code Generation, Visual Studio Code Generator',
        '<strong>TDD tools:</strong> JUnit, TestNG, NUnit',
      ]], ['bug', 'Software testing', [
        '<strong>Test management:</strong> TestRail, TestLink, PractiTest',
        '<strong>Automated testing:</strong> Selenium, Appium, TestComplete',
        '<strong>Performance testing:</strong> JMeter, LoadRunner, Gatling',
        '<strong>Security testing:</strong> Burp Suite, OWASP ZAP, Vega',
        '<strong>Testing frameworks:</strong> JUnit, TestNG, NUnit',
        '<strong>Acceptance testing:</strong> Cucumber, JBehave, SpecFlow',
        '<strong>Regression testing:</strong> TestComplete, TestLink',
        '<strong>Defect tracking:</strong> JIRA, Bugzilla, Redmine',
        '<strong>Test data management:</strong> TestData Manager, TestData Pro',
        '<strong>Continuous testing:</strong> Jenkins, Travis CI, CircleCI',
      ]])}
      ${K('CI/CD tools build and test the software automatically whenever code changes. Some tools appear twice (JUnit, TestNG, NUnit as TDD tools and testing frameworks; Jenkins, Travis CI, CircleCI for CI/CD and continuous testing; JIRA for Agile management and defect tracking).')}`
    },
    {
      id: 'practices', title: 'Best practices',
      body: `${compare(['hammer', 'Construction', [
        'Follow a development process (Agile, Scrum, Waterfall)',
        'Use version control (Git, SVN)',
        'Write clean, readable code',
        'Use modular design',
        'Use abstraction and encapsulation',
        'Test-Driven Development (TDD): write tests before code',
        'CI/CD to automate build, test, deploy',
      ]], ['bug', 'Testing', [
        'Test early and often',
        'Test thoroughly: functional, performance, security, usability',
        'Use automated testing (Selenium, Appium)',
        'Test for accessibility',
        'Test for security vulnerabilities',
        'Use testing frameworks (JUnit, TestNG)',
        'Use defect tracking tools (JIRA, Bugzilla)',
      ]])}`
    },
    {
      id: 'ethics', title: 'Ethics for software developers',
      body: `${terms([
        ['medal', 'Honesty and integrity', 'Report the real state of the software, including bad news.'],
        ['lock-key', 'Respect for users', 'Protect their privacy and data.'],
        ['shield-check', 'Responsibility', 'Own the quality of the product and its defects.'],
        ['eye', 'Transparency', 'Be open about what the software can and cannot do.'],
        ['users-three', 'Collaboration', 'Work well with developers, testers, and users.'],
        ['graduation-cap', 'Continuous learning', 'Keep skills and knowledge up to date.'],
        ['scales', 'Compliance', 'Follow laws on data privacy and security.'],
      ])}
      ${K('Seven principles: honesty and integrity, respect for users (privacy and data), responsibility for quality and defects, transparency about capabilities, collaboration, continuous learning, compliance with laws.')}`
    },
  ],
};

const lab1 = {
  id: 'lab1', kind: 'lab', num: 'Lab 1', icon: 'clipboard-text',
  title: 'Methodologies & Testing Categories',
  navTitle: 'Methodologies & Testing', mapLabel: 'Methods & tests',
  short: 'Methodology use cases, the Spiral phases, V vs Spiral, Agile vs XP, verification vs validation, functional vs non-functional, and levels with examples.',
  goals: ['Pick the right methodology for a scenario', 'Name the four Spiral phases in order', 'Contrast V-model with Spiral and Agile with XP', 'Explain verification vs validation', 'Give an e-commerce example per testing level'],
  sections: [
    {
      id: 'overview', title: 'Course roadmap and assessment',
      body: `<div class="prose">
        <p>The lab recaps software construction (methodologies and use cases), the main testing categories, and the tools. The course flows as: <strong>How do I write software? → How do I design it well? → How do I make sure it works?</strong></p>
      </div>
      ${table(['No.', 'Topic'], [
        ['1', 'Introduction to Software Construction & Testing'],
        ['2', 'Imperative & Declarative Programming'],
        ['3 to 4', 'Functional Programming I & II'],
        ['5 to 6', 'Design Patterns I & II'],
        ['7', 'Design Abstractions & Layered Designs'],
        ['8', 'Design by Contract: Interface Specification'],
        ['9', 'Test Driven Development'],
        ['10', 'Manual Testing'],
        ['11', 'End-to-End Testing'],
        ['12', 'Performance Testing'],
      ])}
      ${K('Assessment: Project 40% (Milestone 1 10%, Milestone 2 15%, Milestone 3 15%), Midterm exam 25%, Final exam 35%.')}`
    },
    {
      id: 'use-cases', title: 'Methodology use cases',
      body: `${table(['Scenario', 'Best methodology'], [
        ['Completely fixed requirements, almost no expected changes (banking, government, manufacturing)', '<strong>Waterfall</strong>'],
        ['Mobile or web app where users constantly give feedback', '<strong>Agile</strong>'],
        ['Software that controls a medical device (safety-critical)', '<strong>V-model</strong>'],
        ['Huge, complex project with significant technical risks (e.g. online banking system)', '<strong>Spiral</strong>'],
        ['Small team, rapidly changing requirements, strong focus on TDD and pair programming', '<strong>XP</strong>'],
      ])}
      ${W('u1Methodology')}
      ${T('Watch the trigger words: "fixed" means Waterfall, "feedback" means Agile, "safety-critical" means V-model, "risk" means Spiral, "TDD / pair programming" means XP.')}`
    },
    {
      id: 'spiral-v', title: 'Spiral phases and V-model vs Spiral',
      body: `<div class="prose"><p>The four Spiral phases, in order, repeated in every loop:</p></div>
      ${steps([
        ['Planning', 'Gather requirements, set objectives, explore alternatives, outline solutions.'],
        ['Risk Analysis', 'Identify risks, evaluate feasibility, create strategies, build a prototype.'],
        ['Engineering', 'Design, code, test, and deploy based on the prototype.'],
        ['Evaluation', 'Collect client feedback, review changes, fix issues, prepare the next spiral.'],
      ])}
      ${W('u1Spiral')}
      ${table(['Aspect', 'V-Model', 'Spiral Model'], [
        ['Structure', 'Sequential, V-shaped', 'Iterative, spiral cycles'],
        ['Testing', 'After each development phase', 'During each cycle'],
        ['Risk / change', 'Low risk, good for stable requirements', 'High risk tolerance, good when requirements or risks evolve'],
        ['Flexibility', 'Rigid, hard to change', 'Flexible, adapts easily'],
        ['Documentation', 'Heavy, detailed at each step', 'Moderate, supports prototypes'],
        ['Best for', 'Safety-critical, well-defined systems', 'Complex, high-risk, evolving projects'],
      ])}`
    },
    {
      id: 'agile-xp', title: 'Agile vs XP',
      body: `${table(['Aspect', 'Agile', 'Extreme Programming (XP)'], [
        ['Type', 'Broad philosophy with multiple methodologies', 'A specific Agile methodology'],
        ['Main focus', 'Customer collaboration, flexibility, delivery', 'Technical excellence, code quality'],
        ['Iterations', 'Short iterations, 2 to 4 weeks', 'Very short iterations, 1 to 2 weeks'],
        ['Feedback', 'In planning and review phases', 'Continuous customer feedback'],
        ['Engineering practices', 'Not specific', 'TDD, pair programming, CI, refactoring'],
        ['Roles', 'Defined roles (Scrum Master, Product Owner)', 'Fewer roles, collective code ownership'],
        ['Releases', 'At the end of iterations', 'Small, frequent releases, even within iterations'],
      ])}
      ${K('Agile focuses on managing the process and adapting to change. XP focuses more on how the code is written.')}`
    },
    {
      id: 'categories', title: 'Testing categories and levels with examples',
      body: `<div class="prose">
        <p><strong>Verification</strong>: "Are we building the product <em>right</em>?" (correctness). <strong>Validation</strong>: "Are we building the <em>right</em> product?" (usefulness).</p>
      </div>
      ${W('u1VerVal')}
      ${table(['Aspect', 'Functional testing', 'Non-functional testing'], [
        ['Purpose', 'Verify the system functions correctly per requirements', 'Ensure the system performs well in speed, security, usability'],
        ['Focus', 'What does the system do? (features and functions)', 'How does the system behave? (performance, usability, reliability)'],
        ['Types', 'Unit, integration, system, UAT, smoke', 'Performance, load, security, usability'],
        ['Based on', 'Functional requirements or use cases', 'Non-functional requirements (performance, scalability)'],
        ['Calculator example', 'Checking 2 + 2 = 4 works', 'Checking it is fast under heavy use and easy to use'],
      ])}
      ${W('u1FuncNonFunc')}
      <div class="prose"><p>Testing levels with the e-commerce example from the lab:</p></div>
      ${table(['Level', 'Example'], [
        ['Unit', 'A login function returns true for valid credentials'],
        ['Integration', 'Login, database, and API work together'],
        ['System', 'Run the full e-commerce site end to end'],
        ['Acceptance (UAT)', 'Client verifies checkout works before launch (final testing by clients or stakeholders)'],
        ['Regression', 'Re-test checkout after adding a Wishlist feature'],
        ['Smoke', 'Quick tests of the basic functionality of the system'],
      ])}
      ${code(`
// Unit test for the calculator example (extra example, not on slides)
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;

class CalculatorTest {
    @Test
    void addReturnsSum() {
        Calculator calc = new Calculator();
        assertEquals(4, calc.add(2, 2));   // functional test: 2 + 2 = 4
    }
}`, 'Java · JUnit 5 · extra example')}
      ${T('Smoke testing is a quick check of basic functionality, not a deep test. Do not confuse it with regression (re-testing after a change).')}`
    },
  ],
};

const lab7 = {
  id: 'lab7', kind: 'lab', num: 'Lab 7', icon: 'bug',
  title: 'Manual Testing and Writing Techniques',
  navTitle: 'Manual Testing', mapLabel: 'Test cases & bugs',
  short: 'ISTQB principles, scenarios and test cases, black box techniques, execution, bug reports, severity and priority.',
  goals: ['Recall the seven ISTQB principles', 'Turn a user story into scenarios and test cases', 'Apply equivalence partitioning, boundary values and decision tables', 'Write a bug report with a good title', 'Separate severity from priority'],
  sections: [
    {
      id: 'basics', title: 'Testing basics and the seven principles',
      body: `<div class="prose">
        <p><strong>Software testing</strong> is the process of evaluating software to check whether it <strong>meets specified requirements</strong> and expected behaviors. It helps identify defects, assess quality, and reduce the risk of failures.</p>
        <p><strong>Why do we test?</strong> Detect defects before users do, verify requirements are implemented correctly, reduce the risk of failures, improve confidence in quality. It also prevents financial and reputational loss, reduces maintenance costs, raises customer satisfaction, and prevents life-threatening failures in critical systems (airline, banking, medical).</p>
        <p><strong>Think about it</strong> (hidden slide): a shop accepts orders without payment, miscalculates discounts, loses cart items, and shows other customers' orders. Which defect would you fix first, and why?</p>
      </div>
      ${table(['Term', 'It answers', 'Common activities', 'Login example'], [
        ['<strong>Verification</strong>', 'Are we building the product right?', 'Code reviews, design inspections', 'Login follows the specified password requirements'],
        ['<strong>Validation</strong>', 'Are we building the right product?', 'User feedback, acceptance testing', 'Users can log in and reach their accounts as intended'],
      ])}
      <div class="prose"><p>The <strong>seven ISTQB principles</strong>:</p></div>
      ${table(['Principle', 'Meaning'], [
        ['1. Testing shows the presence of defects, not their absence', 'You can prove there are bugs, never that there are none.'],
        ['2. Exhaustive testing is impossible', 'Test representative cases, not every input.'],
        ['3. Early testing saves time and money', 'The sooner a bug is found (even in requirements), the cheaper it is.'],
        ['4. Defects cluster in certain areas', 'Most bugs sit in a few risky modules.'],
        ['5. Pesticide paradox', 'Repeating the same tests makes them less effective, so vary the cases.'],
        ['6. Testing depends on context', 'Testing a game is not testing a banking app.'],
        ['7. Absence of defects does not guarantee a useful system', 'A bug-free app that misses user needs still fails.'],
      ])}
      ${table(['', 'Static testing', 'Dynamic testing'], [
        ['How', 'Without running the code', 'By executing the program'],
        ['Finds', 'Structural, documentation or logic flaws early (defect prevention)', 'Functional or runtime issues (defect detection)'],
        ['Techniques', 'Reviews, walkthroughs, inspections', 'Unit, integration, system, UAT'],
      ])}
      <div class="prose"><p class="small muted">The static vs dynamic table is a hidden slide in the deck.</p>
        <p><strong>Levels</strong> (unit, integration, system, acceptance): see <a href="#/m/l1">L1</a> for definitions. The lab adds: unit tests are run by developers and are the most frequent, system testing is the end-to-end test, acceptance testing is the least frequent.</p></div>
      ${table(['Classified by', 'Types', 'Login example'], [
        ['What we test', 'Functional vs non-functional', 'Does login work? vs how fast does it respond?'],
        ['Knowledge of code', 'Black box vs white box', 'Test from the UI vs test internal logic and code paths'],
        ['How tests run', 'Manual vs automated', 'A tester performs the steps vs a script does'],
      ])}
      ${K('<strong>Manual testing</strong>: a person executes test cases and evaluates results without automated scripts (good for exploratory, usability, ad hoc). <strong>Automated testing</strong>: tools and scripts execute and verify (good for repetitive and regression testing). The classes overlap: one login test can be functional, black box and manual.')}`
    },
    {
      id: 'process', title: 'The testing process, scenarios and test cases',
      body: `<div class="prose"><p>The <strong>Software Testing Life Cycle (STLC)</strong>. The phases overlap in real projects.</p></div>
      ${steps([
        ['Requirement analysis', 'Understand what needs testing, find testable requirements, clarify ambiguities.'],
        ['Test planning', 'Strategy, resources, schedule, tools, roles.'],
        ['Test case development (design)', 'Write test cases, scripts and expected results.'],
        ['Test environment setup', 'Prepare hardware and software, for example database and test servers.'],
        ['Test execution', 'Run tests, log defects, retest after fixes.'],
        ['Test closure', 'Evaluate the cycle, record lessons learned, archive results.'],
      ])}
      ${table(['Stage', 'Question', 'Work'], [
        ['<strong>Test design</strong>', 'What should we test?', 'Identify scenarios, design test cases, select test data'],
        ['<strong>Test implementation</strong>', 'Are we ready to test?', 'Organise test cases, prepare data, set up the environment'],
        ['<strong>Test execution</strong>', 'Does it behave as expected?', 'Run cases, compare actual with expected, report defects'],
      ])}
      ${table(['Important term', 'Definition'], [
        ['<strong>Test plan</strong>', 'Document defining the scope, objectives, resources and approach for testing'],
        ['<strong>Test scenario</strong>', 'High-level description of a functionality to be tested'],
        ['<strong>Test case</strong>', 'Preconditions, inputs, steps and expected results that verify a specific behavior'],
        ['<strong>Test suite</strong>', 'Collection of related test cases organised for execution'],
        ['<strong>Defect / bug</strong>', 'Flaw that may cause incorrect or unexpected behavior'],
      ])}
      ${table(['', 'Test scenario', 'Test case'], [
        ['Level', 'What to test (high level)', 'How to test (detailed instructions)'],
        ['Covers', 'A behavior or functionality', 'One specific condition'],
        ['Example', 'Verify login functionality', 'Verify login with an incorrect password'],
      ])}
      ${K('One scenario can have many test cases. Testing finds the failure, <strong>debugging</strong> (developer) finds the cause and fixes it, <strong>retesting</strong> checks the fix.')}
      <div class="prose">
        <p><strong>How to start:</strong> read the requirements or user stories, make a checklist of features, prioritise critical ones (login, payments), prepare test data, decide where to record results (Sheets, Trello, Jira), execute step by step and report clearly. The chain is: user story, scenario, test case plus data, execution, actual result or defect report.</p>
        <p><strong>Start with a requirement.</strong> <strong>Acceptance criteria</strong> are the measurable conditions a feature must meet to be accepted. For the login story: valid credentials allow access, invalid ones deny access and show an error, success redirects to the account page.</p>
        <p><strong>Identify scenarios</strong> (hidden slide): study the requirement, find the main behaviors, consider valid, invalid and alternative conditions, write high-level scenarios, check they cover the requirement. For login: valid credentials, invalid credentials, empty required fields, redirection after success, correct error messages.</p>
      </div>`
    },
    {
      id: 'writing', title: 'Writing effective test cases',
      body: `<div class="prose"><p><strong>Attributes:</strong> TC ID (unique), title (what is verified), preconditions (state required first), test data (inputs), steps, expected result, actual result (observed), status (Pass, Fail, Blocked...), postconditions (state afterwards).</p></div>
      ${table(['Field', 'TC-001 from the lab'], [
        ['Title', 'Verify successful login with valid credentials'],
        ['Precondition', 'User must have a valid account'],
        ['Test steps', '1. Open Login Page<br>2. Enter valid username and password<br>3. Click Login'],
        ['Test data', 'Username: user<br>Password: Pass@123'],
        ['Expected result', 'Dashboard should load successfully'],
        ['Postcondition', 'User remains logged in'],
      ])}
      ${W('u1TestCase')}
      <div class="prose"><p><strong>Writing tips:</strong> start with the <strong>happy path</strong>, cover <strong>positive and negative</strong> inputs, keep steps clear and reproducible, be specific (data, messages, outputs), be accurate to real system behavior, consider risks and edge cases. Anyone should be able to run a test case just by reading it, and trace it to a requirement or user story.</p>
        <p><strong>TC practice (US01, "Add a new Computer").</strong> The bad test cases ("Check Computer name field", "Check Dates fields") fail for four reasons: user story number missing, vague titles, incomplete steps, missing expected results.</p>
        <p>Better <strong>functional</strong> titles say the input and outcome: "Add a new computer with valid inputs", "Add a new computer without one mandatory field", "Verify entering introduced date in the future is NOT allowed".</p></div>
      ${table(['Functional-based test case', 'Scenario-based test case'], [
        ['One function, one input-output behavior', 'A real-world workflow across functions'],
        ['Derived from requirements (SRS, FRS)', 'Simulates user interaction, sequential actions across modules'],
        ['Valid credentials log the user in', 'Search a product, add it to the cart, check out'],
      ])}
      <div class="prose"><p class="small muted">Functional vs scenario-based is a hidden slide in the deck.</p>
        <p><strong>Repeated steps.</strong> When the same action hits different components with different expected results, write one step and a <strong>parameter table</strong>: "Verify button colors as in P_01" (Add This Computer #0064cd, Cancel #9d261d, Add New Computer #0064cd) and "Verify label fonts as in P_02" (all Sans).</p>
        <p><strong>Validation inputs.</strong> When one action is looped over many values, name the value sets: <strong>VI_01 valid</strong> (upper case, lower case, mixed letters: computer is added) and <strong>VI_02 invalid</strong> (empty, special characters, Arabic letters: message "Should be in English Letters").</p></div>
      ${K('Tip from the lab: order execution by risk, dependencies, test data and testing objectives, and include both valid and invalid inputs.')}`
    },
    {
      id: 'blackbox', title: 'Black box testing techniques',
      body: `<div class="prose"><p><strong>Black box testing</strong> evaluates functionality without knowledge of the internal code or structure. Focus: inputs, outputs, expected behavior. We cannot test every input and combination, so we choose with three techniques.</p>
        <p><strong>Equivalence Partitioning (EP)</strong>: divide inputs into groups expected to behave the same, then pick representative values from each. Lab example, discount by purchase amount: below 1000 EGP 0%, 1000 to 5000 EGP 20%, above 5000 EGP 40% (three partitions).</p>
        <p><strong>Boundary Value Analysis (BVA)</strong>: test values at and around the boundaries. For the same example: <strong>999, 1000, 1001, 4999, 5000, 5001</strong>. The slide also marks -1 as an invalid input.</p></div>
      ${W('u1Partition')}
      <div class="prose"><p><strong>Decision table testing</strong>: for outputs that depend on a <strong>combination of conditions</strong>. Rules: purchase P &gt; 1000 gives 20%. Salary S &lt; 4000 gives an additional 20% regardless of the purchase.</p></div>
      ${table(['', 'R1', 'R2', 'R3', 'R4'], [
        ['Condition: P &gt; 1000', 'T', 'F', 'T', 'F'],
        ['Condition: S &lt; 4000', 'T', 'T', 'F', 'F'],
        ['<strong>Action: discount</strong>', '<strong>40%</strong>', '<strong>20%</strong>', '<strong>20%</strong>', '<strong>0%</strong>'],
      ])}
      ${W('u1DecisionTable')}
      ${T('Each column (rule) is one test case. n true/false conditions give 2 to the power n rules. Note that this table uses P &gt; 1000 (1000 itself gets nothing), while the partition example starts its 20% band at 1000.')}`
    },
    {
      id: 'execution', title: 'Execution and the Add to Cart exercise',
      body: `${steps([
        ['Prepare', 'Test environment and data.'],
        ['Execute', 'Follow the test case steps.'],
        ['Record', 'Write down the actual results.'],
        ['Compare', 'Actual against expected.'],
        ['Assign a status', 'Pass, Fail, Blocked, or Not Run.'],
        ['Report', 'Document unexpected behavior and report suspected defects.'],
      ])}
      <div class="prose"><p><strong>Warm-up (login on demoblaze.com)</strong>: US01 "sign in with my username and password". The solution has TC-001 to TC-008: valid login, invalid password, non-existing username, empty fields, changed letter case, session after refresh, logout, repeated failed logins.</p>
        <p><strong>Exercise: Add to Cart.</strong> At least 2 cases (positive and negative), one in full detail with actual results, report any confirmed defect. <strong>US02</strong>: as a logged-in user I want to add a product to my cart so I can buy it later. Criteria: a confirmation alert appears, the product is listed on the Cart page, <strong>guests must log in</strong> before adding.</p></div>
      ${table(['Solution test case title', 'Precondition'], [
        ['Verify "Add to Cart" from product page adds item successfully', 'Logged in'],
        ['Verify "Add to Cart" from category page adds item and shows alert', 'Logged in'],
        ['Verify anonymous user is redirected to login when adding to cart', 'Not logged in'],
        ['Verify adding same product twice increases quantity and total', 'Logged in'],
        ['Verify cart total equals sum of product prices', 'Logged in'],
        ['Verify adding new product updates total correctly', 'One product in cart'],
        ['Verify removing a product updates total correctly', 'Products in cart'],
        ['Verify product name and price in cart match product page', 'Product added'],
        ['Verify cart items remain after refresh or navigation', 'Products in cart'],
      ])}
      ${table(['Step (guest user)', 'Expected', 'Actual', 'Result'], [
        ['Open demoblaze.com', 'Homepage shows product list', 'Loaded', 'Pass'],
        ['Select Samsung Galaxy S6', 'Product details page opens', 'Opened', 'Pass'],
        ['Click "Add to Cart" while logged out', 'Alert or redirect to login', 'Product added, no redirect or alert', '<strong>Fail</strong>'],
        ['Open Cart page', 'Cart empty, no session exists', 'Product is in the cart', '<strong>Fail</strong>'],
      ])}
      ${K('One failed step fails the whole test case. This one is the confirmed defect of the exercise.')}
      <div class="prose"><p><strong>Trello</strong> (hidden slide): a project management tool. Make test scenarios into cards and organise them in lists by status or priority. Sheets or Jira also work.</p></div>`
    },
    {
      id: 'bugs', title: 'Bug reports, severity and priority',
      body: `<div class="prose"><p><strong>Common software problems</strong> (hidden slide): wrong results from misunderstood requirements (icon shown where an image was expected), unclear workflows (added user cannot log in because login was never tested), untested paths (searching trips with no prices). <strong>Test case problems</strong>: unclear steps, missing data or expected results, outdated or badly organised cases. Result: missed defects and lower quality.</p>
        <p>A <strong>software bug</strong> is an error, flaw or fault that causes an incorrect or unexpected result. A <strong>bug report</strong> documents it so it can be understood, reproduced, investigated and resolved.</p>
        <p><strong>Reporting steps:</strong> take a screenshot, repeat the scenario, write it down clearly, report it in the proper tool or channel, raise a flag if it is a blocker or critical, word it politely and professionally.</p>
        <p><strong>Title</strong> = short descriptive summary: <strong>what, where, when</strong>. Bad: "Add to Cart doesn't work." Good: "Guest user can add products to cart without logging in."</p></div>
      ${table(['Field', 'Lab bug report'], [
        ['Title', 'Guest user can add products to cart without logging in'],
        ['Severity', 'Medium'],
        ['TC#', 'TC-012'],
        ['Steps', 'Open demoblaze.com, select Samsung Galaxy S6, click Add to Cart, open Cart'],
        ['Precondition', 'User is logged out and cart is empty'],
        ['Expected', 'User redirected to login page'],
        ['Actual', 'Product is added and appears in the cart without login'],
        ['Area', 'Add to Cart (US02)'],
        ['Release', '#3.2'],
        ['Evidence', 'Screenshot of the product in the guest cart'],
      ])}
      ${W('u1BugTitle')}
      <div class="prose"><p>A hidden example reports "New computer doesn't exist in the Grid after a successful addition" (severity Critical), with a <em>More info</em> field: the computer may not have been saved to the database.</p></div>
      ${table(['Severity', 'Priority'], [
        ['How seriously the defect affects the system', 'How urgently it should be fixed'],
        ['Technical impact and functionality', 'Business needs and urgency'],
      ])}
      ${W('u1Severity')}
      ${T('Severity and priority are independent. A misspelled company name on the homepage is <strong>low severity but high priority</strong>. A rare crash in an unused admin feature is high severity with lower priority.')}`
    },
  ],
};

export const labs = [lab1, lab7];

const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
export const questions = [
  Q('l1-1', 'l1', 'Which list contains all six software construction activities from the lecture?', ['Requirements analysis, design, implementation, testing, deployment, maintenance', 'Planning, design, implementation, testing, release, marketing', 'Requirements analysis, coding, debugging, testing, documentation, billing', 'Design, implementation, integration, testing, deployment, retirement'], 'The lecture lists requirements analysis, design, implementation, testing, deployment and maintenance.'),
  Q('l1-2', 'l1', 'Which statement best defines software testing?', ['Evaluating the quality, functionality, and performance of software to ensure it meets requirements and user expectations', 'Writing code that implements the system requirements', 'Removing all defects from a program before release', 'Installing the system in the production environment'], 'Testing is evaluation of quality, functionality and performance against requirements and expectations. It cannot promise zero defects.'),
  Q('l1-3', 'l1', 'A tester checks that the login function, the user database and the authentication API work correctly together. Which testing level is this?', ['Integration testing', 'Unit testing', 'System testing', 'Acceptance testing'], 'Components working together is integration testing. System testing would cover the entire system.'),
  Q('l1-4', 'l1', 'The team adds a Wishlist feature to an online shop and then re-runs the old checkout tests. What is this?', ['Regression testing', 'Acceptance testing', 'Exploratory testing', 'Unit testing'], 'Regression testing re-tests after changes to ensure no new defects were introduced.'),
  Q('l1-5', 'l1', 'A hospital is building software that controls an infusion pump. Requirements are well defined and every development phase must have a matching test phase. Which methodology fits best?', ['V-model', 'Waterfall', 'Extreme Programming', 'Agile'], 'V-model pairs each development phase with a testing phase, ideal for safety-critical systems. Waterfall has no such pairing.'),
  Q('l1-6', 'l1', 'A bank starts a huge online banking platform with several unproven technologies. Management wants prototypes and risk evaluation before building each part. Which methodology?', ['Spiral', 'Waterfall', 'V-model', 'Extreme Programming'], 'Spiral is risk-driven: each loop identifies and mitigates risks, with a prototype.'),
  Q('l1-7', 'l1', 'Which description matches Extreme Programming (XP)?', ['Iterative and incremental, emphasizing customer satisfaction, teamwork, and frequent deliveries', 'A linear approach where phases run sequentially', 'Risk-driven, iteratively building and evaluating software', 'Shaped like a V with a test phase for every development phase'], 'The slide describes XP as iterative and incremental with customer satisfaction, teamwork and frequent deliveries.'),
  Q('l1-8', 'l1', 'A tester has no access to the source code and only checks inputs against expected outputs. Which approach is this?', ['Black box testing', 'White box testing', 'Gray box testing', 'Exploratory testing'], 'No knowledge of internal workings or code means black box.'),
  Q('l1-9', 'l1', 'A tester reads the source of a function and writes tests so that every branch of every <code>if</code> is executed. Which approach is this?', ['White box testing', 'Black box testing', 'Non-functional testing', 'Acceptance testing'], 'Using knowledge of the code to design the tests is white box testing.'),
  Q('l1-10', 'l1', 'Which is the best description of exploratory testing?', ['Unscripted, unstructured testing to discover new issues or defects', 'Re-testing after a change to confirm nothing broke', 'Testing against the acceptance criteria of the customer', 'Testing performance and scalability under load'], 'Exploratory testing is unscripted and unstructured, aimed at discovering new defects.'),
  Q('l1-11', 'l1', 'Which pair of tools belongs to the same category of the lecture tool list (build automation)?', ['Maven and Gradle', 'Jenkins and Selenium', 'Git and JMeter', 'Cucumber and Ansible'], 'Build automation: Maven, Gradle, Ant. Jenkins is CI/CD, Selenium is automated testing, JMeter is performance testing.'),
  Q('l1-12', 'l1', 'A team wants to automate building, testing and deploying every time code is pushed. Which tools fit this CI/CD goal?', ['Jenkins, Travis CI, CircleCI', 'Eclipse, Visual Studio, IntelliJ IDEA', 'Burp Suite, OWASP ZAP, Vega', 'Bugzilla, Redmine, JIRA'], 'Jenkins, Travis CI and CircleCI are the CI/CD tools. The others are IDEs, security testing and defect tracking.'),
  Q('l1-13', 'l1', 'A QA engineer wants to record, assign and follow up on bugs found during testing. Which tool category is needed?', ['Defect tracking (JIRA, Bugzilla, Redmine)', 'Performance testing (JMeter, LoadRunner, Gatling)', 'Version control (Git, SVN, Mercurial)', 'Build automation (Maven, Gradle, Ant)'], 'Defect tracking tools manage the lifecycle of bugs.'),
  Q('l1-14', 'l1', 'Which practice means writing the tests before writing the code?', ['Test-Driven Development (TDD)', 'Regression testing', 'Continuous deployment', 'Exploratory testing'], 'TDD is listed among the best practices: write tests before code.'),
  Q('l1-15', 'l1', 'A developer discovers a serious security flaw just before release and the manager asks to keep it quiet. Which ethical principles are most directly at stake?', ['Honesty and integrity, and responsibility for quality and defects', 'Continuous learning and collaboration', 'Compliance with licensing of version control tools', 'Abstraction and encapsulation'], 'Hiding a known defect violates honesty and integrity and responsibility for quality. It may also breach compliance with security laws.'),
  Q('l1-16', 'l1', 'Critical analysis: why does the lecture say bad requirements hurt testing later?', ['A bad requirement leads to a bad design, which creates difficult code, which is difficult to test', 'Testing tools cannot read requirement documents', 'Requirements are only used during deployment', 'Test cases are automatically generated from requirements'], 'The construction activities are connected: problems flow downstream.'),
  Q('lab1-1', 'lab1', 'A start-up builds a mobile app and users constantly send feedback that changes priorities every two weeks. Which methodology fits best?', ['Agile', 'Waterfall', 'V-model', 'Spiral'], 'Agile is iterative and incremental, with frequent feedback and adaptation to changing requirements.'),
  Q('lab1-2', 'lab1', 'What are the four phases of the Spiral model, in order?', ['Planning, Risk Analysis, Engineering, Evaluation', 'Planning, Engineering, Risk Analysis, Evaluation', 'Requirements, Design, Engineering, Testing', 'Risk Analysis, Planning, Evaluation, Engineering'], 'Spiral loops go Planning, Risk Analysis, Engineering, Evaluation, then the next spiral starts.'),
  Q('lab1-3', 'lab1', 'Which statement correctly contrasts Agile with XP?', ['XP is a specific Agile methodology with practices like TDD and pair programming, while Agile is a broad philosophy', 'Agile uses 1 to 2 week iterations while XP uses 2 to 4 weeks', 'XP has many defined roles such as Scrum Master, while Agile has none', 'Agile prescribes TDD and pair programming, while XP does not'], 'XP is one Agile methodology, with shorter iterations (1 to 2 weeks), continuous feedback and specific engineering practices.'),
  Q('lab1-4', 'lab1', 'A user acceptance session shows that a feature works exactly as specified, but customers say they do not need it. Which question has failed?', ['Validation: are we building the right product?', 'Verification: are we building the product right?', 'Regression: did the change break old behaviour?', 'Smoke: does the basic system start?'], 'The product meets its spec (verification passes) but is not useful, so validation fails.'),
  Q('lab1-5', 'lab1', 'Which test is a non-functional test of a calculator app?', ['Checking that it stays fast and responsive under heavy use', 'Checking that 2 + 2 gives 4', 'Checking that dividing 6 by 3 gives 2', 'Checking that the square root button returns the right value'], 'Speed and usability are non-functional. The others check what the calculator does.'),
  Q('lab1-6', 'lab1', 'Compared with the V-model, what is a key advantage of the Spiral model?', ['It is flexible and adapts when requirements or risks evolve', 'It produces heavier documentation at each step', 'It tests only after all development is complete', 'It is best for fully fixed, well-defined requirements'], 'Spiral is iterative, flexible, with moderate documentation. V-model is rigid and heavy on documentation.'),
  Q('lab1-7', 'lab1', 'What is the weighting of the course assessment?', ['Project 40%, Midterm 25%, Final 35%', 'Project 25%, Midterm 40%, Final 35%', 'Project 35%, Midterm 25%, Final 40%', 'Project 30%, Midterm 30%, Final 40%'], 'Lab 1 lists Project 40% (three milestones), Midterm 25%, Final 35%.'),
  Q('lab7-1', 'lab7', 'A field accepts whole numbers from 1 to 100. Which set is the boundary value analysis set?', ['0, 1, 2, 99, 100, 101', '1, 50, 100', '-1, 0, 101, 102', '0, 50, 101'], 'BVA tests at and just either side of each boundary: min-1, min, min+1, max-1, max, max+1.'),
  Q('lab7-2', 'lab7', 'Purchases below 1000 EGP get 0%, 1000 to 5000 EGP get 20%, above 5000 EGP get 40%. Which values give exactly one representative per equivalence partition?', ['500, 3000, 8000', '999, 1000, 1001', '1000, 2000, 5000', '100, 500, 900'], 'There are three partitions. Equivalence partitioning picks one value from each.'),
  Q('lab7-3', 'lab7', 'The company name is misspelled on the homepage one day before a major launch. How should the bug be rated?', ['Low severity, high priority', 'High severity, low priority', 'High severity, high priority', 'Low severity, low priority'], 'Nothing stops working (low severity), but the business needs it fixed now (high priority).'),
  Q('lab7-4', 'lab7', 'An admin report that almost nobody opens crashes the server under unusual conditions. Which rating fits the lab definitions?', ['High severity, lower priority', 'Low severity, high priority', 'Low severity, low priority', 'No rating, because rare bugs are not defects'], 'A crash is serious technically. Rare use lowers the urgency.'),
  Q('lab7-5', 'lab7', 'Which of these is a test scenario and not a test case?', ['Verify login functionality', 'Verify login with an incorrect password shows an error', 'Enter user / Pass@123, click Login, expect the dashboard', 'Leave the email field empty, click Login, expect a required-field message'], 'A scenario is the high-level "what". The others check one specific condition.'),
  Q('lab7-6', 'lab7', 'A team runs the same regression suite for months, finds no new bugs, and calls the product bug free. Which principles does this ignore?', ['Pesticide paradox, and testing shows presence of defects not their absence', 'Testing depends on context, and verification equals validation', 'Early testing, and static testing needs running code', 'Exhaustive testing is possible, and defects spread evenly'], 'Repeated tests lose their power, and passing tests never prove there are no defects.'),
  Q('lab7-7', 'lab7', 'Find the main flaw in this test case. Title: "Check Dates fields". Priority: 1. Steps: (empty). Expected result: (empty).', ['Vague title with no steps and no expected result, so nobody can execute or judge it', 'Priority must always be 2 for date fields', 'It should be automated, so steps are not needed', 'Expected results belong only in bug reports'], 'The lab marks exactly these as bad: vague title, incomplete steps, missing expected results.'),
  Q('lab7-8', 'lab7', 'A discount depends on two true/false conditions (amount above 1000, salary below 4000). How many rules does the full decision table have, and what happens when both are true?', ['4 rules, 40% discount', '2 rules, 20% discount', '4 rules, 20% discount', '3 rules, 40% discount'], 'Two conditions give 2 x 2 = 4 rules. Both true: 20% plus an additional 20%.'),
];

export const glossary = [
  ['Software construction', 'Creating software, including design, development, testing, and deployment.', 'l1'],
  ['Software testing', 'Evaluating the quality, functionality, and performance of software against requirements and user expectations.', 'l1'],
  ['Unit testing', 'Tests individual components or modules.', 'l1'],
  ['Integration testing', 'Tests how components or modules work together.', 'l1'],
  ['System testing', 'Tests the entire system against the specified requirements.', 'l1'],
  ['Acceptance testing', 'Tests that the software meets the customer\'s or end user\'s acceptance criteria.', 'l1'],
  ['Regression testing', 'Re-testing after changes to make sure no new defects were introduced.', 'l1'],
  ['Waterfall', 'Linear, sequential approach to construction.', 'l1'],
  ['Agile', 'Iterative and incremental delivery with frequent feedback.', 'l1'],
  ['V-model', 'Verification and validation model: each development phase has a matching test phase.', 'l1'],
  ['Spiral model', 'Risk-driven iterative model: Planning, Risk Analysis, Engineering, Evaluation.', 'l1'],
  ['Extreme Programming (XP)', 'Agile method stressing customer satisfaction, teamwork, frequent deliveries, TDD and pair programming.', 'l1'],
  ['Black / gray / white box', 'Testing with no, some, or full knowledge of the internal code.', 'l1'],
  ['Exploratory testing', 'Unscripted, unstructured testing to discover new defects.', 'l1'],
  ['Verification', '"Are we building the product right?" (correctness).', 'lab1'],
  ['Validation', '"Are we building the right product?" (usefulness).', 'lab1'],
  ['Functional vs non-functional', 'What the system does vs how it behaves (performance, security, usability).', 'lab1'],
  ['Smoke testing', 'Quick tests of the basic functionality of the system.', 'lab1'],
  ['Test scenario', 'High-level description of a functionality to be tested (what to test).', 'lab7'],
  ['Test case', 'Preconditions, inputs, steps and expected results that verify a specific behavior (how to test).', 'lab7'],
  ['Equivalence Partitioning', 'Divide inputs into groups expected to behave the same and test a representative of each.', 'lab7'],
  ['Boundary Value Analysis', 'Test values at and around the boundaries of input ranges.', 'lab7'],
  ['Decision table testing', 'Test combinations of conditions and their expected actions.', 'lab7'],
  ['Severity', 'How seriously a defect affects the system (technical impact).', 'lab7'],
  ['Priority', 'How urgently a defect should be fixed (business need).', 'lab7'],
  ['Pesticide paradox', 'Repeating the same tests makes them less effective, so vary the cases.', 'lab7'],
];

export const cheat = [
  ['l1', 'Construction and testing', [
    'Construction activities: requirements, design, implementation, testing, deployment, maintenance',
    'Testing = evaluate quality, functionality, performance vs requirements',
    'Levels: unit (one module), integration (modules together), system (whole), acceptance (customer criteria), regression (after changes)',
    'Types: black (no code), gray (some), white (full code), functional, non-functional, exploratory (unscripted)',
    'Bad requirement, bad design, difficult code, difficult tests',
  ]],
  ['l1', 'Five methodologies', [
    'Waterfall: linear, sequential',
    'Agile: iterative, incremental, frequent feedback',
    'V-model: each development phase has a matching test phase',
    'Spiral: risk-driven, iterative with prototypes',
    'XP: iterative, customer satisfaction, teamwork, frequent deliveries',
  ]],
  ['l1', 'Tools, practices, ethics', [
    'IDE: Eclipse, VS, IntelliJ. VCS: Git, SVN. Build: Maven, Gradle, Ant. CI/CD: Jenkins, Travis, CircleCI',
    'Testing: JUnit/TestNG/NUnit, Selenium/Appium, JMeter, Burp/ZAP, JIRA/Bugzilla',
    'Practices: version control, clean modular code, TDD, CI/CD, test early and often, automate',
    'Ethics: honesty, respect for users, responsibility, transparency, collaboration, learning, compliance',
  ]],
  ['lab1', 'Pick the methodology', [
    'Fixed requirements, no change: Waterfall',
    'Constant user feedback: Agile',
    'Safety-critical (medical device): V-model',
    'Huge, complex, technical risk: Spiral',
    'Small team, TDD, pair programming: XP',
    'Spiral phases: Planning, Risk Analysis, Engineering, Evaluation',
  ]],
  ['lab1', 'Compare and contrast', [
    'V-model: sequential, rigid, heavy docs. Spiral: iterative, flexible, moderate docs',
    'Agile: broad philosophy, 2 to 4 week iterations, defined roles. XP: specific method, 1 to 2 weeks, TDD, pair programming, CI, refactoring',
    'Verification = built right (correctness). Validation = right product (usefulness)',
    'Functional = what it does. Non-functional = how it behaves',
    'E-commerce: unit login(), integration login+DB+API, system whole site, UAT client checks checkout, regression after Wishlist',
    'Assessment: Project 40%, Midterm 25%, Final 35%',
  ]],
  ['lab7', 'Manual testing', [
    'ISTQB: presence not absence, no exhaustive testing, test early, defects cluster, pesticide paradox, context, no defects is not useful',
    'Scenario = what (many cases per scenario). Case = how: ID, title, preconditions, data, steps, expected, actual, status, postconditions',
    'EP: one value per class. BVA: min-1, min, min+1, max-1, max, max+1. Decision table: one test per rule',
    'Status: Pass, Fail, Blocked, Not Run. Bug title: what, where, when',
    'Severity = technical impact. Priority = business urgency. Logo typo: low severity, high priority',
    'STLC: requirement analysis, planning, design, environment setup, execution, closure',
  ]],
];
