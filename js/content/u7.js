import { K, T, W, terms, compare, steps, code, table } from './helpers.js';

const BANK = `
public class BankAccount
{
    private decimal balance;          // invariant: balance >= 0

    public BankAccount(decimal opening)
    {
        if (opening < 0) throw new ArgumentException("opening < 0");
        balance = opening;
        CheckInvariant();
    }

    // requires: amount > 0 and amount <= balance
    // effects:  balance == old balance - amount, returns the new balance
    public decimal Withdraw(decimal amount)
    {
        CheckInvariant();                                   // before
        if (amount <= 0) throw new ArgumentException("amount <= 0");
        if (amount > balance) throw new InvalidOperationException("funds");
        decimal old = balance;
        balance -= amount;                                  // the work
        Debug.Assert(balance == old - amount);              // postcondition
        CheckInvariant();                                   // after
        return balance;
    }

    private void CheckInvariant() => Debug.Assert(balance >= 0);
}`;

const FORECAST = `
[ApiController]
[Route("[controller]")]
public class WeatherForecastController : ControllerBase
{
    private static readonly string[] Summaries = new[]
    {
        "Freezing", "Bracing", "Chilly", "Cool", "Mild",
        "Warm", "Balmy", "Hot", "Sweltering", "Scorching"
    };

    private readonly ILogger<WeatherForecastController> _logger;

    public WeatherForecastController(ILogger<WeatherForecastController> logger)
    {
        _logger = logger;
    }

    [HttpGet(Name = "GetWeatherForecast")]
    public IEnumerable<WeatherForecast> Get()
    {
        return Enumerable.Range(1, 5).Select(index => new WeatherForecast
        {
            Date = DateOnly.FromDateTime(DateTime.Now.AddDays(index)),
            TemperatureC = Random.Shared.Next(-20, 55),
            Summary = Summaries[Random.Shared.Next(Summaries.Length)]
        })
        .ToArray();
    }
}`;

export const lecture = {
  id: 'l7', kind: 'lecture', num: 'L7', icon: 'handshake',
  title: 'Design by Contract', navTitle: 'Design by Contract', mapLabel: 'Contracts',
  short: 'Interface specification: preconditions, postconditions and class invariants as mutual obligations between components.',
  goals: [
    'Define Design by Contract and name its three core principles',
    'Tell a precondition, a postcondition and a class invariant apart',
    'Say when each one is checked and what a violation means',
    'Blame the caller or the implementer for a broken contract',
    'Read the API contract of the hands-on example in Swagger',
  ],
  sections: [
    {
      id: 'what', title: 'What is Design by Contract?',
      body: `<div class="prose"><p><strong>Design by Contract (DbC)</strong> is a software development approach that emphasizes the <strong>formal specification of mutual obligations and expectations</strong> between software components.</p>
        <p>It establishes a <strong>contract for each component</strong> (classes, modules or interfaces) which includes preconditions, postconditions and class invariants.</p></div>
      ${terms([
        ['sign-in', 'A. Preconditions', 'Conditions that must be satisfied <strong>before</strong> a component can be called or executed.'],
        ['sign-out', 'B. Postconditions', 'Guarantees and outcomes the component provides <strong>upon successful completion</strong>.'],
        ['shield-check', 'C. Class invariants', 'Constraints that should <strong>always hold true</strong> for the component or object.'],
      ])}
      ${K('"Mutual obligations" means both sides owe something. The <strong>caller</strong> must meet the preconditions. The <strong>component</strong> must then deliver the postconditions and keep its invariants.')}`,
    },
    {
      id: 'pre', title: 'Preconditions',
      body: `<div class="prose"><p>Preconditions define the conditions that <strong>must be satisfied before a component can be called or executed</strong>.</p></div>
      ${table(['Key point', 'What the lecture says'], [
        ['Purpose', 'A contract between the component and its callers, so the component is used correctly. They define the valid inputs, states or conditions it expects in order to function properly.'],
        ['Validation', 'Typically checked <strong>at the beginning</strong> of execution. On a violation an exception or error is raised: <strong>the caller</strong> failed to meet the required conditions.'],
        ['Characteristics', 'From simple checks (a parameter is within a valid range) to complex ones (certain objects are in a specific state before a method is invoked).'],
        ['Documentation', 'Clearly documented, in code comments or in the contract / specification, so developers and users know how to use the component correctly.'],
      ])}
      <div class="prose"><p><strong>Common examples:</strong></p><ul>
        <li>Input parameters are <strong>not null or empty</strong>.</li>
        <li>Input values are <strong>within a defined range</strong> or meet specific criteria.</li>
        <li>Required <strong>resources or dependencies</strong> are available or properly initialized.</li>
        <li>The component's <strong>internal state</strong> is consistent and ready for execution.</li></ul></div>
      ${code(`public void Register(string email, int age)
{
    if (string.IsNullOrEmpty(email))                      // not null or empty
        throw new ArgumentException("email required");
    if (age < 16 || age > 120)                            // within a range
        throw new ArgumentOutOfRangeException(nameof(age));
    if (!_db.IsOpen)                                      // dependency ready
        throw new InvalidOperationException("database closed");
    // ... real work starts only here
}`, 'C# · extra example')}`,
    },
    {
      id: 'post', title: 'Postconditions',
      body: `<div class="prose"><p>Postconditions define the <strong>expected outcomes, states or properties that the caller can rely on after</strong> invoking the component.</p></div>
      ${table(['Key point', 'What the lecture says'], [
        ['Purpose', 'A contract between the component and its callers: the component delivers the expected results or keeps the desired state. They define what it <strong>promises</strong> to fulfil.'],
        ['Validation', 'Typically checked <strong>at the end</strong> of execution. A violation means the <strong>component</strong> failed its obligations: a bug or incorrect implementation.'],
        ['Characteristics', 'Depend on the component. Assertions about <strong>returned values</strong>, the <strong>state</strong> of the system or objects, or <strong>side effects</strong>.'],
        ['Documentation', 'In code comments or the contract / specification, so developers and users know which guarantees to expect.'],
      ])}
      <div class="prose"><p><strong>Common examples:</strong></p><ul>
        <li>The <strong>returned value</strong> is within a certain range or meets specific criteria.</li>
        <li>The <strong>internal state</strong> of objects or the system was modified as expected.</li>
        <li>Certain <strong>properties or invariants</strong> hold true after execution.</li>
        <li>Specified <strong>side effects</strong>, such as logging or database updates, have occurred.</li></ul></div>
      ${code(`public int Add(Item item)
{
    int before = _items.Count;            // remember the old state
    _items.Add(item);
    _log.Write("added " + item.Id);       // promised side effect

    Debug.Assert(_items.Count == before + 1);   // state changed as expected
    Debug.Assert(_items.Contains(item));
    return _items.Count;
}`, 'C# · extra example')}
      ${T('A good postcondition compares against the <strong>old</strong> state ("balance is the old balance minus amount"). "balance &gt;= 0" alone would accept a method that removes the wrong amount.')}`,
    },
    {
      id: 'inv', title: 'Class invariants',
      body: `<div class="prose"><p>Class invariants define the <strong>constraints or rules that the object's state or properties should adhere to at all times</strong>.</p></div>
      ${table(['Key point', 'What the lecture says'], [
        ['Purpose', 'A contract between the object or class and its users, to ensure the object\'s <strong>integrity and consistency</strong>.'],
        ['Scope', 'The <strong>entire lifespan</strong> of the object or class, from creation to destruction.'],
        ['Characteristics', 'Assertions about state or properties: the relationships and constraints that should always be true.'],
        ['Validation', 'Checked <strong>before and after each public method</strong> or operation. A violation indicates a bug or inconsistency in the object\'s behaviour.'],
        ['Documentation', 'In code comments or the class contract / specification.'],
      ])}
      <div class="prose"><p><strong>Common examples:</strong></p><ul>
        <li>Attributes are <strong>within valid ranges</strong> or meet specific criteria.</li>
        <li>Internal <strong>data structures</strong> are in a consistent state.</li>
        <li><strong>Relationships</strong> between attributes are maintained.</li>
        <li><strong>Derived or calculated</strong> properties are consistent with the object's state.</li></ul></div>
      ${W('u7Invariant')}
      ${K('Invariants are checked at the <strong>boundaries</strong> of public methods. In the middle of a method the object may be briefly inconsistent (item removed, total not updated yet), as long as it is consistent again before the method returns (extra explanation).')}`,
    },
    {
      id: 'together', title: 'The three together, in code',
      body: `<div class="prose"><p>One method, the whole contract (extra example). The order is: invariant, preconditions, body, postcondition, invariant.</p></div>
      ${code(BANK, 'C# · extra example')}
      ${table(['Check', 'When', 'Broken means'], [
        ['Precondition', 'Beginning of the method', '<strong>Caller</strong> did not meet the required conditions'],
        ['Postcondition', 'End of the method', '<strong>Component</strong> failed its obligations (bug in the implementation)'],
        ['Class invariant', 'Before and after each public method', '<strong>Bug or inconsistency</strong> in the object'],
      ])}
      ${W('u7Contract')}
      ${W('u7Classify')}
      ${W('u7Blame')}
      ${T('A precondition that throws is the contract <strong>working</strong>, not the method being wrong. The fix belongs in the code that made the call.')}`,
    },
    {
      id: 'hands', title: 'Hands on: an API contract',
      body: `<div class="prose"><p>The lecture's hands-on is an ASP.NET Core <strong>API backend</strong> and its <strong>API contract</strong> shown in <strong>Swagger</strong>, titled "API Contract Postcondition Visualized".</p></div>
      ${code(FORECAST, 'C# · lecture')}
      <div class="prose"><p>What Swagger shows for <code>GET /WeatherForecast</code>:</p><ul>
        <li><strong>Parameters:</strong> none. So the caller has no input precondition to meet (extra reading of the slide).</li>
        <li><strong>Response 200 "Success":</strong> an array of objects with <code>date</code>, <code>temperatureC</code>, <code>temperatureF</code>, <code>summary</code>. This is the promise the caller can rely on: the <strong>postcondition</strong>.</li>
        <li><strong>Try it out:</strong> the real response comes back with status 200 and five forecasts in that same shape.</li></ul></div>
      ${code(`[
  {
    "date": "2023-11-17",
    "temperatureC": 0,
    "temperatureF": 0,
    "summary": "string"
  }
]`, 'Swagger example value · lecture')}
      ${table(['Guarantee you can read from the code', 'Line that gives it'], [
        ['Exactly 5 forecasts', '<code>Enumerable.Range(1, 5)</code> ... <code>ToArray()</code>'],
        ['Dates are tomorrow up to 5 days ahead', '<code>AddDays(index)</code>, index 1 to 5'],
        ['-20 &lt;= temperatureC &lt;= 54', '<code>Next(-20, 55)</code>: the upper bound is excluded'],
        ['summary is one of the 10 words', '<code>Summaries[Random.Shared.Next(Summaries.Length)]</code>'],
      ])}
      ${W('u7Forecast')}
      ${K('Swagger makes the contract <strong>visible</strong> to callers without reading the backend code. The schema shows the shape of the result; ranges and counts like the ones above still need to be documented (extra remark).')}`,
    },
    {
      id: 'benefits', title: 'Benefits and conclusion',
      body: `<div class="prose"><p>DbC focuses on specifying preconditions, postconditions and class invariants to <strong>enhance software reliability and maintainability</strong>.</p></div>
      ${table(['Principle', 'What DbC requires', 'What you gain'], [
        ['Preconditions', 'Define what must be met before executing a component', 'Valid inputs and appropriate system states'],
        ['Postconditions', 'Specify guarantees provided on successful completion', 'Users can rely on expected behaviour and results'],
        ['Class invariants', 'Maintain conditions throughout the object\'s lifespan', 'Consistency and integrity'],
      ])}
      <div class="prose"><p>Also from the slides: documented contracts help <strong>both developers and users</strong> understand expectations, and a failed check points to the side at fault.</p></div>
      ${T('The conclusion pairs each principle with a payoff. Do not swap them: <strong>valid inputs</strong> belongs to preconditions, <strong>rely on results</strong> to postconditions, <strong>consistency and integrity</strong> to invariants.')}`,
    },
    {
      id: 'lab4-link', title: 'Link to Lab 4',
      body: `<div class="prose"><p><a href="#/m/lab4">Lab 4</a> writes the same contract as a <strong>method specification</strong>: a contract between a method and its callers.</p></div>
      ${table(['Lecture 7 (DbC)', 'Lab 4 keyword', 'Responsible'], [
        ['Precondition', '<code>requires</code>', 'Caller'],
        ['Postcondition', '<code>effects</code>', 'Implementer'],
        ['(frame condition, added by the lab)', '<code>modifies</code>: variables that may change; may be omitted if nothing changes', 'Implementer'],
      ])}
      ${code(`/**
 * requires: amount > 0 and amount <= this.balance     (precondition)
 * modifies: this.balance                              (frame)
 * effects:  this.balance is the old balance - amount,
 *           returns the new balance                   (postcondition)
 */`, 'JavaScript comment · extra example')}
      <div class="prose"><p>Lab 4 adds one point: if the precondition is violated, the behaviour is <strong>not guaranteed</strong>. The lecture's version of validation is to raise an exception or error. Both put the fault on the caller. Class invariants are the part the lecture adds for whole objects.</p></div>`,
    },
  ],
};

export const labs = [];

const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
const c = (s) => `<pre class="code">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>`;

const SNIP = `1  public double SquareRoot(double x)
2  {
3      if (x < 0) throw new ArgumentException();
4      double r = Math.Sqrt(x);
5      Debug.Assert(Math.Abs(r * r - x) <= 1e-9 * Math.Max(1, x));
6      return r;
7  }`;

export const questions = [
  Q('l7-1', 'l7', 'Which definition of Design by Contract matches the lecture?', ['An approach that emphasizes the formal specification of mutual obligations and expectations between software components', 'A testing technique that runs a system through its user interface', 'A legal agreement between the client and the development team', 'A design pattern that restricts a class to one instance'], 'DbC is about mutual obligations and expectations between components such as classes, modules and interfaces.'),
  Q('l7-2', 'l7', 'What are the three core principles of DbC?', ['Preconditions, postconditions, class invariants', 'Encapsulation, inheritance, polymorphism', 'Requirements, design, deployment', 'Unit, integration and end-to-end tests'], 'The lecture lists A. Preconditions, B. Postconditions, C. Class invariants.'),
  Q('l7-3', 'l7', 'When are preconditions typically checked?', ['At the beginning of the component\'s execution', 'At the end of the component\'s execution', 'Only when the object is destroyed', 'After the caller has used the result'], 'Preconditions are validated at the start. A violation raises an exception or error.'),
  Q('l7-4', 'l7', 'A postcondition is violated although every precondition held. What does this indicate?', ['The component failed its obligations: a bug or incorrect implementation', 'The caller passed invalid input', 'The documentation is too long', 'Nothing, postconditions are optional hints'], 'Postconditions are the component\'s promise, so a failure is on the implementation.'),
  Q('l7-5', 'l7', 'When are class invariants checked?', ['Before and after each public method or operation', 'Only once, when the class is compiled', 'Only inside private helper methods', 'Only after an exception is thrown'], 'They apply to the whole lifespan of the object and are checked around every public operation.'),
  Q('l7-6', 'l7', 'What is the scope of a class invariant?', ['The entire lifespan of the object, from creation to destruction', 'A single method call chosen by the caller', 'Only the constructor', 'Only the time between two exceptions'], 'The lecture: invariants apply from creation to destruction.'),
  Q('l7-7', 'l7', '"The customer ID passed to <code>GetOrders</code> must not be null or empty." What is this?', ['Precondition', 'Postcondition', 'Class invariant', 'Side effect'], 'It restricts the input before execution. Not null or empty is a slide example of a precondition.'),
  Q('l7-8', 'l7', '"After <code>PlaceOrder</code> completes, an order row has been written to the database." What is this?', ['Postcondition', 'Precondition', 'Class invariant', 'Type inference'], 'A specified side effect that must have occurred after execution is a postcondition example.'),
  Q('l7-9', 'l7', '"A <code>Library</code> object always satisfies availableCopies + loanedCopies == totalCopies." What is this?', ['Class invariant', 'Precondition', 'Postcondition of the constructor only', 'Magic number'], 'A relationship between attributes that must hold at all times is a class invariant.'),
  Q('l7-10', 'l7', 'A mobile app calls <code>transfer(-50)</code> and the service throws because amounts must be positive. A manager says the service is buggy. Which is the best analysis?', ['The caller broke the precondition; raising an error is the contract working as intended', 'The service broke its postcondition and must accept the value', 'A class invariant was broken by the constructor', 'Nobody can be blamed because no test failed'], 'Precondition violations are the caller\'s failure.'),
  Q('l7-11', 'l7', 'Which line is the precondition check?' + c(SNIP), ['Line 3', 'Line 4', 'Line 5', 'Line 6'], 'Line 3 rejects invalid input before the work starts. Line 5 is the postcondition check.'),
  Q('l7-12', 'l7', 'In the same method, what does line 5 check?' + c(SNIP), ['A postcondition: the result really is the square root of x', 'A precondition on x', 'A class invariant of the object', 'That the caller handled the exception'], 'It asserts a property of the returned value at the end of execution (with a rounding tolerance).'),
  Q('l7-13', 'l7', 'What should the postcondition of <code>Deposit</code> assert?' + c('decimal old = balance;\nbalance += amount;\n// ??? '), ['<code>balance == old + amount</code>', '<code>amount &gt; 0</code>', '<code>balance &gt;= 0</code>', '<code>old &gt;= 0</code>'], 'The promise is about how the state changed. amount > 0 is the precondition; balance >= 0 is the invariant and would not catch a wrong amount.'),
  Q('l7-14', 'l7', 'Find the flaw.' + c('public void Withdraw(decimal amount)\n{\n    balance -= amount;\n    if (amount > balance)\n        throw new InvalidOperationException();\n}'), ['The precondition is checked after the state changed, and against the new balance', 'The method should return a string', 'A precondition must never throw', 'The invariant must be checked only by the caller'], 'Check amount <= balance before subtracting. Here a valid withdrawal of 60 from 100 throws, and the balance is already modified.'),
  Q('l7-15', 'l7', 'Which fix keeps the invariant <code>count == items.Count</code>?' + c('public void RemoveLast()\n{\n    items.RemoveAt(items.Count - 1);\n}'), ['Also decrement <code>count</code> inside the same method', 'Ask every caller to decrement <code>count</code> afterwards', 'Check the invariant only before the method', 'Delete the invariant when it fails'], 'The object itself must be consistent when a public method returns.'),
  Q('l7-16', 'l7', 'Which is an example of a class invariant from the lecture\'s list?', ['A derived or calculated property stays consistent with the object\'s state', 'The input parameter is not null', 'The log entry was written by this call', 'The returned value is within a range'], 'Derived values consistent with state is an invariant example. The others are pre or postconditions.'),
  Q('l7-17', 'l7', 'Which is a lecture example of a precondition?', ['Required resources or dependencies are available or properly initialized', 'Specified side effects such as logging have occurred', 'The internal state was modified as expected', 'Derived properties match the state'], 'Availability of resources must hold before execution.'),
  Q('l7-18', 'l7', 'According to the conclusion, DbC aims to enhance which qualities?', ['Software reliability and maintainability', 'Execution speed and memory use', 'Visual design and accessibility', 'Deployment frequency only'], 'The conclusion names reliability and maintainability.'),
  Q('l7-19', 'l7', 'In the lecture\'s <code>WeatherForecastController</code>, what does the Swagger page visualize?', ['The API contract, the postcondition: what a 200 response will contain', 'The private fields of the controller', 'The unit test coverage', 'The class invariant of the logger'], 'The slide is titled API Contract Postcondition Visualized "Swagger".'),
  Q('l7-20', 'l7', 'Which response would break the guarantee of this code?' + c('TemperatureC = Random.Shared.Next(-20, 55)'), ['temperatureC = 55', 'temperatureC = -20', 'temperatureC = 0', 'temperatureC = 54'], 'Next(min, max) includes min and excludes max, so values are -20 to 54.'),
  Q('l7-21', 'l7', 'Why document contracts in comments or a specification?', ['So developers and users understand the expectations and guarantees without guessing from the code', 'So the compiler can skip type checking', 'So the checks run faster', 'So callers are never allowed to make mistakes'], 'The lecture repeats this for all three principles.'),
  Q('l7-22', 'l7', 'A team adds no checks and no documentation; callers learn the rules by trial and error. Which DbC benefit are they mainly losing?', ['Callers being able to rely on stated behaviour, and failures pointing to the responsible side', 'The ability to use classes at all', 'Automatic parallel execution', 'Type inference'], 'A contract states what each side owes, so faults can be located and behaviour relied on.'),
];

export const glossary = [
  ['Design by Contract (DbC)', 'An approach that formally specifies the mutual obligations and expectations between software components.', 'l7'],
  ['Precondition', 'A condition that must be satisfied before a component can be called or executed. Violating it is the caller\'s fault.', 'l7'],
  ['Postcondition', 'An outcome, state or property the caller can rely on after successful completion.', 'l7'],
  ['Class invariant', 'A rule the object\'s state must obey at all times, checked before and after each public method.', 'l7'],
  ['Caller', 'The code that uses a component; it must meet the preconditions.', 'l7'],
  ['Implementer', 'The code (and its author) providing a component; it must meet postconditions and keep invariants.', 'l7'],
  ['Assertion', 'A statement that a condition must be true at a point in the program, used to check contracts.', 'l7'],
  ['Derived property', 'A value calculated from other state (e.g. a cart total) that an invariant keeps consistent.', 'l7'],
  ['API contract', 'The published promise of an API: what requests it accepts and what responses it returns.', 'l7'],
  ['Swagger', 'A web page that visualizes an API contract and lets you try the endpoints.', 'l7'],
];

export const cheat = [
  ['l7', 'Design by Contract', [
    'DbC: formal specification of mutual obligations between components (classes, modules, interfaces)',
    'Precondition: before; checked at the beginning; violated = caller\'s fault, raise exception',
    'Pre examples: not null/empty, in range, resources ready, state consistent',
    'Postcondition: after success; checked at the end; violated = implementation bug',
    'Post examples: return value range, state changed, invariants hold, side effects happened',
    'Invariant: always, whole lifespan; before and after each public method',
    'Invariant examples: valid ranges, consistent data structures, relationships, derived values',
    'All three: document in comments or specification. Goal: reliability and maintainability',
    'Hands-on: Swagger shows the API postcondition (200 + response shape). Lab 4: requires / effects / modifies',
  ]],
];
