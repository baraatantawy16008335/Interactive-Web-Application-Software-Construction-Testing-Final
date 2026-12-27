import { K, T, W, terms, compare, steps, code, table } from './helpers.js';

// ---------------------------------------------------------------- code samples (RAW)
const SERVER_JS = `
// Import dependencies
const express = require("express");
const bodyParser = require("body-parser");

// Initialize app
const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());

// Mock data for demonstration
let users = [
  { id: 1, name: "Menna", email: "menna@example.com" },
  { id: 2, name: "Nadeen", email: "nadeen@example.com" },
  { id: 3, name: "Sara", email: "sara@example.com" }
];

app.get("/users", (req, res) => {
  res.status(200).json(users);
});

// (not visible on the slide) start the server
app.listen(PORT);`;

const LOAD_JS = `
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 10,
    duration: '30s',
    thresholds: {
        http_req_duration: ['avg<300', 'p(95)<500'],
        http_req_failed: ['rate<0.01'],
        checks: ['rate==1'],
    },
};

export default function () {
    const res = http.get('http://localhost:3000/users');

    check(res, {
        'status is 200': (r) => r.status === 200,
    });

    sleep(1);
}`;

const PKG_JSON = `
"scripts": {
    "start": "nodemon server.js",
    "load": "k6 run tests/users.load.js"
}`;

const SPIKE_JS = `
export const options = {
    stages: [
        { duration: "2s", target: 10 },    // normal traffic
        { duration: "2s", target: 500 },   // sudden massive spike
        { duration: "2s", target: 10 },    // return to normal
    ],

    thresholds: {
        http_req_duration: ['avg<300', 'p(95)<500'],
        http_req_failed: ['rate<0.01'],
        checks: ['rate==1'],
    },
};`;

const RATE_JS = `
import http from 'k6/http';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');          // custom metric

export const options = {
    thresholds: { errors: ['rate<0.05'] },     // fewer than 5% non-zero values
};

export default function () {
    const res = http.get('http://localhost:3000/users');
    errorRate.add(res.status !== 200);         // true counts as non-zero
}`;

// ---------------------------------------------------------------- LECTURE
export const lecture = {
  id: 'l9', kind: 'lecture', num: 'L9', icon: 'rocket-launch',
  title: 'Code Deployment', navTitle: 'Code Deployment', mapLabel: 'Code deployment',
  short: 'How tested code is built, packaged, released into production and then watched.',
  goals: [
    'Define code deployment, building and packaging.',
    'List the build process steps and the common aspects of packaging.',
    'Name the components of a deployment plan and apply them to a real release.',
    'Choose the right monitoring aspect for a production problem.',
  ],
  sections: [
    {
      id: 'what-is-deployment', title: 'What code deployment is',
      body: `<div class="prose">
<p><strong>Code deployment</strong> is the process of <strong>releasing and installing</strong> software applications or updates into a <strong>production environment</strong>.</p>
<p>It means taking code that has been <strong>developed, tested, and deemed ready</strong> for deployment, and making it <strong>available for use by end-users or customers</strong>.</p></div>
${steps([
  ['Build', 'Source code becomes an executable or deployable form.'],
  ['Package', 'Files, dependencies and configurations are bundled into a distributable format.'],
  ['Deploy (following a plan)', 'The software is released into production.'],
  ['Monitor and support', 'Stability, performance and availability are watched, and issues are addressed.'],
])}
${K('The lecture is one chain: <strong>Build → Packaging → Deployment Plan → Monitoring</strong>. Most scenario questions ask you which link a problem or activity belongs to.')}
${W('u9Pipeline')}`,
    },
    {
      id: 'build', title: 'Build',
      body: `<div class="prose"><p><strong>Building</strong> is the process of converting <strong>source code files into an executable or deployable form</strong>.</p></div>
${table(['Build step', 'What happens'], [
  ['<strong>Compilation</strong>', 'Source files (Java, C++, Python, ...) are converted into machine-readable code. Checks the syntax and compiles into object code or intermediate representations, depending on the language.'],
  ['<strong>Dependency resolution</strong>', 'Retrieves the required external libraries, frameworks or modules and ensures they are available to the application.'],
  ['<strong>Packaging</strong>', 'Creates a package or artifact with all the files needed to run: executables, configuration files, resource files, libraries.'],
  ['<strong>Testing</strong>', '<em>In some cases</em>, runs automated tests (unit, integration, others defined in the project) to verify correctness and functionality.'],
  ['<strong>Versioning</strong>', '<em>May</em> assign a version number or label to the artifact, to track and manage releases and deploy a specific version if needed.'],
])}
<div class="prose"><h4>How is software built?</h4>
<p><strong>Manually</strong>, by running build commands or scripts, or <strong>automated</strong> with build automation tools such as <strong>Apache Maven, Gradle, or Jenkins</strong>. Automation is often preferred because it:</p>
<ul><li>reduces <strong>human error</strong></li><li>improves <strong>efficiency</strong></li><li>enables <strong>continuous integration and deployment</strong> practices</li></ul>
<h4>What is a successful build?</h4>
<p>One that ensures the source code is transformed into a <strong>working executable or deployable artifact</strong>, ready to be deployed to a <strong>testing or production</strong> environment.</p></div>
${T('Packaging appears twice: it is a <em>step of the build process</em> and also has its own section. Testing is only "in some cases" part of the build.')}`,
    },
    {
      id: 'packaging', title: 'Packaging',
      body: `<div class="prose"><p><strong>Packaging</strong> is the process of <strong>preparing and bundling software components and resources into a distributable format</strong>: gathering all necessary files, dependencies and configurations and organizing them in a structured manner for deployment or distribution.</p></div>
${terms([
  ['folders', 'File organization', 'Files and directories in a standardized, logical structure: source files, assets, configuration files, other resources.'],
  ['link', 'Dependency management', 'Necessary dependencies are bundled with the application or referenced correctly for deployment.'],
  ['gear', 'Compilation or transpilation', 'If code needs it (e.g. TypeScript), run the build commands or scripts to produce the compiled output.'],
  ['package', 'Build artifacts', 'Ready for distribution or deployment: executables, libraries, installation packages, container images, ...'],
  ['tag', 'Versioning and metadata', 'Version numbers or labels, plus release notes, licensing information or documentation.'],
  ['monitor', 'Distribution formats', 'Platform-specific: installers for Windows, macOS or Linux, container images for cloud, or language/framework package managers.'],
])}
${W('u9BuildPack')}`,
    },
    {
      id: 'deployment-plan', title: 'The deployment plan',
      body: `<div class="prose"><p>A <strong>deployment plan</strong> is a <strong>comprehensive strategy or set of activities</strong> that outline how a software system will be <strong>effectively and efficiently deployed into a production environment</strong>.</p></div>
${table(['Component', 'What it covers'], [
  ['<strong>Release management</strong>', 'Managing versions or releases: version control, a repository of the code, creating release packages.'],
  ['<strong>Environment setup</strong>', 'Preparing the infrastructure before deploying: servers, databases, network settings.'],
  ['<strong>Deployment strategy</strong>', 'The overall approach: <strong>phased rollout</strong>, <strong>pilot deployment</strong>, or <strong>complete cut-over</strong>. Also <strong>rollbacks / fallback options</strong>.'],
  ['<strong>Configuration management</strong>', 'How production configurations are managed (configuration files or databases).'],
  ['<strong>Testing and validation</strong>', 'Testing in the production environment: functional tests, performance tests, quality standards.'],
  ['<strong>User training and documentation</strong>', 'So users are familiar with the new system and can use its features.'],
  ['<strong>Communication and stakeholder management</strong>', 'Informing stakeholders of changes, potential downtime and actions they need to take.'],
  ['<strong>Monitoring and support</strong>', 'How performance monitoring, error tracking and logging are set up, and how support issues are addressed.'],
])}
<div class="prose"><h4>Three strategies (the small examples are extra)</h4></div>
${table(['Strategy', 'Meaning', 'Extra example'], [
  ['Phased rollout', 'Release in stages.', '10% of users today, everyone next week.'],
  ['Pilot deployment', 'Try it with a limited group first.', 'One branch of a bank uses the new system before the others.'],
  ['Complete cut-over', 'Switch everyone at once.', 'The old portal is switched off Friday night, the new one on Saturday.'],
])}
${K('A plan without a <strong>rollback / fallback</strong> option is the classic flaw in scenario questions: if the new release breaks, you need a defined way back.')}
${W('u9Plan')}`,
    },
    {
      id: 'monitoring', title: 'Monitoring',
      body: `<div class="prose"><p>Once software is in production, <strong>monitoring</strong> helps ensure its <strong>stability, performance, and availability</strong>, while <strong>support</strong> addresses any issues or problems that arise.</p></div>
${table(['Monitoring aspect', 'What you watch', 'Why'], [
  ['<strong>Performance</strong>', 'Response times, resource utilization, throughput.', 'Find bottlenecks, optimize, meet performance criteria.'],
  ['<strong>Error tracking and logging</strong>', 'Errors, exceptions and other relevant information are captured and logged.', 'Analyze and troubleshoot issues, find patterns, improve reliability.'],
  ['<strong>Security</strong>', 'Logs, network traffic, unauthorized access attempts.', 'Identify vulnerabilities, protect the software and its data.'],
  ['<strong>Scalability</strong>', 'Resource utilization, system capacity, performance metrics as usage grows.', 'Handle increased load and scale as needed.'],
])}
${T('Performance vs scalability: performance asks "how fast and efficient is it <em>now</em>?", scalability asks "can it keep up as <em>usage grows</em>?".')}
${W('u9Monitor')}`,
    },
    {
      id: 'conclusion', title: 'Conclusion in four lines',
      body: `${table(['Topic', 'One line'], [
  ['<strong>Source code building</strong>', 'Transforms code into an executable form through compilation or interpretation.'],
  ['<strong>Packaging</strong>', 'Organizes the software and its dependencies into a distributable format for easy installation on target systems.'],
  ['<strong>Deployment plan</strong>', 'Outlines the activities and strategy for effectively deploying into production.'],
  ['<strong>Monitoring</strong>', 'Tracks and analyzes performance, availability and security to ensure reliability and identify issues.'],
])}
<div class="prose"><p>Performance testing before release is covered in <a href="#/m/lab10">Lab 10</a>.</p></div>`,
    },
  ],
};

// ---------------------------------------------------------------- LAB 10
export const labs = [
  {
    id: 'lab10', kind: 'lab', num: 'Lab 10', icon: 'gauge',
    title: 'Performance Testing with k6', navTitle: 'Performance with k6', mapLabel: 'k6 testing',
    short: 'Measure how well the system behaves under load, not only whether it works.',
    goals: [
      'Tell load, stress, spike and soak testing apart.',
      'Read and fix a k6 script: imports, options, default function.',
      'Read k6 metrics, percentiles and thresholds.',
      'Write stages for a variable workload.',
    ],
    sections: [
      {
        id: 'performance-testing', title: 'What and when',
        body: `<div class="prose"><p><strong>Performance testing</strong> is a <strong>non-functional</strong> testing technique that evaluates how a system behaves under a specific workload, measuring its <strong>speed, stability, scalability, and resource usage</strong>.</p></div>
${compare(
  ['check-circle', 'Functional testing', ['Does the feature work?']],
  ['gauge', 'Performance testing', ['How well does it work under load?']],
)}
${K('Example non-functional requirement: <em>95% of requests must complete within 500 ms at 10 concurrent users.</em> A feature that works but is slow is still a failure.')}
<div class="prose"><h4>When to use it</h4><ul>
<li>Before releasing a new application or feature.</li>
<li>Before events with high expected traffic (Black Friday, enrollment, ticket sales).</li>
<li>When scaling the system to support more users.</li>
<li>When investigating slow responses or system crashes.</li>
<li>When comparing different architectures or implementations.</li>
</ul></div>`,
      },
      {
        id: 'test-types', title: 'Load, stress, spike, soak',
        body: `${table(['', 'Load', 'Stress', 'Spike', 'Soak (endurance)'], [
  ['<strong>Purpose</strong>', 'Expected traffic', 'Excessive traffic', 'Sudden traffic', 'Long-term stability'],
  ['<strong>Load pattern</strong>', 'Normal load', 'Increasing load', 'Sudden increase', 'Sustained load'],
  ['<strong>Main focus</strong>', 'Response time and throughput', 'Capacity limits', 'Recovery', 'Resource leaks'],
  ['<strong>Example</strong>', '500 users', 'Increase from 500 to 2,000 users', 'Suddenly reach 2,000 users', '500 users for 24 hours'],
])}
<div class="prose">
<p><strong>Load testing</strong> has three phases: <strong>ramp-up</strong> (users gradually join), <strong>steady load</strong> (active users stay constant), <strong>ramp-down</strong> (users gradually leave).</p>
<p><strong>Stress testing</strong> pushes beyond capacity to discover the <strong>breaking point</strong> (when it starts failing), <strong>performance degradation</strong> (how it gets worse) and <strong>recovery</strong> (whether it returns to normal).</p>
<p><strong>Soak testing</strong> finds memory leaks, database connection accumulation, cache issues and services slowly degrading.</p></div>
${T('A busy peak is not automatically stress testing. If the peak is <em>expected</em>, it can still be a load test. Stress means <em>beyond</em> what the system was designed for. Spike = sudden shock; stress = pressure raised gradually until something breaks.')}
${W('u9LoadShapes')}`,
      },
      {
        id: 'k6-script', title: 'k6 setup and the test script',
        body: `<div class="prose"><p><strong>Grafana k6</strong> is an open-source performance testing tool. It simulates multiple <strong>virtual users</strong>, uses <strong>JavaScript</strong> test scripts, supports the different performance test types, collects metrics automatically, supports automated pass/fail criteria, and integrates with CI/CD pipelines and Grafana dashboards.</p></div>
${code('winget install k6 --source winget   # Windows\nbrew install k6                     # macOS\nk6 version                          # check the installation', 'Terminal')}
${code(SERVER_JS, 'JavaScript · lab · server.js (the system under test)')}
${code(LOAD_JS, 'JavaScript · lab · users.load.js')}
<div class="prose"><h4>Three main sections</h4></div>
${steps([
  ['Imports', '<code>http</code> sends HTTP requests, <code>check()</code> validates response conditions (like assertions), <code>sleep()</code> simulates waiting time between user actions.'],
  ['Options (test configuration)', '<code>vus</code>: concurrent virtual users. <code>duration</code>: how long the test runs. <code>thresholds</code>: acceptable performance criteria. <code>export</code> lets k6 read it.'],
  ['Default function (VU behaviour)', 'What each virtual user does repeatedly: send request, validate response, wait. One complete execution is an <strong>iteration</strong>.'],
])}
${table(['Concept', 'Definition'], [
  ['Virtual user (VU)', 'A simulated user executing the test script.'],
  ['Iteration', 'One complete execution of the test function.'],
  ['Duration', 'The time allocated for running the test.'],
  ['Response time', 'The time required to receive a response.'],
  ['Throughput', 'The number of requests processed per unit of time.'],
  ['Error rate', 'The percentage of failed requests.'],
  ['Check', 'A condition used to verify an expected result.'],
  ['Threshold', 'An acceptance criterion for a test metric.'],
])}
${T('A virtual user is not a request, and an iteration may contain several requests.')}`,
      },
      {
        id: 'running-metrics', title: 'Running a test and reading the output',
        body: `<div class="prose"><p>Terminal 1: <code>npm start</code> (run the server). Terminal 2: <code>npm run load</code> (run the test). The <code>load</code> script must be defined in <code>package.json</code>. The main command is <code>k6 run filename.js</code>.</p></div>
${code(PKG_JSON, 'package.json')}
${code(`checks      ✓ 'rate==1'    rate=100.00%
http_req_duration
            ✓ 'avg<300'    avg=1.18ms
            ✓ 'p(95)<500'  p(95)=7.18ms
http_req_failed
            ✓ 'rate<0.01'  rate=0.00%

http_reqs ........ 300   ~9.98/s
iterations ....... 300
vus .............. 10    min=10  max=10`, 'Output of the lab run (shortened)')}
<div class="prose"><p>10 VUs for 30 s with <code>sleep(1)</code> gives about <strong>10 × 30 = 300 iterations</strong>, one request each.</p></div>
${table(['Metric', 'Meaning'], [
  ['<code>http_reqs</code>', 'Total number of HTTP requests.'],
  ['<code>http_req_duration</code>', 'Time spent sending a request, waiting for and receiving its response.'],
  ['<code>http_req_failed</code>', 'Rate of failed HTTP requests.'],
  ['<code>vus</code>', 'Current number of active virtual users.'],
  ['<code>iterations</code>', 'Number of completed test iterations.'],
  ['<code>iteration_duration</code>', 'Time required to complete an iteration.'],
  ['<code>checks</code>', 'Proportion of successful checks.'],
])}
<div class="prose"><p>Response time statistics: <code>avg</code>, <code>min</code> (fastest), <code>max</code> (slowest), <code>med</code> (50th percentile), <code>p(90)</code> and <code>p(95)</code> (90% / 95% of requests completed within this time or less).</p></div>`,
      },
      {
        id: 'percentiles-thresholds', title: 'Percentiles and thresholds',
        body: `<div class="prose"><p>A <strong>percentile</strong> is the value at or below which a certain percentage of measurements fall. Lab example: 90 requests take 100 ms and 10 take 1,000 ms. The average is only <strong>190 ms</strong>, but the 95th percentile is <strong>1,000 ms</strong>. Percentiles reveal problems averages may hide.</p>
<p><strong>Thresholds</strong> are predefined acceptance criteria that decide whether the whole test passes or fails. <strong>Metrics measure</strong> performance; <strong>thresholds judge</strong> whether it is acceptable. If any threshold is violated, k6 marks the test failed and returns a <strong>non-zero exit code</strong> (which is what lets a CI/CD pipeline stop). The values come from the application's performance requirements.</p></div>
${W('u9Percentiles')}
${table(['Metric', 'Required', 'Actual', 'Result'], [
  ['Average duration', 'Below 300 ms', '1.18 ms', 'Pass'],
  ['p95', 'Below 500 ms', '7.18 ms', 'Pass'],
  ['Failure rate', 'Below 1%', '0%', 'Pass'],
  ['Successful checks', '100%', '100%', 'Pass'],
])}
${T('Passing with 10 users for 30 seconds does <em>not</em> mean it will perform the same with 1,000 users. Results only hold for the workload you tested.')}`,
      },
      {
        id: 'stages-dashboard', title: 'Stages, dashboard, custom metrics',
        body: `<div class="prose"><p><strong>Variable workloads</strong> simulate more realistic traffic patterns. You create <strong>stages</strong> in the options instead of a fixed <code>vus</code> and <code>duration</code>. Each stage ramps the number of VUs towards <code>target</code> over <code>duration</code>.</p></div>
${code(SPIKE_JS, 'JavaScript · lab · users.spike.js (imports and default function as in users.load.js)')}
${W('u9Stages')}
<div class="prose"><h4>Web dashboard</h4>
<p>The built-in k6 Web Dashboard draws the performance metrics while the test runs, by default at <code>http://127.0.0.1:5665</code>.</p></div>
${code('K6_WEB_DASHBOARD=true k6 run filename.js      # macOS / Linux\n$env:K6_WEB_DASHBOARD="true"; k6 run tests/users.stress.js   # Windows PowerShell', 'Terminal')}
<div class="prose"><h4>Custom metrics (hidden slides in the deck)</h4><p>The <code>k6/metrics</code> module lets you create your own.</p></div>
${table(['Type', 'What it keeps'], [
  ['<code>Counter</code>', 'A cumulative sum of added values.'],
  ['<code>Gauge</code>', 'The latest value added (the docs table also lists min and max).'],
  ['<code>Rate</code>', 'The percentage of added values that are non-zero.'],
  ['<code>Trend</code>', 'Statistics over added values: min, max, average, percentiles.'],
])}
${code(RATE_JS, 'JavaScript · custom Rate metric (extra example)')}
<div class="prose"><p>Lab repository with scripts for the different test types: <code>github.com/mennasingergy/lab10</code>.</p></div>`,
      },
    ],
  },
];

// ---------------------------------------------------------------- QUESTIONS
const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
export const questions = [
  Q('l9-1', 'l9', 'What is code deployment?', ['Releasing and installing software or updates into a production environment', 'Converting source files into machine-readable code', 'Bundling files and dependencies into a distributable format', 'Tracking errors and response times after release'], 'The others describe compilation, packaging and monitoring.'),
  Q('l9-2', 'l9', 'Which definition matches "building"?', ['Converting source code files into an executable or deployable form', 'Releasing updates to end-users', 'Informing stakeholders about downtime', 'Setting up servers, databases and network settings'], 'This is the lecture definition of building.'),
  Q('l9-3', 'l9', 'A build stops because a required third-party library cannot be retrieved. Which build step failed?', ['Dependency resolution', 'Compilation', 'Versioning', 'Testing'], 'Dependency resolution retrieves external libraries and makes sure they are available.'),
  Q('l9-4', 'l9', 'Which build step checks the syntax of the source code?', ['Compilation', 'Packaging', 'Versioning', 'Dependency resolution'], 'Compilation checks syntax and produces object code or an intermediate representation.'),
  Q('l9-5', 'l9', 'Production has a bug and the team must redeploy exactly the release from last week. Which practice makes this easy?', ['Versioning the build artifacts', 'Transpiling TypeScript', 'Performance monitoring', 'User training'], 'Version labels let you identify and deploy a specific release.'),
  Q('l9-6', 'l9', 'Which best explains why automated builds are preferred over manual ones?', ['They reduce human error, improve efficiency and enable CI/CD', 'They remove the need for any testing', 'They make source code unnecessary', 'They guarantee the software has no bugs'], 'Those three reasons are the ones given in the lecture.'),
  Q('l9-7', 'l9', 'Which of these are the lecture examples of build automation tools?', ['Apache Maven, Gradle, Jenkins', 'Jest, Supertest, Playwright', 'k6, Grafana, Nodemon', 'Git, Docker, Express'], 'Maven, Gradle and Jenkins.'),
  Q('l9-8', 'l9', 'A successful build ensures that:', ['Source code becomes a working executable or deployable artifact ready for testing or production', 'All users have been trained', 'The system has been monitored for a week', 'A rollback was performed'], 'This is the lecture definition of a successful build.'),
  Q('l9-9', 'l9', 'A team creates an installer for Windows and a container image for the cloud. Which packaging aspect is this?', ['Distribution formats', 'File organization', 'Dependency management', 'Configuration management'], 'Distribution formats are platform-specific forms of the package.'),
  Q('l9-10', 'l9', 'Adding release notes and licensing information to a package belongs to:', ['Versioning and metadata', 'Compilation or transpilation', 'Scalability monitoring', 'Environment setup'], 'Release notes, licensing and documentation are metadata.'),
  Q('l9-11', 'l9', 'A new system goes to one department first; if it works well, the rest of the company gets it. Which strategy is this?', ['Pilot deployment', 'Complete cut-over', 'Rollback', 'Transpilation'], 'A pilot tries the release with a limited group first.'),
  Q('l9-12', 'l9', 'Main drawback of a complete cut-over compared with a phased rollout:', ['A faulty release reaches every user at once', 'It cannot be versioned', 'It needs no environment setup', 'It takes longer to reach all users'], '(Reasoning beyond the slide wording.) Everyone switches together, so the impact of a fault is total.'),
  Q('l9-13', 'l9', 'After deploying, the app cannot connect to the database because it still uses the developer machine connection string. Which plan component was neglected?', ['Configuration management', 'User training and documentation', 'Communication and stakeholder management', 'Release management'], 'Production configurations must be planned and managed.'),
  Q('l9-14', 'l9', 'Users are angry because the site was down for two hours with no warning. Which component was missing?', ['Communication and stakeholder management', 'Compilation', 'Dependency management', 'Environment setup'], 'Stakeholders should be told about changes and potential downtime.'),
  Q('l9-15', 'l9', 'A release breaks checkout and the team has no way to return to the previous version. What did the deployment plan fail to address?', ['Rollbacks or fallback options', 'Release notes', 'Transpilation', 'Throughput'], 'The deployment strategy should address rollbacks and fallbacks.'),
  Q('l9-16', 'l9', 'Where does "Testing and validation" in the deployment plan take place, according to the lecture?', ['In the production environment', 'Only on the developer machine', 'Only during compilation', 'Before any code is written'], 'The plan provides for testing and validating the software in production.'),
  Q('l9-17', 'l9', 'Many failed logins from one unknown IP appear in the logs. Which monitoring aspect is this?', ['Security monitoring', 'Scalability monitoring', 'Performance monitoring', 'Release management'], 'Unauthorized access attempts are a security matter.'),
  Q('l9-18', 'l9', 'Registered users grow every month and the team tracks capacity to decide when to add servers. Which aspect is this?', ['Scalability monitoring', 'Error tracking and logging', 'Security monitoring', 'Versioning'], 'Scalability monitoring checks the software can handle growth.'),
  Q('l9-19', 'l9', 'Which set of measures belongs to performance monitoring?', ['Response times, resource utilization, throughput', 'Version numbers, licenses, release notes', 'Syntax errors, object code, libraries', 'Training sessions, manuals, emails'], 'These three are listed for performance monitoring.'),
  Q('l9-20', 'l9', 'Which best explains why error logging matters after deployment?', ['It lets developers analyze issues, spot patterns and improve reliability', 'It replaces all automated tests', 'It compiles the code faster', 'It bundles dependencies into the artifact'], 'Captured errors and exceptions support troubleshooting.'),
  Q('l9-21', 'l9', 'Which order is correct?', ['Build, package, deploy, monitor', 'Deploy, build, monitor, package', 'Monitor, package, build, deploy', 'Package, monitor, deploy, build'], 'The flow of the lecture (packaging can also be done as part of the build).'),

  Q('lab10-2', 'lab10', 'Exam results are published at 12:00 and thousands of students open the portal within seconds. Which test simulates this?', ['Spike test', 'Soak test', 'Load test', 'Unit test'], 'A sudden, extreme increase in load.'),
  Q('lab10-3', 'lab10', 'A hospital system is fine at first but slows and runs out of memory after many hours. Which test would reveal it?', ['Soak test', 'Spike test', 'Stress test', 'Smoke check of one request'], 'Sustained load over a long period exposes leaks.'),
  Q('lab10-4', 'lab10', 'With vus: 10, duration: \'30s\' and sleep(1), with responses taking about 1 ms, roughly how many iterations run?', ['300', '30', '10', '3000'], 'Each VU does about one iteration per second: 10 × 30.'),
  Q('lab10-5', 'lab10', 'A script has http_req_failed: [\'rate<1\'] but the requirement says "below 1% failures". What is wrong?', ['rate is a fraction, so it should be rate<0.01', 'It should be rate>0.01', 'http_req_failed cannot have thresholds', 'It should be p(95)<1'], 'rate<1 would accept up to 99.9...% failures. 1% is 0.01.'),
  Q('lab10-6', 'lab10', 'Find the bug: check(res, { \'status is 200\': (r) => r.status = 200 });', ['It assigns instead of comparing; use r.status === 200', 'check() cannot take an object', 'The arrow function needs the name res', 'status must be the string "200"'], 'A single = returns 200 (truthy), so the check never verifies the status.'),
  Q('lab10-7', 'lab10', '90 requests take 100 ms and 10 take 1,000 ms. Why is p(95) more informative than the average here?', ['The average (190 ms) hides that 10% of requests are very slow', 'p(95) is always smaller than the average', 'The average ignores the fast requests', 'p(95) counts only failed requests'], 'p(95) is 1,000 ms, which exposes the slow tail.'),
  Q('lab10-8', 'lab10', 'What happens when one threshold is violated?', ['k6 marks the whole test failed and returns a non-zero exit code', 'Only that metric is skipped', 'k6 stops the server', 'The test is repeated automatically'], 'Thresholds are pass/fail criteria for the overall test.'),
  Q('lab10-9', 'lab10', 'Which option describes this: stages: [{duration:"2s",target:10},{duration:"2s",target:500},{duration:"2s",target:10}]?', ['A spike test', 'A soak test', 'A constant load of 10 VUs', 'A test that runs 500 iterations'], 'target is a number of VUs; it jumps sharply to 500 and returns.'),
  Q('lab10-1', 'lab10', 'Which custom metric type tracks the percentage of added values that are non-zero?', ['Rate', 'Counter', 'Gauge', 'Trend'], 'Counter sums, Gauge holds the latest, Trend computes statistics.'),
];

// ---------------------------------------------------------------- GLOSSARY + CHEAT
export const glossary = [
  ['Code deployment', 'Releasing and installing software or updates into a production environment.', 'l9'],
  ['Production environment', 'Where end-users or customers actually use the software.', 'l9'],
  ['Building', 'Converting source code files into an executable or deployable form.', 'l9'],
  ['Dependency resolution', 'Retrieving the required libraries, frameworks or modules for the build.', 'l9'],
  ['Build artifact', 'The output ready for distribution or deployment: executable, library, installer, container image.', 'l9'],
  ['Packaging', 'Preparing and bundling components and resources into a distributable format.', 'l9'],
  ['Deployment plan', 'Strategy and activities for deploying effectively and efficiently into production.', 'l9'],
  ['Phased rollout', 'Releasing to production in stages instead of all at once.', 'l9'],
  ['Pilot deployment', 'Deploying to a limited group first.', 'l9'],
  ['Cut-over', 'Switching completely from the old system to the new one.', 'l9'],
  ['Rollback', 'Fallback option that returns to the earlier state if a deployment has issues.', 'l9'],
  ['Scalability monitoring', 'Tracking capacity and resource use as usage grows.', 'l9'],
  ['Performance testing', 'Non-functional testing of behaviour under a workload: speed, stability, scalability, resources.', 'lab10'],
  ['Virtual user (VU)', 'A simulated user executing the test script.', 'lab10'],
  ['Iteration', 'One complete execution of the default function.', 'lab10'],
  ['Throughput', 'Requests processed per unit of time.', 'lab10'],
  ['Percentile', 'Value at or below which a given percentage of measurements fall.', 'lab10'],
  ['Threshold', 'Acceptance criterion on a metric that makes the test pass or fail.', 'lab10'],
  ['Soak test', 'Sustained load over a long period, to find leaks and slow degradation.', 'lab10'],
  ['Spike test', 'Sudden, extreme increase in load.', 'lab10'],
];
export const cheat = [
  ['l9', 'Build and package', [
    'Deployment: release + install into production; code is developed, tested, ready',
    'Build = source → executable/deployable. Steps: compile, resolve dependencies, package, test (some cases), version',
    'Tools: Maven, Gradle, Jenkins. Automation: fewer errors, efficiency, CI/CD',
    'Packaging aspects: file organization, dependency management, compile/transpile, artifacts, versioning + metadata, distribution formats',
  ]],
  ['l9', 'Plan and monitor', [
    'Plan: release mgmt, environment setup, strategy (phased, pilot, cut-over; rollback), configuration mgmt',
    'testing + validation, user training + docs, communication + stakeholders, monitoring + support',
    'Monitor: performance, error tracking + logging, security, scalability',
  ]],
  ['lab10', 'Test types', [
    'Load = expected traffic (ramp-up, steady, ramp-down): response time, throughput',
    'Stress = beyond capacity: breaking point, degradation, recovery',
    'Spike = sudden surge: recovery. Soak = hours of sustained load: leaks',
  ]],
  ['lab10', 'k6', [
    'import http; check, sleep. export const options. export default function',
    'vus, duration, stages [{duration, target}], thresholds',
    "http_req_duration: ['avg<300','p(95)<500']; http_req_failed: ['rate<0.01']; checks: ['rate==1']",
    'k6 run file.js; dashboard: K6_WEB_DASHBOARD=true (port 5665)',
    'Custom: Counter, Gauge, Rate, Trend',
  ]],
];
