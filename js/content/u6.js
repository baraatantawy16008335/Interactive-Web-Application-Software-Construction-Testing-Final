// Unit 6: Topic 7 (Design Abstractions & Layered Design). No lab.
import { K, T, W, terms, compare, steps, code, table } from './helpers.js';

export const lecture = {
  id: 'l6', kind: 'lecture', num: 'L6', icon: 'stack',
  title: 'Design Abstractions & Layered Design',
  navTitle: 'Abstractions & Layers', mapLabel: 'Abstractions and layers',
  short: 'Manage the complexity of large systems by hiding details (functional, data, control) and by splitting the system into layers.',
  goals: [
    'Define design abstractions and name the three types',
    'Explain functional, data and control abstractions with the slide examples',
    'Say how each type is created (functions, ADTs, DSLs and so on)',
    'Explain the Presentation, Business and Data Access layers',
    'Compare two-tier and three-tier systems',
  ],
  sections: [
    {
      id: 'why', title: 'Why design abstractions',
      body: `<div class="prose">
        <p>Designing large scale "mega projects" can be <strong>confusing and complicated</strong>. Design abstractions are used to overcome these obstacles.</p>
        <p><strong>Design abstractions</strong> are ways to <strong>manage complexity</strong> by breaking down a system into <strong>smaller, more manageable parts</strong>.</p></div>
      ${terms([
        ['function', 'Functional abstraction', 'Hides <strong>related functionality</strong> behind a higher-level interface.'],
        ['database', 'Data abstraction', 'Hides <strong>data and its implementation</strong> behind a well-defined interface.'],
        ['arrows-clockwise', 'Control abstraction', 'Hides <strong>control flow logic</strong> behind a higher-level interface.'],
      ])}
      <div class="prose"><p>The lecture's second idea is <strong>layers in software</strong>: <strong>Presentation</strong>, <strong>Business</strong> and <strong>Data Access</strong>.</p></div>
      ${K('All three types share one move: <b>hide the details, expose a simpler interface</b>. What differs is <em>what</em> gets hidden: tasks (functional), data (data) or the order of execution (control).')}`,
    },
    {
      id: 'functional', title: 'Functional abstractions',
      body: `<div class="prose">
        <p><strong>Definition.</strong> Design constructs that <strong>encapsulate related functionality</strong> and provide a <strong>higher-level interface</strong> to interact with that functionality. They let developers break complex systems into smaller parts <strong>based on their specific tasks or responsibilities</strong>.</p>
        <h4>Creating functional abstractions</h4></div>
      ${table(['Building block', 'What the lecture says', 'Shopping cart example'], [
        ['<strong>Functions</strong>', 'Fundamental building blocks. Encapsulate a specific task, invoked with input parameters to produce a result. Should have a clear purpose, do a <b>single</b> well-defined task and have a meaningful name. Can be organized into modules or classes.', '<code>AddToCart(Cart, Item)</code>'],
        ['<strong>Methods</strong>', 'Like functions, but <b>associated with a specific object or class</b>. Encapsulate behavior specific to it and organize related behavior inside it.', '<code>AddItem(item)</code>, <code>CalculateTotal()</code>, <code>GenerateInvoice()</code>'],
        ['<strong>Classes and objects</strong>', 'Encapsulate <b>related data and behavior</b>. A class defines structure and behavior; an object is an instance that holds specific data and provides methods.', '<code>Order</code>'],
      ])}
      ${code(`
// Function: a free-standing task, the cart is passed in
void AddToCart(Cart cart, Item item) { cart.Items.Add(item); }

// Methods on a class: behavior that belongs to the object
class Order {
    private readonly List<Item> items = new();

    public void AddItem(Item item) => items.Add(item);
    public decimal CalculateTotal() => items.Sum(i => i.Price);
    public string GenerateInvoice() => $"Items: {items.Count}, total: {CalculateTotal()}";
}`, 'C# · (extra example) built from the slide names')}
      ${T('<b>Function vs method:</b> a method is tied to a specific object or class; a function is not. <code>AddToCart(cart, item)</code> receives the cart, while <code>cart.AddItem(item)</code> already belongs to it.')}`,
    },
    {
      id: 'data', title: 'Data abstractions',
      body: `<div class="prose">
        <p><strong>Definition.</strong> Design constructs that <strong>encapsulate data</strong> and provide a <strong>well-defined interface</strong> for interacting with that data. They <strong>hide the implementation details</strong> and expose only the <strong>essential operations or properties</strong>.</p>
        <h4>Creating data abstractions</h4></div>
      ${table(['Way', 'What the lecture says', 'Student record example'], [
        ['<strong>Data structures</strong>', 'Arrays, linked lists, stacks, queues, trees. They encapsulate the organization and manipulation of data. Operations such as insertion, deletion, retrieval and traversal form the interface.', 'List of registered courses'],
        ['<strong>Classes and objects</strong>', 'Encapsulate related data and provide methods to interact with and manipulate it.', 'Class <code>Student</code>'],
        ['<strong>Abstract Data Types (ADTs)</strong>', 'High-level data abstractions that define a <b>set of operations without specifying the implementation</b>. They give a contract or interface. Examples: stacks, queues, dictionaries, sets.', 'Dictionary of courses and grades'],
      ])}
      ${code(`
class Student {
    private readonly List<string> courses = new();               // data structure
    private readonly Dictionary<string, string> grades = new();  // ADT: dictionary

    public void Register(string course) => courses.Add(course);
    public void SetGrade(string course, string grade) => grades[course] = grade;
    public string GradeOf(string course) =>
        grades.TryGetValue(course, out var g) ? g : "no grade";
}`, 'C# · (extra example) Student record')}
      ${W('u6ADT')}
      ${T('A <b>stack</b> is named in both lists: as a data structure and as an ADT. The ADT is the <em>contract</em> (push, pop: what you can do). The data structure behind it (array or linked list) is <em>how</em> it is done.')}`,
    },
    {
      id: 'control', title: 'Control abstractions',
      body: `<div class="prose">
        <p><strong>Definition.</strong> Design constructs that <strong>encapsulate control flow logic</strong> and provide a higher-level interface for <strong>controlling program execution</strong>. They let developers express complex control flow patterns in a more <strong>readable and modular</strong> way, abstracting away the low-level details.</p>
        <h4>Creating control abstractions</h4></div>
      ${table(['Way', 'What the lecture says', 'RetryWithExponentialBackoff'], [
        ['<strong>Functions and procedures</strong>', 'Encapsulate a sequence of statements. Can take arguments, return results or modify program state. The caller focuses on the purpose, and the logic is reused.', '<code>ExecuteProcess()</code>'],
        ['<strong>Control structures</strong>', 'Loops and conditionals, used and combined to express complex control flow patterns in a readable, modular way.', 'Iterative statements'],
        ['<strong>Domain-Specific Languages (DSLs)</strong>', 'Specialized languages for a specific domain or problem area. Express control flow in domain terminology, making code expressive and concise.', 'Switch on/off machine'],
      ])}
      ${code(`
bool RetryWithExponentialBackoff(Func<bool> executeProcess, int maxTries)
{
    int delayMs = 1000;
    for (int attempt = 1; attempt <= maxTries; attempt++)   // iteration
    {
        if (executeProcess()) return true;                  // success: stop
        if (attempt < maxTries) Thread.Sleep(delayMs);      // wait
        delayMs *= 2;                                       // 1s, 2s, 4s, ...
    }
    return false;
}

// The caller only says what to retry
bool ok = RetryWithExponentialBackoff(ExecuteProcess, 5);`, 'C# · (extra example) the slide\'s retry idea')}
      ${code(`
SWITCH ON  pump
WAIT       10 seconds
SWITCH OFF pump`, '(extra example) a tiny DSL for switching a machine on and off')}
      ${K('<b>Exponential backoff</b> means the wait doubles after each failed try. The point of the abstraction: the caller never rewrites the loop, the delay or the counter.')}
      ${W('u6Abstraction')}`,
    },
    {
      id: 'layers', title: 'Layers in software systems',
      body: `<div class="prose">
        <p><strong>Layers</strong> are the organization and separation of components or modules <strong>based on their responsibilities and functionalities</strong>. They give a <strong>hierarchical structure</strong> that helps manage complexity, promotes <strong>modularity</strong> and facilitates <strong>maintainability and scalability</strong>.</p></div>
      ${table(['', 'Presentation Layer', 'Business Layer', 'Data Access Layer'], [
        ['<strong>Also called</strong>', '(Client Layer in 2-tier)', 'Logic Layer, Application Layer', ''],
        ['<strong>Responsible for</strong>', 'The user interface (UI) and user interaction: presenting information, capturing input', 'Core business logic and rules: processing data, enforcing behavior and workflows', 'Storage and retrieval of data from databases, file systems or external APIs'],
        ['<strong>Includes</strong>', 'User interfaces, web pages, mobile app screens (HTML, CSS, JavaScript, UI frameworks)', 'Validation, calculations, data transformations, workflows', 'Data access objects, repositories, services with CRUD operations'],
        ['<strong>Goal / role</strong>', 'A user-friendly, intuitive interface', 'Intermediary between Presentation and Data Access', 'Hides storage details; ensures data integrity, security and efficient access'],
      ])}
      ${K('<b>CRUD</b> = Create, Read, Update, Delete. It belongs to the <b>Data Access Layer</b>.')}
      ${W('u6Layers')}
      ${W('u6WhichLayer')}
      ${T('"Validation", "calculations" and "workflows" are listed under the <b>Business</b> Layer. "Data integrity, security and efficient storage" is listed under <b>Data Access</b>.')}`,
    },
    {
      id: 'tiers', title: 'Two-tier and three-tier systems',
      body: `<div class="prose"><p>In practice, the lecture divides layered systems into two types: <strong>two-tier</strong> and <strong>three-tier</strong> systems.</p></div>
      ${compare(['desktop', 'Two-tier (two-layer, client-server)', ['A <b>simpler</b> architecture pattern with two layers', '<b>Client Layer</b> (Presentation): UI and interaction, presents information and captures input', '<b>Server Layer</b>: Business Layer + Data Access Layer combined (business logic, data processing, data access)', 'The server receives requests, processes them and returns results']], ['stack', 'Three-tier (three-layer)', ['Divides the application into three <b>logical layers</b>', '<b>Presentation</b> Layer', '<b>Business</b> Layer (Application or Logic Layer)', '<b>Data Access</b> Layer']])}
      ${table(['Slide diagram', 'Tier 1', 'Tier 2', 'Tier 3'], [
        ['<strong>2-tier</strong>', 'Client: presentation, application logic', 'Server: data / resources, application logic', 'none'],
        ['<strong>3-tier</strong>', 'Client: presentation', 'Application server(s): business logic', 'Data / resources: RDBMS, queues, mainframes'],
      ])}
      ${T('The slide <em>text</em> puts all business logic in the 2-tier <b>Server</b> Layer, but the slide <em>diagram</em> also writes "application logic" next to the client. If asked to describe 2-tier, answer with the text: Client = presentation, Server = business + data access.')}
      ${W('u6Tiers')}
      <div class="prose"><h4>Benefits and drawbacks</h4></div>
      ${compare(['thumbs-up', 'Benefits of layering (from the slides)', ['Manages complexity', 'Promotes modularity', 'Facilitates maintainability', 'Facilitates scalability']], ['thumbs-down', 'Drawbacks (extra, not on the slides)', ['More code and interfaces to write', 'A request passes through several layers, which adds overhead', 'Separate tiers mean more machines to deploy and network calls', 'Can be overkill for a very small program']])}`,
    },
    {
      id: 'conclusion', title: 'Conclusion: patterns, MVC and takeaways',
      body: `<div class="prose"><p>The conclusion slide links back to design patterns (full detail in <a href="#/m/l5">Lecture 5</a>).</p></div>
      ${table(['Category', 'Pattern', 'One line from the slide'], [
        ['Creational', '<strong>Singleton</strong>', 'Only one instance, with a global point of access'],
        ['Creational', '<strong>Factory Method</strong>', 'Interface for creating objects; subclasses decide which class to instantiate'],
        ['Creational', '<strong>Builder</strong>', 'Separates construction of a complex object from its representation, so one process creates different representations'],
        ['Structural', '<strong>Adapter</strong>', 'Converts an interface into another one that clients expect'],
        ['Structural', '<strong>Decorator</strong>', 'Dynamically adds responsibilities by wrapping an object'],
        ['Structural', '<strong>Proxy</strong>', 'A surrogate or placeholder that controls access to another object'],
      ])}
      <div class="prose"><p>Within layered abstractions there are more specialized ones, such as the <strong>Model-View-Controller (MVC)</strong> pattern. It separates:</p></div>
      ${terms([
        ['database', 'Model', 'Data management.'],
        ['monitor', 'View', 'User interface presentation.'],
        ['cursor-click', 'Controller', 'User interaction.'],
      ])}
      ${K('<b>Takeaways:</b> design abstractions are <b>functional, data and control</b>, each concerned with one aspect of a software system. Layered systems are <b>2-tier</b> (Client, Server) or <b>3-tier</b> (Presentation, Business, Data Access).')}
      ${T('MVC\'s Model, View, Controller are <b>not</b> the same list as the three layers. The slide calls MVC a more specialized abstraction within layered systems.')}`,
    },
  ],
};

export const labs = [];

const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
export const questions = [
  Q('l6-1', 'l6', 'What are <strong>design abstractions</strong>?',
    ['Ways to manage complexity by breaking a system into smaller, more manageable parts', 'Tools that convert design diagrams into executable code', 'Tests that check each module of a large system', 'Rules for naming classes, methods and variables'],
    'The lecture introduces them to overcome the confusion of designing large scale projects.'),
  Q('l6-2', 'l6', 'Which list gives the three types of design abstractions in the lecture?',
    ['Functional, data, control', 'Presentation, business, data access', 'Creational, structural, behavioral', 'Model, view, controller'],
    'The other lists are the layers, the design pattern categories and the parts of MVC.'),
  Q('l6-3', 'l6', 'Which is the key difference between a <strong>method</strong> and a function?',
    ['A method is associated with a specific object or class', 'A method cannot take parameters', 'A function cannot return a result', 'A method must perform several unrelated tasks'],
    'Methods are similar to functions but belong to an object or class and encapsulate its behavior.'),
  Q('l6-4', 'l6', 'According to the lecture, a good function should:',
    ['Have a clear purpose, do a single well-defined task and have a meaningful name', 'Handle as many related and unrelated tasks as possible', 'Always be a method inside a class', 'Hide its purpose behind a short generic name'],
    'Single task and meaningful name are stated for functional abstractions based on functions.'),
  Q('l6-5', 'l6', 'In the Shopping Cart example, which item is the <strong>Classes and Objects</strong> example?',
    ['<code>Order</code>', '<code>AddToCart(Cart, Item)</code>', '<code>CalculateTotal()</code>', '<code>GenerateInvoice()</code>'],
    'AddToCart is the function; AddItem, CalculateTotal and GenerateInvoice are methods; Order is the class.'),
  Q('l6-6', 'l6', 'Data abstractions mainly aim to:',
    ['Hide the implementation details of data and expose only essential operations or properties', 'Expose the internal array so callers can edit it directly', 'Control the order in which statements execute', 'Separate the user interface from user interaction'],
    'Encapsulate data and give a well-defined interface to it.'),
  Q('l6-7', 'l6', 'What defines an <strong>Abstract Data Type</strong>?',
    ['A set of operations defined without specifying how they are implemented', 'A class that has no operations', 'A database table with a fixed schema', 'A linked list written by hand'],
    'An ADT is a contract or interface: stacks, queues, dictionaries and sets are the lecture examples.'),
  Q('l6-8', 'l6', 'A team replaces the array inside their <code>Stack</code> class with a linked list. <code>Push</code> and <code>Pop</code> keep the same behavior and no caller changes. Which idea does this best show?',
    ['Data abstraction: the interface is stable and the implementation is hidden', 'Control abstraction: a loop was replaced', 'Tier separation: the server moved to another machine', 'A domain-specific language'],
    'Callers depend only on the operations, so the representation can change freely.'),
  Q('l6-9', 'l6', 'Every module in a system has its own copy of a retry loop with a counter and a doubling delay. What is the best fix?',
    ['Put the logic in one control abstraction such as <code>RetryWithExponentialBackoff</code> and call it', 'Move every loop to the Presentation Layer', 'Store the delays in a dictionary in each module', 'Replace the loops with comments that describe them'],
    'A control abstraction encapsulates the control flow so it is reused and the caller focuses on the purpose.'),
  Q('l6-10', 'l6', 'Which is listed as a way of creating <strong>control</strong> abstractions?',
    ['Domain-Specific Languages', 'Abstract Data Types', 'Linked lists', 'Repositories'],
    'Control abstractions: functions and procedures, control structures, DSLs.'),
  Q('l6-11', 'l6', 'What do layers primarily separate components by?',
    ['Their responsibilities and functionalities', 'The programming language they are written in', 'The developer who wrote them', 'Their file size'],
    'This gives a hierarchical structure that helps with complexity, modularity, maintainability and scalability.'),
  Q('l6-12', 'l6', 'An online store must refuse an order when the requested quantity exceeds the stock. Where should this rule live?',
    ['Business Layer', 'Presentation Layer only', 'Data Access Layer', 'Inside the web page\'s CSS'],
    'Business rules and validation belong to the Business Layer. The UI may also check, but it is not the owner of the rule.'),
  Q('l6-13', 'l6', 'Which component belongs to the <strong>Data Access Layer</strong>?',
    ['A repository with create, read, update and delete operations', 'A mobile app screen', 'A module that calculates a discount', 'A form that captures the user\'s address'],
    'Data access objects and repositories provide CRUD.'),
  Q('l6-14', 'l6', 'Which layer is also known as the Logic Layer or Application Layer?',
    ['Business Layer', 'Presentation Layer', 'Data Access Layer', 'Client Layer'],
    'It holds the core business logic and rules.'),
  Q('l6-15', 'l6', 'Which layer mistake does this code show?<pre class="code">void OnBuyClicked() {\n    var sql = $"UPDATE Products SET Stock = Stock - {qtyBox.Text}";\n    database.Execute(sql);\n}</pre>',
    ['The Presentation code accesses the database directly, skipping the Business and Data Access layers', 'The Data Access Layer is drawing the user interface', 'The Business Layer is split into too many classes', 'Nothing: a click handler is the right place for data storage'],
    'A UI event handler should call the Business Layer. Here there is also no rule check, and user text goes straight into SQL.'),
  Q('l6-16', 'l6', 'Which refactoring best fixes a button handler that validates an order, computes the discount and runs SQL itself?',
    ['Handler calls an order service (rules), which calls a repository (storage)', 'Copy the handler into every screen', 'Move the SQL into the HTML page', 'Put everything in one larger method with comments'],
    'Each responsibility goes to its layer: presentation, business, data access.'),
  Q('l6-17', 'l6', 'A company changes its database engine. In a well layered system, which layer should absorb most of the change?',
    ['Data Access Layer', 'Presentation Layer', 'Business Layer', 'All layers equally'],
    'The Data Access Layer shields the rest of the system from storage details.'),
  Q('l6-18', 'l6', 'In a <strong>two-tier</strong> system, the Server Layer combines:',
    ['The Business Layer and the Data Access Layer', 'The Presentation Layer and the Business Layer', 'The Presentation Layer and the Data Access Layer', 'Model, View and Controller'],
    'Two-tier = Client (presentation) + Server (business and data access). Also called client-server.'),
  Q('l6-19', 'l6', 'A small office app has a desktop UI that sends requests to one server, which applies the rules and reads the data. Which architecture is this, as the lecture defines it?',
    ['Two-tier (client-server)', 'Three-tier', 'MVC', 'A single abstract data type'],
    'One client layer plus one server layer that holds both logic and data access.'),
  Q('l6-20', 'l6', 'Why can a three-tier design be easier to maintain than a two-tier one?',
    ['Business rules and data access are separated, so one can change with less effect on the other', 'It has fewer parts than a two-tier system', 'It removes the need for a user interface', 'It never needs a database'],
    'Separation of responsibilities promotes modularity and maintainability.'),
  Q('l6-21', 'l6', 'In the MVC pattern, what does the <strong>Controller</strong> handle?',
    ['User interaction', 'Data management', 'User interface presentation', 'Database storage engines'],
    'Model = data management, View = presentation, Controller = user interaction.'),
  Q('l6-22', 'l6', 'Which pattern is defined as separating the construction of a complex object from its representation?',
    ['Builder', 'Adapter', 'Proxy', 'Decorator'],
    'Listed with Singleton and Factory Method as creational patterns on the conclusion slide.'),
];

export const glossary = [
  ['Design abstraction', 'A way to manage complexity by breaking a system into smaller, more manageable parts.', 'l6'],
  ['Functional abstraction', 'Design construct that encapsulates related functionality behind a higher-level interface.', 'l6'],
  ['Data abstraction', 'Design construct that encapsulates data, hides its implementation and exposes essential operations.', 'l6'],
  ['Control abstraction', 'Design construct that encapsulates control flow logic behind a higher-level interface.', 'l6'],
  ['Abstract Data Type (ADT)', 'A set of operations defined without specifying the implementation, e.g. stack, queue, dictionary, set.', 'l6'],
  ['Domain-Specific Language (DSL)', 'A specialized language for one domain, often providing control abstractions in domain terms.', 'l6'],
  ['Layer', 'A group of components separated by responsibility and functionality, in a hierarchical structure.', 'l6'],
  ['Presentation Layer', 'Handles the UI and user interaction: shows information and captures input.', 'l6'],
  ['Business Layer', 'Core business logic and rules; also called the Logic or Application Layer.', 'l6'],
  ['Data Access Layer', 'Stores and retrieves data from databases, files or APIs and hides those details.', 'l6'],
  ['CRUD', 'Create, read, update and delete: the data operations of the Data Access Layer.', 'l6'],
  ['Two-tier architecture', 'Client-server: a Client Layer plus a Server Layer that combines business and data access.', 'l6'],
  ['Three-tier architecture', 'Presentation, Business and Data Access layers.', 'l6'],
  ['Model-View-Controller (MVC)', 'Pattern separating data management (Model), UI presentation (View) and user interaction (Controller).', 'l6'],
];

export const cheat = [
  ['l6', 'Three design abstractions', [
    '<b>Design abstraction</b>: manage complexity by breaking a system into smaller parts',
    '<b>Functional</b>: encapsulate related functionality. Functions, methods, classes/objects. Cart: AddToCart, AddItem/CalculateTotal/GenerateInvoice, Order',
    '<b>Data</b>: encapsulate data, hide implementation. Data structures, classes, ADTs. Student, course list, course-grade dictionary',
    '<b>Control</b>: encapsulate control flow. Functions/procedures, control structures, DSLs. RetryWithExponentialBackoff',
    'ADT = operations without implementation (stack, queue, dictionary, set)',
  ]],
  ['l6', 'Layers and tiers', [
    '<b>Presentation</b>: UI, input/output, user experience',
    '<b>Business</b> (Logic/Application): rules, validation, calculations, workflows; the intermediary',
    '<b>Data Access</b>: repositories/DAOs, CRUD, integrity, security',
    '<b>2-tier</b>: Client + Server (business + data access). <b>3-tier</b>: Presentation, Business, Data Access',
    'Benefits: less complexity, modularity, maintainability, scalability',
    '<b>MVC</b>: Model = data, View = presentation, Controller = interaction',
  ]],
];
