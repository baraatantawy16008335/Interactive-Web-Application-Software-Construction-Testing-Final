// Code lab exercises. kind: 'fix' (click the buggy lines), 'trace' (predict output), 'write' (write code from a spec).
// Final exam edition. Design patterns, above all Singleton and Factory, are the main coding topic (per the doctor's email).
export const CODE = [
  // ---------------------------------------------------------------- Singleton
  { id: 'fix-singleton-1', m: 'l5', kind: 'fix', lang: 'C#', title: 'Singleton that is not one',
    prompt: 'This <code>AppConfig</code> is meant to be a Singleton, but two things break the pattern. Find them.',
    code: `
public sealed class AppConfig
{
    private static readonly AppConfig instance = new AppConfig();
    public string Theme = "light";
    public AppConfig() { }
    public AppConfig Instance => instance;
}`,
    bugLines: [5, 6],
    answer: `
public sealed class AppConfig
{
    private static readonly AppConfig instance = new AppConfig();
    public string Theme = "light";
    private AppConfig() { }
    public static AppConfig Instance => instance;
}`,
    why: `<ul><li><strong>Line 5:</strong> the constructor is <code>public</code>, so any client can write <code>new AppConfig()</code> and get a second object. A Singleton needs a <strong>private constructor</strong>.</li><li><strong>Line 6:</strong> <code>Instance</code> is not <code>static</code>, so you would need an instance just to reach the instance (chicken and egg). The global access point must be <strong>public static</strong>.</li></ul>` },

  { id: 'fix-singleton-2', m: 'lab5', kind: 'fix', lang: 'Java', title: 'Lazy Singleton with a missing check',
    prompt: 'A lazy Java Singleton logger. Two lines defeat the pattern: one in the class and one in the client.',
    code: `
public class Logger {
    private static Logger instance;
    private Logger() { }
    public static Logger getInstance() {
        instance = new Logger();
        return instance;
    }
    public void log(String msg) { System.out.println("LOG: " + msg); }
}
class Demo {
    public static void main(String[] args) {
        Logger log = new Logger();
        log.log("started");
    }
}`,
    bugLines: [5, 12],
    answer: `
public class Logger {
    private static Logger instance;
    private Logger() { }
    public static Logger getInstance() {
        if (instance == null) {
            instance = new Logger();
        }
        return instance;
    }
    public void log(String msg) { System.out.println("LOG: " + msg); }
}
class Demo {
    public static void main(String[] args) {
        Logger log = Logger.getInstance();
        log.log("started");
    }
}`,
    why: `<ul><li><strong>Line 5:</strong> no <code>null</code> check, so every call to <code>getInstance()</code> creates a brand new <code>Logger</code>. Lazy initialisation means: create only <em>if</em> <code>instance == null</code>.</li><li><strong>Line 12:</strong> the client uses <code>new</code>, which the private constructor forbids (compile error). Clients must call <code>Logger.getInstance()</code>.</li></ul>` },

  { id: 'fix-singleton-3', m: 'l5', kind: 'fix', lang: 'C#', title: 'Lazy Singleton and threads',
    prompt: 'This lazy <code>Cache</code> Singleton is called from many threads at once. Which lines are the race condition (two threads can both create an instance)? Then write the thread-safe version.',
    code: `
public sealed class Cache
{
    private static Cache instance;
    private Cache() { }
    public static Cache GetInstance()
    {
        if (instance == null)
            instance = new Cache();
        return instance;
    }
}`,
    bugLines: [7, 8],
    answer: `
public sealed class Cache
{
    private static Cache instance;
    private static readonly object padlock = new object();
    private Cache() { }
    public static Cache GetInstance()
    {
        lock (padlock)
        {
            if (instance == null)
                instance = new Cache();
        }
        return instance;
    }
}`,
    why: `<p>Check-then-create is not atomic: thread A passes the <code>null</code> check, thread B passes it too before A assigns, and both run <code>new Cache()</code>. Fix: put the check and the creation inside a <code>lock</code> on a private static object.</p><p>Alternative that needs no lock: eager <code>private static readonly Cache instance = new Cache();</code> (static initialisation is thread-safe in C#, as in the lab's AppConfig).</p>` },

  { id: 'fix-singleton-4', m: 'lab5', kind: 'fix', lang: 'Java', title: 'Singleton with a parameter',
    prompt: 'A Singleton <code>Settings</code> that does not compile and is not a real Singleton. Find the two lines.',
    code: `
public class Settings {
    private static final Settings INSTANCE = new Settings();
    private String theme;
    public Settings(String theme) { this.theme = theme; }
    public static Settings getInstance() { return INSTANCE; }
    public String getTheme() { return theme; }
}`,
    bugLines: [2, 4],
    answer: `
public class Settings {
    private static final Settings INSTANCE = new Settings();
    private String theme = "light";
    private Settings() { }
    public static Settings getInstance() { return INSTANCE; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
}`,
    why: `<ul><li><strong>Line 4:</strong> the constructor is public (anyone can create more instances) and takes a parameter. The Singleton creates itself, so no client can supply constructor arguments; use a <strong>private no-argument constructor</strong> with defaults and a setter if the value must change.</li><li><strong>Line 2:</strong> <code>new Settings()</code> calls a no-argument constructor that no longer exists once line 4 declares one with a parameter (compile error). It is fixed by the private no-arg constructor.</li></ul>` },

  { id: 'trace-singleton-1', m: 'l5', kind: 'trace', lang: 'C#', title: 'Shared counter',
    prompt: 'What does this program print? (Four lines.)',
    code: `
public sealed class Counter
{
    private static readonly Counter instance = new Counter();
    private int count;
    private Counter() { }
    public static Counter Instance => instance;
    public int Next() { return ++count; }
}
public static class Program
{
    public static void Main()
    {
        Counter a = Counter.Instance;
        Counter b = Counter.Instance;
        Console.WriteLine(a.Next());
        Console.WriteLine(b.Next());
        Console.WriteLine(a.Next());
        Console.WriteLine(ReferenceEquals(a, b));
    }
}`,
    answer: `
1
2
3
True`,
    why: `<code>a</code> and <code>b</code> hold <strong>the same object</strong>, so they share one <code>count</code>. Each <code>Next()</code> increments it: 1, 2, 3. <code>ReferenceEquals(a, b)</code> is <code>True</code>. With a normal class you would have seen 1, 1, 2.` },

  { id: 'write-singleton-logger', m: 'l5', kind: 'write', lang: 'C#', title: 'Thread-safe Logger Singleton',
    prompt: 'Write a thread-safe Singleton <code>Logger</code> in C# (or Java). It needs <code>Instance</code> (global access), a method <code>Log(string message)</code> that stores the message, and a <code>Count</code> property.',
    answer: `
using System.Collections.Generic;

public sealed class Logger
{
    // static initialisation: created once, thread-safe in C#
    private static readonly Logger instance = new Logger();
    private static readonly object padlock = new object();
    private readonly List<string> messages = new List<string>();

    private Logger() { }                       // no outside "new"

    public static Logger Instance => instance; // global access point

    public void Log(string message)
    {
        lock (padlock)                         // the shared list is not thread-safe
        {
            messages.Add(message);
        }
    }

    public int Count
    {
        get { lock (padlock) { return messages.Count; } }
    }
}`,
    why: 'Same shape as the lab\'s <code>AppConfig</code>: sealed class, private constructor, private static readonly instance, public static accessor. The extra <code>lock</code> is there because many threads share the one object and the internal list is not thread-safe.',
    checklist: ['Private constructor', 'Private static field holding the single instance', 'Public static property or method returning it (<code>Instance</code> / <code>getInstance()</code>)', 'Thread safety: eager static initialisation, or a <code>lock</code> around check-and-create', 'Mutable shared state (the list) protected when written', 'Client code uses <code>Logger.Instance.Log(...)</code>, never <code>new</code>'] },

  // ----------------------------------------------------------------- Factory
  { id: 'write-factory-notification', m: 'l5', kind: 'write', lang: 'C#', title: 'NotificationFactory (Factory Method)',
    prompt: 'An app sends notifications by Email, SMS or Push. Using <strong>Factory Method</strong> write: a product interface <code>INotification</code> with <code>Send(string)</code>, three concrete products, an abstract creator <code>NotificationFactory</code> with an abstract factory method, and one concrete creator per product. Show how the client uses it.',
    answer: `
public interface INotification { void Send(string message); }

public class EmailNotification : INotification
{
    public void Send(string message) => Console.WriteLine("Email: " + message);
}
public class SmsNotification : INotification
{
    public void Send(string message) => Console.WriteLine("SMS: " + message);
}
public class PushNotification : INotification
{
    public void Send(string message) => Console.WriteLine("Push: " + message);
}

public abstract class NotificationFactory
{
    public abstract INotification CreateNotification();   // the factory method

    public void Notify(string message)
    {
        INotification n = CreateNotification();
        n.Send(message);
    }
}
public class EmailFactory : NotificationFactory
{
    public override INotification CreateNotification() => new EmailNotification();
}
public class SmsFactory : NotificationFactory
{
    public override INotification CreateNotification() => new SmsNotification();
}
public class PushFactory : NotificationFactory
{
    public override INotification CreateNotification() => new PushNotification();
}

// Client
NotificationFactory factory = new SmsFactory();
factory.Notify("Your code is 1234");     // SMS: Your code is 1234`,
    why: 'The creator declares the factory method and the shared logic (<code>Notify</code>); each subclass decides <em>which</em> concrete product to instantiate. The client only knows <code>NotificationFactory</code> and <code>INotification</code>, never <code>new SmsNotification()</code>. Adding Slack means a new product + a new creator, with <strong>no edits</strong> to existing classes (Open/Closed Principle).',
    checklist: ['Common product interface', 'Concrete products implement the interface', 'Abstract creator with an abstract method returning the <strong>interface</strong> type', 'Concrete creators override it with <code>new ConcreteProduct()</code>', 'Client works through the creator / interface only', 'Mentions or shows that new types need no change to existing code'] },

  { id: 'write-factory-airplane', m: 'lab5', kind: 'write', lang: 'C#', title: 'Add Airplane to Logistics',
    prompt: `The logistics company already has this Factory Method design. Management wants <strong>air delivery</strong> ("Deliver by air in a crate."). Write only the new code, without modifying any existing class, and show the client call.
<pre class="code">public interface ITransport { void Deliver(); }
public class Truck : ITransport { /* Deliver by land in a box. */ }
public class Ship  : ITransport { /* Deliver by sea in a container. */ }
public abstract class Logistics {
    public abstract ITransport CreateTransport();
    public void PlanDelivery() { CreateTransport().Deliver(); }
}
public class RoadLogistics : Logistics { /* returns new Truck() */ }
public class SeaLogistics  : Logistics { /* returns new Ship() */ }</pre>`,
    answer: `
public class Airplane : ITransport
{
    public void Deliver() => Console.WriteLine("Deliver by air in a crate.");
}

public class AirLogistics : Logistics
{
    public override ITransport CreateTransport() => new Airplane();
}

// Client
Logistics logistics = new AirLogistics();
logistics.PlanDelivery();     // Deliver by air in a crate.`,
    why: 'Two new classes and nothing else: a concrete product (<code>Airplane</code>) and a concrete creator (<code>AirLogistics</code>). <code>Logistics</code>, <code>RoadLogistics</code>, <code>SeaLogistics</code> and the client logic stay untouched, which is exactly what a Simple Factory could not give you (you would have to edit its if/else).',
    checklist: ['<code>Airplane</code> implements <code>ITransport</code>', '<code>AirLogistics</code> extends <code>Logistics</code> and overrides <code>CreateTransport()</code>', 'Returns <code>new Airplane()</code> typed as <code>ITransport</code>', 'No existing class edited (OCP)'] },

  { id: 'fix-simple-factory-ocp', m: 'lab5', kind: 'fix', lang: 'C#', title: 'Simple Factory breaks OCP',
    prompt: 'Adding <code>Airplane</code> to this Simple Factory forces you to edit the class itself, violating the Open/Closed Principle. Click the lines that must be changed every time a new transport appears, then see the Factory Method refactoring.',
    code: `
public static class TransportFactory
{
    public static ITransport CreateTransport(string type)
    {
        if (type == "road") return new Truck();
        else if (type == "sea") return new Ship();
        else throw new ArgumentException("Invalid transport type");
    }
}`,
    bugLines: [5, 6],
    answer: `
public abstract class Logistics
{
    public abstract ITransport CreateTransport();
    public void PlanDelivery() { CreateTransport().Deliver(); }
}
public class RoadLogistics : Logistics
{
    public override ITransport CreateTransport() => new Truck();
}
public class SeaLogistics : Logistics
{
    public override ITransport CreateTransport() => new Ship();
}
// New transport = new subclass, existing code untouched.`,
    why: `<p>The <code>if / else if</code> chain (lines 5 and 6) is the problem: each new transport adds another branch, so the factory is <strong>open for modification</strong>. The lecture says exactly this: Simple Factory is fine for small systems or types that rarely change.</p><p>Factory Method moves the decision into subclasses, so extending means adding classes, not editing old ones.</p>` },

  { id: 'fix-factory-client', m: 'l5', kind: 'fix', lang: 'C#', title: 'Factory Method that still says new',
    prompt: 'Assume <code>ITransport</code>, <code>Truck</code> and <code>Ship</code> exist. This Factory Method is wrongly written in two places.',
    code: `
public abstract class Logistics
{
    public abstract Truck CreateTransport();
    public void PlanDelivery()
    {
        ITransport t = new Truck();
        t.Deliver();
    }
}
public class SeaLogistics : Logistics
{
    public override ITransport CreateTransport() => new Ship();
}`,
    bugLines: [3, 6],
    answer: `
public abstract class Logistics
{
    public abstract ITransport CreateTransport();
    public void PlanDelivery()
    {
        ITransport t = CreateTransport();
        t.Deliver();
    }
}
public class SeaLogistics : Logistics
{
    public override ITransport CreateTransport() => new Ship();
}`,
    why: `<ul><li><strong>Line 3:</strong> the factory method returns the <em>concrete</em> <code>Truck</code>. It must return the <strong>product interface</strong> <code>ITransport</code>, otherwise <code>SeaLogistics</code> cannot return a <code>Ship</code> (compile error) and the creator is tied to one product.</li><li><strong>Line 6:</strong> <code>new Truck()</code> inside the creator defeats the pattern. The creator must call its own <code>CreateTransport()</code> and let the subclass decide.</li></ul>` },

  { id: 'trace-factory-1', m: 'lab5', kind: 'trace', lang: 'C#', title: 'Which transport is made?',
    prompt: 'Assume <code>Truck.Deliver()</code> prints <code>Deliver by land in a box.</code> and <code>Ship.Deliver()</code> prints <code>Deliver by sea in a container.</code> (both with <code>WriteLine</code>). What is printed?',
    code: `
public abstract class Logistics
{
    public abstract ITransport CreateTransport();
    public void PlanDelivery()
    {
        Console.Write("Plan: ");
        CreateTransport().Deliver();
    }
}
public class RoadLogistics : Logistics
{
    public override ITransport CreateTransport() { return new Truck(); }
}
public class SeaLogistics : Logistics
{
    public override ITransport CreateTransport() { return new Ship(); }
}
// in Main:
Logistics l = new SeaLogistics();
l.PlanDelivery();
l = new RoadLogistics();
l.PlanDelivery();
new RoadLogistics().CreateTransport().Deliver();`,
    answer: `
Plan: Deliver by sea in a container.
Plan: Deliver by land in a box.
Deliver by land in a box.`,
    why: 'The variable type is always <code>Logistics</code>, but the <em>runtime</em> type decides which <code>CreateTransport()</code> runs (polymorphism). First call: <code>SeaLogistics</code> makes a <code>Ship</code>. After reassignment: <code>RoadLogistics</code> makes a <code>Truck</code>. The last line skips <code>PlanDelivery()</code>, so there is no <code>Plan: </code> prefix.' },

  { id: 'fix-factory-java', m: 'l5', kind: 'fix', lang: 'Java', title: 'Simple Factory in Java',
    prompt: 'This Java Simple Factory receives the type as text read from a file. It has three problems, one on each of the lines you should click.',
    code: `
class TransportFactory {
    static Transport create(String type) {
        if (type == "road") return new Truck();
        if (type == "sea") return new Ship();
        return null;
    }
}`,
    bugLines: [3, 4, 5],
    answer: `
class TransportFactory {
    static Transport create(String type) {
        if (type.equals("road")) return new Truck();
        if (type.equals("sea")) return new Ship();
        throw new IllegalArgumentException("Invalid transport type: " + type);
    }
}`,
    why: `<ul><li><strong>Lines 3 and 4:</strong> in Java <code>==</code> compares <em>references</em>, not text. A string read at runtime is a different object from the literal <code>"road"</code>, so the test fails. Use <code>.equals()</code>.</li><li><strong>Line 5:</strong> returning <code>null</code> for an unknown type pushes a <code>NullPointerException</code> onto the client later. Fail fast: throw <code>IllegalArgumentException</code> (the lecture's version throws <code>ArgumentException</code> in C#).</li></ul>` },

  // ----------------------------------------------------------- FP (Topics 3 & 4)
  { id: 'fix-impure-1', m: 'l3', kind: 'fix', lang: 'JavaScript', title: 'Impure function',
    prompt: 'This function should be <strong>pure</strong>. Find the two lines that make it impure, then rewrite it.',
    code: `
let total = 0;
function addToTotal(x) {
  total += x;
  console.log("added " + x);
  return total;
}`,
    bugLines: [3, 4],
    answer: `
const addToTotal = (total, x) => total + x;

let t = addToTotal(0, 5);   // 5
t = addToTotal(t, 3);       // 8`,
    why: `<ul><li><strong>Line 3:</strong> it <em>mutates a global</em> (<code>total</code>). The result depends on hidden state, so the same input <code>addToTotal(5)</code> gives different outputs on different calls. That breaks referential transparency.</li><li><strong>Line 4:</strong> <code>console.log</code> is an observable <strong>side effect</strong> (I/O).</li></ul><p>Pure version: everything it needs comes in as arguments, the only output is the return value.</p>` },

  { id: 'fix-mutation-1', m: 'lab3', kind: 'fix', lang: 'JavaScript', title: 'Mutating the input array',
    prompt: 'The caller\'s array must stay unchanged. Which two lines mutate it? Fix them immutably.',
    code: `
function addAndSort(list, x) {
  list.push(x);
  return list.sort((a, b) => a - b);
}
const nums = [3, 1];
const sorted = addAndSort(nums, 2);
console.log(nums);`,
    bugLines: [2, 3],
    answer: `
function addAndSort(list, x) {
  return [...list, x].sort((a, b) => a - b);
}
const nums = [3, 1];
const sorted = addAndSort(nums, 2);
console.log(nums);   // [ 3, 1 ]  (unchanged)`,
    why: `<p><code>push</code> and <code>sort</code> both change the array they are called on. Lab rule: "don't mutate, return new". <code>[...list, x]</code> builds a <strong>new</strong> array, and sorting that copy leaves <code>nums</code> alone. Original code would print <code>[ 1, 2, 3 ]</code> for <code>nums</code>.</p>` },

  { id: 'fix-reduce-1', m: 'lab3', kind: 'fix', lang: 'JavaScript', title: 'reduce without an initial value',
    prompt: 'Both helpers misbehave: one throws on an empty array, the other returns garbage. Click the two lines.',
    code: `
const sum = nums => nums.reduce((acc, x) => acc + x);
const maxLen = words => words.reduce((m, w) => Math.max(m, w.length));

console.log(sum([]));
console.log(maxLen(["aa", "bbb"]));`,
    bugLines: [1, 2],
    answer: `
const sum = nums => nums.reduce((acc, x) => acc + x, 0);
const maxLen = words => words.reduce((m, w) => Math.max(m, w.length), 0);

console.log(sum([]));                 // 0
console.log(maxLen(["aa", "bbb"]));   // 3`,
    why: `<p>Without an initial value <code>reduce</code> uses the first element as the accumulator. On an empty array that throws <code>TypeError: Reduce of empty array with no initial value</code>. In <code>maxLen</code> the accumulator becomes the <em>string</em> <code>"aa"</code>, so <code>Math.max("aa", 3)</code> is <code>NaN</code>. Always pass the initial value (<code>0</code> here).</p>` },

  { id: 'fix-recursion-1', m: 'l3', kind: 'fix', lang: 'JavaScript', title: 'Recursion base cases',
    prompt: 'Each function recurses forever for some input. Find the faulty line in each.',
    code: `
function factorial(n) {
  if (n === 1) return 1;
  return n * factorial(n - 1);
}
function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n);
}`,
    bugLines: [2, 7],
    answer: `
function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}
function sumTo(n) {
  if (n === 0) return 0;
  return n + sumTo(n - 1);
}`,
    why: `<ul><li><strong>Line 2:</strong> <code>factorial(0)</code> never hits <code>n === 1</code>, goes to -1, -2, ... and overflows the stack. Make the base case cover <code>0</code> too (<code>n &lt;= 1</code>).</li><li><strong>Line 7:</strong> the recursive call passes the <em>same</em> <code>n</code>, so the problem never gets smaller. Each recursive call must move toward the base case: <code>sumTo(n - 1)</code>.</li></ul>` },

  { id: 'trace-compose-1', m: 'l3', kind: 'trace', lang: 'JavaScript', title: 'compose order',
    prompt: 'What are the three lines printed?',
    code: `
const compose = (f, g) => x => f(g(x));
const double = x => x * 2;
const addOne = x => x + 1;

console.log(compose(double, addOne)(5));
console.log(compose(addOne, double)(5));
console.log(compose(double, compose(addOne, double))(3));`,
    answer: `
12
11
14`,
    why: '<code>compose(f, g)</code> runs <strong>g first, then f</strong>. (1) <code>addOne(5) = 6</code>, then <code>double</code> gives 12. (2) <code>double(5) = 10</code>, then <code>addOne</code> gives 11. (3) inner function is <code>addOne(double(x))</code>; for 3: <code>double(3)=6</code>, <code>addOne=7</code>, outer <code>double=14</code>.' },

  { id: 'trace-mfr-1', m: 'l3', kind: 'trace', lang: 'JavaScript', title: 'filter, map, reduce chain',
    prompt: 'What is printed by the three <code>console.log</code> calls?',
    code: `
const items = [
  { n: "pen",  p: 3,  q: 4 },
  { n: "book", p: 20, q: 1 },
  { n: "bag",  p: 50, q: 0 },
  { n: "ink",  p: 5,  q: 2 },
];
const r = items.filter(i => i.q > 0).map(i => i.p * i.q).reduce((a, x) => a + x, 0);
console.log(r);
console.log(items.map(i => i.n.toUpperCase()).filter(n => n.length === 3));
console.log(items.length);`,
    answer: `
42
[ 'PEN', 'BAG', 'INK' ]
4`,
    why: 'Chain 1: filter keeps pen, book, ink (bag has q 0); map gives [12, 20, 10]; reduce sums to 42. Chain 2: map uppercases all four names, filter keeps names of length 3 (BOOK is dropped). The original array is untouched, so length is still 4 (none of map / filter / reduce mutate).' },

  { id: 'trace-bind-1', m: 'l4', kind: 'trace', lang: 'JavaScript', title: 'bind fills from the left',
    prompt: 'What is printed?',
    code: `
const sub = (a, b, c) => a - b - c;
const f = sub.bind(null, 10);
const g = f.bind(null, 3);
console.log(f(2, 1));
console.log(g(1));
const h = sub.bind(null, 1, 2, 3);
console.log(h(100));`,
    answer: `
7
6
-4`,
    why: '<code>bind(null, args...)</code> pre-fills arguments <strong>from the left</strong> (the first <code>null</code> is the <code>this</code> value). <code>f(2,1) = sub(10,2,1) = 7</code>. <code>g</code> fixes 10 and 3, so <code>g(1) = sub(10,3,1) = 6</code>. <code>h</code> has all three filled; the extra <code>100</code> is ignored: <code>1-2-3 = -4</code>.' },

  { id: 'write-curry-1', m: 'lab4', kind: 'write', lang: 'JavaScript', title: 'Curried discount',
    prompt: 'Write a <strong>curried</strong> function <code>applyDiscount(pct)(price)</code> that returns the price after a percentage discount. Use it to create <code>discount25</code>. Then show the same partial application using <code>bind</code> on a normal two-argument function.',
    answer: `
// curried: one argument per call
const applyDiscount = pct => price => price - price * pct / 100;
const discount25 = applyDiscount(25);
console.log(discount25(200));          // 150
console.log(applyDiscount(10)(50));    // 45

// partial application with bind
const discountPlain = (pct, price) => price - price * pct / 100;
const discount25b = discountPlain.bind(null, 25);
console.log(discount25b(200));         // 150`,
    why: 'Currying turns <code>f(a, b)</code> into <code>f(a)(b)</code>: each call takes one argument and returns the next function. Partial application fixes some arguments of a normal function (<code>bind(null, 25)</code> fills <code>pct</code>, the leftmost one) and returns a function awaiting the rest.',
    checklist: ['Arrow chain <code>pct => price => ...</code> (or nested <code>function</code> returning a function)', 'Correct formula: <code>price - price * pct / 100</code>', 'Specialised function created by calling with one argument', '<code>bind(null, 25)</code>: first arg is <code>this</code>, values fill from the left'] },

  { id: 'fix-switch-1', m: 'lab4', kind: 'fix', lang: 'JavaScript', title: 'switch fall-through',
    prompt: '<code>sizeName(1)</code> returns <code>"double"</code> instead of <code>"single"</code>. Which line causes it?',
    code: `
function sizeName(n) {
  let name;
  switch (n) {
    case 1: name = "single";
    case 2: name = "double";
      break;
    default: name = "many";
  }
  return name;
}`,
    bugLines: [4],
    answer: `
function sizeName(n) {
  let name;
  switch (n) {
    case 1: name = "single";
      break;
    case 2: name = "double";
      break;
    default: name = "many";
  }
  return name;
}`,
    why: 'Without <code>break</code> a <code>case</code> <strong>falls through</strong> into the next one. For <code>n = 1</code> the code sets <code>"single"</code>, then continues into <code>case 2</code> and overwrites it with <code>"double"</code>. Fall-through is only intentional when you stack empty cases (e.g. <code>case "Sat": case "Sun":</code>).' },

  { id: 'write-spec-1', m: 'lab4', kind: 'write', lang: 'JavaScript', title: 'Write the specification',
    prompt: 'Write a JSDoc comment with <strong>requires / effects / modifies</strong> for this function (describe the contract, not the code).',
    code: `
function safeDivide(a, b) {
  if (b === 0) throw new Error("Division by zero");
  return a / b;
}`,
    answer: `
/**
 * Divides a by b.
 *
 * requires: a and b are numbers
 * effects:  returns a / b;
 *           throws Error("Division by zero") if b is 0
 * modifies: nothing
 *
 * @param {number} a - the dividend
 * @param {number} b - the divisor
 * @returns {number} a / b
 * @throws {Error} if b is 0
 */`,
    why: 'A specification is a contract: <strong>requires</strong> is the precondition (caller\'s responsibility), <strong>effects</strong> is the postcondition (return value and exceptions, implementer\'s responsibility), <strong>modifies</strong> lists what may change (nothing: the function is pure). Note that here the behaviour for <code>b = 0</code> is specified (an exception), so it is part of <em>effects</em>, not a precondition. JSDoc tags: <code>@param</code>, <code>@returns</code>, <code>@throws</code>.',
    checklist: ['Precondition under <strong>requires</strong> (types, or alternatively "b is not 0" with matching effects)', 'Return value and the thrown exception under <strong>effects</strong>', '<strong>modifies: nothing</strong>', 'JSDoc tags <code>@param {type} name - description</code>, <code>@returns</code>, <code>@throws</code>', 'Describes behaviour, not implementation'] },

  // ------------------------------------------------------- Topic 2 / Lab 2
  { id: 'write-return-early-1', m: 'lab2', kind: 'write', lang: 'JavaScript', title: 'Flatten the arrow',
    prompt: 'Rewrite this arrow anti-pattern using <strong>Return Early</strong> (guard clauses). Behaviour must be identical.',
    code: `
function processOrder(order) {
  if (order !== null) {
    if (order.items.length > 0) {
      if (order.paid) {
        return "ship";
      } else {
        return "ask for payment";
      }
    } else {
      return "empty order";
    }
  } else {
    return "no order";
  }
}`,
    answer: `
function processOrder(order) {
  if (order === null) return "no order";
  if (order.items.length === 0) return "empty order";
  if (!order.paid) return "ask for payment";
  return "ship";
}`,
    why: 'Handle every invalid or special case first and leave the function immediately; the happy path stays at the left margin. Nesting depth drops from 3 to 0 and the unnecessary <code>else</code>s disappear. Note how each condition is <strong>inverted</strong> (<code>!== null</code> becomes <code>=== null</code>).',
    checklist: ['Conditions inverted correctly', 'Each guard returns immediately', 'No nested ifs, no unnecessary else', 'Happy path ("ship") last', 'Same four outcomes'] },

  { id: 'fix-else-1', m: 'lab2', kind: 'fix', lang: 'JavaScript', title: 'Unnecessary else',
    prompt: 'Click the lines that are code smells (an <code>else</code> that adds nothing, and a redundant way of returning a boolean).',
    code: `
function grade(score) {
  if (score >= 50) {
    return "pass";
  } else {
    return "fail";
  }
}
function isAdult(age) {
  if (age >= 18) { return true; } else { return false; }
}`,
    bugLines: [4, 9],
    answer: `
function grade(score) {
  if (score >= 50) {
    return "pass";
  }
  return "fail";
}
function isAdult(age) {
  return age >= 18;
}`,
    why: `<ul><li><strong>Line 4:</strong> the <code>if</code> branch already returns, so the <code>else</code> is unnecessary; drop it (that is Return Early).</li><li><strong>Line 9:</strong> <code>if (c) return true; else return false;</code> is just <code>return c;</code>.</li></ul>` },

  { id: 'write-args-1', m: 'lab2', kind: 'write', lang: 'JavaScript', title: 'Too many arguments',
    prompt: `Refactor this code smell: pass a single object instead of six positional arguments (and make <code>isAdmin</code> default to <code>false</code>). Update the call too.
<pre class="code">function createUser(name, email, age, city, country, isAdmin) { /* ... */ }
createUser("Sara", "s@x.com", 20, "Cairo", "Egypt", false);</pre>`,
    answer: `
function createUser({ name, email, age, city, country, isAdmin = false }) {
  return { name, email, age, city, country, isAdmin };
}

createUser({
  name: "Sara",
  email: "s@x.com",
  age: 20,
  city: "Cairo",
  country: "Egypt",
});`,
    why: 'With six positional arguments the caller must remember the order and it is easy to swap two strings (<code>city</code> and <code>country</code>) without any error. An object (destructured in the parameter list) makes the call self-documenting, order-independent, and lets you add optional fields with defaults.',
    checklist: ['One object parameter (destructuring or a plain object)', 'Default for <code>isAdmin</code>', 'Call site uses named properties', 'Mentions order/readability as the reason'] },

  { id: 'write-dry-1', m: 'lab2', kind: 'write', lang: 'JavaScript', title: 'Remove the code clones',
    prompt: `These two functions are clones with magic numbers. Apply <strong>DRY</strong>: one function and named constants.
<pre class="code">function orderTotalEgypt(price) { return price + price * 0.14 + 20; }
function orderTotalUAE(price)   { return price + price * 0.05 + 35; }</pre>`,
    answer: `
const EGYPT_TAX = 0.14, EGYPT_SHIPPING = 20;
const UAE_TAX = 0.05, UAE_SHIPPING = 35;

const orderTotal = (price, taxRate, shipping) => price + price * taxRate + shipping;

orderTotal(100, EGYPT_TAX, EGYPT_SHIPPING);   // 134
orderTotal(100, UAE_TAX, UAE_SHIPPING);       // 140`,
    why: 'Duplicated logic means every fix (say, adding a discount) must be made in several places and one will be forgotten. The shared formula lives once; the parts that differ become parameters. Replacing <code>0.14</code>, <code>20</code> etc. with <code>UPPER_SNAKE_CASE</code> constants also removes the magic numbers.',
    checklist: ['One function containing the formula once', 'Differences passed as parameters', 'Named constants (UPPER_SNAKE_CASE) instead of magic numbers', 'Results unchanged (134 and 140 for price 100)'] },

  { id: 'write-declarative-1', m: 'l2', kind: 'write', lang: 'JavaScript', title: 'Imperative to declarative',
    prompt: 'Rewrite the loop declaratively (no mutable <code>result</code>, no index) using <code>filter</code> and <code>map</code>.',
    code: `
const users = [
  { name: "ali", age: 17 },
  { name: "sara", age: 22 },
  { name: "omar", age: 30 },
];
const result = [];
for (let i = 0; i < users.length; i++) {
  if (users[i].age >= 18) {
    result.push(users[i].name.toUpperCase());
  }
}`,
    answer: `
const result = users
  .filter(u => u.age >= 18)
  .map(u => u.name.toUpperCase());
// [ 'SARA', 'OMAR' ]`,
    why: 'Imperative code says <em>how</em> (index, mutation, push); declarative code says <em>what</em>: keep the adults, then uppercase their names. <code>filter</code> selects, <code>map</code> transforms, and neither mutates <code>users</code>.',
    checklist: ['<code>filter</code> with the age condition', '<code>map</code> with <code>toUpperCase()</code>', 'Order: filter then map (works either way, but this is cheaper)', '<code>const</code>, no loop, no <code>push</code>'] },

  { id: 'write-failfast-1', m: 'lab2', kind: 'write', lang: 'JavaScript', title: 'Fail Fast withdraw',
    prompt: 'Rewrite <code>withdraw</code> so it <strong>fails fast</strong>: reject a non-positive amount and an amount larger than the balance immediately, with clear errors, instead of silently returning the old balance.',
    code: `
function withdraw(balance, amount) {
  let newBalance = balance;
  if (amount > 0) {
    if (amount <= balance) {
      newBalance = balance - amount;
    }
  }
  return newBalance;
}`,
    answer: `
function withdraw(balance, amount) {
  if (amount <= 0) throw new Error("Amount must be positive");
  if (amount > balance) throw new Error("Insufficient funds");
  return balance - amount;
}`,
    why: 'Fail Fast stops execution as soon as something invalid is detected, with a clear error, so bugs show up at their source instead of spreading silently. The original hides errors (the caller cannot tell a failed withdrawal from a zero one) and also forms an arrow. Guard clauses solve both.',
    checklist: ['Validation first, at the top', 'Throws (or otherwise clearly reports) for <code>amount &lt;= 0</code> and <code>amount &gt; balance</code>', 'Informative error messages', 'Normal result is a simple <code>balance - amount</code>, no nesting'] },

  // ------------------------------------------------------- Topic 1 / Lab 1
  { id: 'fix-test-wrong-1', m: 'lab1', kind: 'fix', lang: 'Java (JUnit 5)', title: 'Broken unit tests',
    prompt: 'The <code>Calculator</code> is correct (<code>add(2, 2) = 4</code>, <code>max(3, 7) = 7</code>, <code>subtract(5, 3) = 2</code>). All three tests are wrong. Click the faulty assertion lines.',
    code: `
class CalculatorTest {
    Calculator calc = new Calculator();

    @Test void addsTwoNumbers() {
        assertEquals(5, calc.add(2, 2));
    }
    @Test void maxReturnsLarger() {
        assertEquals(calc.max(3, 7), calc.max(3, 7));
    }
    @Test void subtractsNumbers() {
        assertEquals(2, calc.add(5, 3));
    }
}`,
    bugLines: [5, 8, 11],
    answer: `
class CalculatorTest {
    Calculator calc = new Calculator();

    @Test void addsTwoNumbers() {
        assertEquals(4, calc.add(2, 2));
    }
    @Test void maxReturnsLarger() {
        assertEquals(7, calc.max(3, 7));
    }
    @Test void subtractsNumbers() {
        assertEquals(2, calc.subtract(5, 3));
    }
}`,
    why: `<ul><li><strong>Line 5:</strong> wrong expected value: 2 + 2 is 4, so this test fails on correct code.</li><li><strong>Line 8:</strong> the actual value is compared with <em>itself</em>, so the test can never fail (a tautology). The expected value must be written independently: 7.</li><li><strong>Line 11:</strong> the test is named "subtracts" but calls <code>add</code>, so it tests the wrong method. Note <code>assertEquals(expected, actual)</code>: expected comes first.</li></ul>` },

  { id: 'write-unit-test-1', m: 'l1', kind: 'write', lang: 'Java (JUnit 5)', title: 'Write the unit tests',
    prompt: 'Write JUnit 5 functional unit tests for this method. Aim for typical values, both sides of the boundary, and the error case.',
    code: `
static String classify(int age) {
    if (age < 0) throw new IllegalArgumentException("negative age");
    return age >= 18 ? "adult" : "minor";
}`,
    answer: `
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class ClassifyTest {
    @Test void typicalMinor()      { assertEquals("minor", classify(10)); }
    @Test void typicalAdult()      { assertEquals("adult", classify(30)); }
    @Test void justBelowBoundary() { assertEquals("minor", classify(17)); }
    @Test void atBoundary()        { assertEquals("adult", classify(18)); }
    @Test void zeroIsMinor()       { assertEquals("minor", classify(0)); }
    @Test void negativeThrows() {
        assertThrows(IllegalArgumentException.class, () -> classify(-1));
    }
}`,
    why: 'A unit test checks one small unit in isolation: call it with known input and assert the expected output (<code>assertEquals(expected, actual)</code>). These are <strong>functional</strong> tests (they check what the method does, not how fast). Bugs hide at boundaries, so test 17 and 18 (the <code>&gt;=</code> mistake), 0, and the exception path.',
    checklist: ['<code>@Test</code> methods with descriptive names', 'Expected value first in <code>assertEquals</code>, written independently of the code', 'Both sides of the boundary (17 and 18)', 'Error case with <code>assertThrows</code>', 'Each test checks one behaviour'] },

  // ================================================================ FINAL additions
  // ---------------------------------------------------------------- Singleton (more)
  { id: 'fix-singleton-setter', m: 'l5', kind: 'fix', lang: 'C#', title: 'The Singleton that leaks',
    prompt: 'This <code>Session</code> should have exactly one instance, but client code can still swap it or create more (for example <code>class GuestSession : Session { }</code> compiles and can be <code>new</code>ed). Click the two leaking lines.',
    code: `
public class Session
{
    public static Session Instance { get; set; } = new Session();
    protected Session() { }
    public string User = "none";
}`,
    bugLines: [3, 4],
    answer: `
public sealed class Session
{
    public static Session Instance { get; } = new Session();
    private Session() { }
    public string User = "none";
}`,
    why: `<ul><li><strong>Line 3:</strong> the public <code>set</code> lets any client replace the shared object (or set it to <code>null</code>). The access point must be <strong>read only</strong>.</li><li><strong>Line 4:</strong> a <code>protected</code> constructor is open to subclasses, and a subclass can expose a public one, so more instances appear. Make it <code>private</code> (the lab also marks the class <code>sealed</code>).</li></ul>` },

  { id: 'fix-singleton-dcl', m: 'l5', kind: 'fix', lang: 'C#', title: 'Double-checked locking done wrong',
    prompt: 'Someone tried double-checked locking. Two threads can still create two pools. Click the line where the <strong>lock</strong> is useless, and the line that creates the object <strong>without checking again</strong>.',
    code: `
public sealed class ConnectionPool
{
    private static ConnectionPool instance;
    private static readonly object padlock = new object();
    private ConnectionPool() { }
    public static ConnectionPool GetInstance()
    {
        if (instance == null)
        {
            lock (new object())
            {
                instance = new ConnectionPool();
            }
        }
        return instance;
    }
}`,
    bugLines: [10, 12],
    answer: `
public sealed class ConnectionPool
{
    private static volatile ConnectionPool instance;
    private static readonly object padlock = new object();
    private ConnectionPool() { }
    public static ConnectionPool GetInstance()
    {
        if (instance == null)              // 1st check: skip the lock when ready
        {
            lock (padlock)                 // one shared lock object
            {
                if (instance == null)      // 2nd check: someone may have been first
                    instance = new ConnectionPool();
            }
        }
        return instance;
    }
}`,
    why: `<ul><li><strong>Line 10:</strong> <code>lock (new object())</code> gives every thread its <em>own</em> lock, so nobody waits for anybody. Lock on the single <code>static readonly</code> object.</li><li><strong>Line 12:</strong> two threads can both pass the outer check. After waiting for the lock, the second one must <strong>check again</strong>, otherwise it creates a second pool.</li></ul><p>(<code>volatile</code> is the customary extra safety for this idiom. Eager <code>static readonly</code> initialisation avoids all of it.)</p>` },

  { id: 'trace-singleton-interface', m: 'l5', kind: 'trace', lang: 'C#', title: 'Singleton vs static class',
    prompt: '(extra example) What is printed? Then say why a <code>static class Logger</code> could not be used with <code>Run</code>.',
    code: `
public interface ILogger { void Log(string m); }
public sealed class Logger : ILogger
{
    private static Logger instance;
    private int n;
    private Logger() { Console.WriteLine("created"); }
    public static Logger Instance => instance ??= new Logger();
    public void Log(string m) { Console.WriteLine(++n + ": " + m); }
}
public static class Program
{
    static void Run(ILogger log) { log.Log("run"); }
    public static void Main()
    {
        Console.WriteLine("start");
        Run(Logger.Instance);
        Logger.Instance.Log("end");
    }
}`,
    answer: `
start
created
1: run
2: end`,
    why: '<code>??=</code> creates the object only on first use, so <code>created</code> appears once, after <code>start</code>. Both calls hit the same object, so <code>n</code> goes 1 then 2. A Singleton is a real <strong>object</strong>: it can implement an interface, be passed as a parameter (and replaced by a fake in tests) and be created lazily. A <code>static class</code> has no instance and cannot implement an interface, so there is nothing to pass to <code>Run(ILogger)</code>.' },

  // ----------------------------------------------------------------- Factory (more)
  { id: 'fix-factory-virtual', m: 'l5', kind: 'fix', lang: 'C#', title: 'The creator that cannot be overridden',
    prompt: '<code>new SeaLogistics().PlanDelivery()</code> still delivers <strong>by land</strong>. Assume <code>ITransport</code>, <code>Truck</code> and <code>Ship</code> exist. Click the two lines to fix.',
    code: `
public class Logistics
{
    public ITransport CreateTransport() { return new Truck(); }
    public void PlanDelivery() { CreateTransport().Deliver(); }
}
public class SeaLogistics : Logistics
{
    public new ITransport CreateTransport() { return new Ship(); }
}`,
    bugLines: [3, 8],
    answer: `
public class Logistics
{
    public virtual ITransport CreateTransport() { return new Truck(); }
    public void PlanDelivery() { CreateTransport().Deliver(); }
}
public class SeaLogistics : Logistics
{
    public override ITransport CreateTransport() { return new Ship(); }
}`,
    why: `<ul><li><strong>Line 3:</strong> the factory method is not <code>virtual</code> (or <code>abstract</code>), so subclasses cannot redefine it.</li><li><strong>Line 8:</strong> <code>new</code> only <em>hides</em> the base method. <code>PlanDelivery()</code> lives in <code>Logistics</code>, so it keeps calling the base version and makes a <code>Truck</code>. It must be <code>override</code>.</li></ul><p>The lab's version goes further: <code>abstract class Logistics</code> with <code>abstract ITransport CreateTransport();</code>, so a creator that forgets to choose a product does not even compile.</p>` },

  { id: 'fix-factory-null', m: 'lab5', kind: 'fix', lang: 'C#', title: 'A factory that returns null',
    prompt: '(extra example) A typo in the payment type crashes later with <code>NullReferenceException</code>, far from the cause. Click the line responsible.',
    code: `
public static class PaymentFactory
{
    public static IPayment Create(string type)
    {
        switch (type.ToLower())
        {
            case "card": return new CardPayment();
            case "paypal": return new PayPalPayment();
            default: return null;
        }
    }
}`,
    bugLines: [9],
    answer: `
public static class PaymentFactory
{
    public static IPayment Create(string type)
    {
        switch (type.ToLower())
        {
            case "card": return new CardPayment();
            case "paypal": return new PayPalPayment();
            default: throw new ArgumentException("Invalid payment type: " + type);
        }
    }
}`,
    why: '<code>return null</code> hands the problem to every caller, who must remember to check. <strong>Fail fast</strong>: throw at the point of the mistake, with the bad value in the message. The lab\'s <code>TransportFactory</code> does exactly this with <code>ArgumentException</code>.' },

  { id: 'trace-factory-dialog', m: 'l5', kind: 'trace', lang: 'C#', title: 'Which product does each creator make?',
    prompt: '(extra example) What is printed?',
    code: `
public interface IButton { string Paint(); }
public class WindowsButton : IButton { public string Paint() => "[ Windows button ]"; }
public class HtmlButton : IButton { public string Paint() => "<button>"; }

public abstract class Dialog
{
    protected abstract IButton CreateButton();
    protected virtual string Title => "Dialog";
    public void Render() => Console.WriteLine(Title + ": " + CreateButton().Paint());
}
public class WindowsDialog : Dialog
{
    protected override IButton CreateButton() => new WindowsButton();
}
public class WebDialog : Dialog
{
    protected override IButton CreateButton() => new HtmlButton();
    protected override string Title => "Web page";
}
public static class Program
{
    public static void Main()
    {
        Dialog[] dialogs = { new WebDialog(), new WindowsDialog(), new WebDialog() };
        foreach (Dialog d in dialogs) d.Render();
    }
}`,
    answer: `
Web page: <button>
Dialog: [ Windows button ]
Web page: <button>`,
    why: '<code>Render()</code> is written once in the abstract creator. The <strong>runtime type</strong> of each dialog decides which <code>CreateButton()</code> runs, so which concrete product is built. <code>WindowsDialog</code> does not override <code>Title</code>, so it inherits <code>Dialog</code>.' },

  { id: 'write-factory-convert', m: 'lab5', kind: 'write', lang: 'C#', title: 'Simple Factory to Factory Method',
    prompt: `(extra example) Refactor this Simple Factory into <strong>Factory Method</strong>, then show how a client exports a PDF.
<pre class="code">public static class ExporterFactory {
    public static IExporter Create(string type) {
        if (type == "pdf") return new PdfExporter();
        if (type == "csv") return new CsvExporter();
        throw new ArgumentException("Unknown type");
    }
}</pre>`,
    answer: `
public interface IExporter { void Export(string data); }
public class PdfExporter : IExporter
{
    public void Export(string data) => Console.WriteLine("PDF: " + data);
}
public class CsvExporter : IExporter
{
    public void Export(string data) => Console.WriteLine("CSV: " + data);
}

public abstract class ReportCreator
{
    public abstract IExporter CreateExporter();          // factory method
    public void Save(string data) => CreateExporter().Export(data);
}
public class PdfReportCreator : ReportCreator
{
    public override IExporter CreateExporter() => new PdfExporter();
}
public class CsvReportCreator : ReportCreator
{
    public override IExporter CreateExporter() => new CsvExporter();
}

// Client
ReportCreator creator = new PdfReportCreator();
creator.Save("Q4 sales");      // PDF: Q4 sales`,
    why: 'Each branch of the <code>if</code> chain becomes one concrete creator. The conditional disappears, and a new format is added with a new product and a new creator instead of editing the factory (<strong>Open/Closed</strong>). The price is more classes, which is why a Simple Factory is still fine when the types rarely change.',
    checklist: ['Product interface kept', 'Abstract creator with an abstract factory method returning the interface', 'One concrete creator per old <code>if</code> branch', 'No type string and no conditional left in the creator', 'Client depends on <code>ReportCreator</code>'] },

  { id: 'write-abstract-factory', m: 'lab6', kind: 'write', lang: 'C#', title: 'Abstract Factory for a UI family',
    prompt: 'A cross-platform app needs a <strong>matching</strong> <code>Button</code> and <code>Checkbox</code> for Windows and for Mac. Write it with <strong>Abstract Factory</strong>, including a client that never names a concrete class.',
    answer: `
public interface IButton { void Render(); }
public interface ICheckbox { void Render(); }

public class WinButton : IButton { public void Render() => Console.WriteLine("Windows button"); }
public class WinCheckbox : ICheckbox { public void Render() => Console.WriteLine("Windows checkbox"); }
public class MacButton : IButton { public void Render() => Console.WriteLine("Mac button"); }
public class MacCheckbox : ICheckbox { public void Render() => Console.WriteLine("Mac checkbox"); }

public interface IUIFactory
{
    IButton CreateButton();
    ICheckbox CreateCheckbox();
}
public class WinFactory : IUIFactory
{
    public IButton CreateButton() => new WinButton();
    public ICheckbox CreateCheckbox() => new WinCheckbox();
}
public class MacFactory : IUIFactory
{
    public IButton CreateButton() => new MacButton();
    public ICheckbox CreateCheckbox() => new MacCheckbox();
}

public class Screen
{
    private readonly IUIFactory factory;                  // composition
    public Screen(IUIFactory factory) { this.factory = factory; }
    public void Draw()
    {
        factory.CreateButton().Render();
        factory.CreateCheckbox().Render();
    }
}

// Program decides the family once
new Screen(new MacFactory()).Draw();`,
    why: 'Same structure as the lab\'s furniture shop (<code>IFurnitureFactory</code> with <code>CreateChair</code> and <code>CreateSofa</code>). One factory per <strong>family</strong>, one method per <strong>product</strong>, so you can never mix a Mac button with a Windows checkbox. Switching platform means passing another factory.',
    checklist: ['One interface per product', 'Concrete products for every family', 'Factory interface with one create method per product', 'One concrete factory per family', 'Client receives the factory interface and uses only interfaces'] },

  // ----------------------------------------------------------------- Observer
  { id: 'fix-observer-iterate', m: 'lab6', kind: 'fix', lang: 'C#', title: 'Unsubscribing while notifying',
    prompt: 'A <code>TrialSubscriber</code> calls <code>Unsubscribe(this)</code> inside its <code>Update</code>. The next upload throws <code>InvalidOperationException</code> and later subscribers are not notified. Click the line to change.',
    code: `
public class YouTubeChannel
{
    private List<IObserver> _subscribers = new List<IObserver>();
    public void Subscribe(IObserver o) { _subscribers.Add(o); }
    public void Unsubscribe(IObserver o) { _subscribers.Remove(o); }
    public void Notify(string title)
    {
        foreach (IObserver o in _subscribers)
            o.Update(title);
    }
}`,
    bugLines: [8],
    answer: `
public class YouTubeChannel
{
    private List<IObserver> _subscribers = new List<IObserver>();
    public void Subscribe(IObserver o) { _subscribers.Add(o); }
    public void Unsubscribe(IObserver o) { _subscribers.Remove(o); }
    public void Notify(string title)
    {
        foreach (IObserver o in _subscribers.ToList())   // loop over a copy
            o.Update(title);
    }
}`,
    why: 'A C# <code>foreach</code> throws if the list is modified during the loop. Iterate over a <strong>snapshot</strong> (<code>ToList()</code>, from <code>System.Linq</code>): observers may then join or leave at runtime (a stated feature of Observer) without breaking the current notification.' },

  { id: 'write-observer-weather', m: 'l5', kind: 'write', lang: 'C#', title: 'Weather station (Observer)',
    prompt: 'Write the <strong>Observer</strong> pattern for a <code>WeatherStation</code> that notifies a phone display and a web display whenever the temperature changes. Support subscribe and unsubscribe.',
    answer: `
using System.Collections.Generic;

public interface IObserver { void Update(int temperature); }

public class PhoneDisplay : IObserver
{
    public void Update(int t) => Console.WriteLine("Phone: " + t + " C");
}
public class WebDisplay : IObserver
{
    public void Update(int t) => Console.WriteLine("Web: " + t + " C");
}

public class WeatherStation                       // Subject (Publisher)
{
    private readonly List<IObserver> observers = new List<IObserver>();
    public void Subscribe(IObserver o) => observers.Add(o);
    public void Unsubscribe(IObserver o) => observers.Remove(o);

    public void SetTemperature(int t)             // state change
    {
        foreach (IObserver o in observers) o.Update(t);
    }
}

// Client
var station = new WeatherStation();
var phone = new PhoneDisplay();
station.Subscribe(phone);
station.Subscribe(new WebDisplay());
station.SetTemperature(30);    // Phone: 30 C, Web: 30 C
station.Unsubscribe(phone);
station.SetTemperature(25);    // Web: 25 C`,
    why: 'One-to-many dependency: the subject keeps a list typed by the <strong>interface</strong> and calls <code>Update</code> on each entry. It never knows the concrete displays (loose coupling), and observers can join or leave at runtime.',
    checklist: ['Observer interface with <code>Update</code>', 'At least two concrete observers', 'Subject holds a list of the interface type', '<code>Subscribe</code> and <code>Unsubscribe</code>', 'State change triggers a loop that notifies everyone'] },

  { id: 'trace-observer-order', m: 'lab6', kind: 'trace', lang: 'C#', title: 'Who gets notified?',
    prompt: 'The channel stores subscribers in a <code>List</code> and notifies them in list order. <code>Upload(t)</code> first prints <code>Uploaded t</code>. A <code>Subscriber</code> prints <code>Name got t</code>. What is the full output?',
    code: `
var channel = new Channel();
var ali = new Subscriber("Ali");
var sara = new Subscriber("Sara");
var omar = new Subscriber("Omar");

channel.Upload("V1");
channel.Subscribe(sara);
channel.Subscribe(ali);
channel.Upload("V2");
channel.Unsubscribe(sara);
channel.Subscribe(omar);
channel.Subscribe(sara);
channel.Upload("V3");`,
    answer: `
Uploaded V1
Uploaded V2
Sara got V2
Ali got V2
Uploaded V3
Ali got V3
Omar got V3
Sara got V3`,
    why: 'At V1 nobody is subscribed. Order follows <strong>subscription order</strong>, not the order the objects were created: Sara, then Ali. After Sara leaves and rejoins she is at the <strong>end</strong> of the list, behind Omar. Observers never receive videos uploaded before they subscribed.' },

  // ----------------------------------------------------------------- Strategy
  { id: 'write-strategy-payment', m: 'l5', kind: 'write', lang: 'C#', title: 'Payment strategies',
    prompt: 'A checkout must support card and cash payment, chosen <strong>at runtime</strong>, without <code>if</code> chains inside the checkout. Write it with <strong>Strategy</strong>.',
    answer: `
public interface IPaymentStrategy { void Pay(int amount); }

public class CardPayment : IPaymentStrategy
{
    public void Pay(int amount) => Console.WriteLine("Card: " + amount);
}
public class CashPayment : IPaymentStrategy
{
    public void Pay(int amount) => Console.WriteLine("Cash: " + amount);
}

public class Checkout                              // Context
{
    private IPaymentStrategy strategy;
    public Checkout(IPaymentStrategy strategy) { this.strategy = strategy; }
    public void SetStrategy(IPaymentStrategy s) { strategy = s; }
    public void Complete(int total) => strategy.Pay(total);
}

// Client
var checkout = new Checkout(new CardPayment());
checkout.Complete(200);                  // Card: 200
checkout.SetStrategy(new CashPayment());
checkout.Complete(50);                   // Cash: 50`,
    why: 'Strategy <strong>defines a family of algorithms, encapsulates each one, and makes them interchangeable</strong>. The context only knows the interface, so a new payment method is a new class and <code>Checkout</code> is not edited.',
    checklist: ['Strategy interface', 'One class per algorithm', 'Context holds the interface (injected or set)', 'Context delegates, with no type checks', 'Client can swap the strategy at runtime'] },

  { id: 'fix-strategy-hardcoded', m: 'l5', kind: 'fix', lang: 'C#', title: 'Strategy in name only',
    prompt: '<code>new Sorter(new QuickSort())</code> still bubble sorts. <code>ISortStrategy</code>, <code>BubbleSort</code> and <code>QuickSort</code> exist. Click the two lines that hard-code the algorithm.',
    code: `
public class Sorter
{
    private ISortStrategy strategy;
    public Sorter(ISortStrategy strategy) { this.strategy = new BubbleSort(); }
    public void Sort(int[] data)
    {
        new BubbleSort().Sort(data);
    }
}`,
    bugLines: [4, 7],
    answer: `
public class Sorter
{
    private ISortStrategy strategy;
    public Sorter(ISortStrategy strategy) { this.strategy = strategy; }
    public void Sort(int[] data)
    {
        strategy.Sort(data);
    }
}`,
    why: `<ul><li><strong>Line 4:</strong> the injected strategy is ignored and a concrete class is created instead.</li><li><strong>Line 7:</strong> the context calls a concrete algorithm directly. It must <strong>delegate</strong> to the stored interface so the algorithm can vary independently of the client.</li></ul>` },

  // ----------------------------------------------------------------- Adapter
  { id: 'write-adapter-xml', m: 'lab6', kind: 'write', lang: 'C#', title: 'XML app, JSON library',
    prompt: 'Your stock app calls <code>IAnalytics.Analyze(string xml)</code>. The third-party <code>JsonAnalytics</code> class only has <code>AnalyzeJson(string json)</code> and cannot be edited. Write the <strong>Adapter</strong> (assume <code>XmlToJson.Convert(xml)</code> exists).',
    answer: `
public interface IAnalytics                    // Target: what the client expects
{
    void Analyze(string xml);
}

public class AnalyticsAdapter : IAnalytics     // Adapter
{
    private readonly JsonAnalytics library;    // Adaptee, held by reference
    public AnalyticsAdapter(JsonAnalytics library) { this.library = library; }

    public void Analyze(string xml)
    {
        string json = XmlToJson.Convert(xml);  // translate
        library.AnalyzeJson(json);             // delegate
    }
}

// Client
IAnalytics analytics = new AnalyticsAdapter(new JsonAnalytics());
analytics.Analyze("<stock>GIU</stock>");`,
    why: 'The lab\'s recipe: implement the <strong>target interface</strong>, keep a <strong>reference to the adaptee</strong>, translate the data, then delegate the real work. Neither the client nor the library changes.',
    checklist: ['Adapter implements the target interface', 'Holds a reference to the adaptee', 'Converts XML to JSON', 'Delegates to <code>AnalyzeJson</code>', 'Library and client logic are not modified'] },

  { id: 'fix-adapter-side', m: 'lab6', kind: 'fix', lang: 'C#', title: 'Adapter on the wrong side',
    prompt: '(extra example) The client only accepts an <code>IPaymentProcessor</code> and pays in pounds. The old gateway wants piasters (1 pound = 100 piasters). Click the two wrong lines.',
    code: `
public interface IPaymentProcessor { void Pay(decimal pounds); }
public class LegacyGateway
{
    public void Send(int piasters) => Console.WriteLine("Sent " + piasters + " piasters");
}
public class GatewayAdapter : LegacyGateway
{
    public void Pay(decimal pounds) => Send((int)pounds);
}`,
    bugLines: [6, 8],
    answer: `
public interface IPaymentProcessor { void Pay(decimal pounds); }
public class LegacyGateway
{
    public void Send(int piasters) => Console.WriteLine("Sent " + piasters + " piasters");
}
public class GatewayAdapter : IPaymentProcessor
{
    private readonly LegacyGateway gateway = new LegacyGateway();
    public void Pay(decimal pounds) => gateway.Send((int)(pounds * 100));
}`,
    why: `<ul><li><strong>Line 6:</strong> the adapter inherits the <em>adaptee</em> and never implements the <em>target</em>, so it cannot be passed where an <code>IPaymentProcessor</code> is expected. Implement the target and hold the gateway as a field.</li><li><strong>Line 8:</strong> nothing is translated: pounds are sent as if they were piasters. Converting the data is the adapter's job.</li></ul>` },

  // ----------------------------------------------------------------- Decorator / Command / Builder
  { id: 'trace-decorator-coffee', m: 'l5', kind: 'trace', lang: 'C#', title: 'Wrapped coffee',
    prompt: '(extra example) What is printed?',
    code: `
public interface ICoffee { int Cost(); string Describe(); }
public class Espresso : ICoffee
{
    public int Cost() => 30;
    public string Describe() => "Espresso";
}
public class Milk : ICoffee
{
    private readonly ICoffee inner;
    public Milk(ICoffee inner) { this.inner = inner; }
    public int Cost() => inner.Cost() + 10;
    public string Describe() => inner.Describe() + " + Milk";
}
public class DoubleCup : ICoffee
{
    private readonly ICoffee inner;
    public DoubleCup(ICoffee inner) { this.inner = inner; }
    public int Cost() => inner.Cost() * 2;
    public string Describe() => "Double(" + inner.Describe() + ")";
}
public static class Program
{
    public static void Main()
    {
        ICoffee a = new DoubleCup(new Milk(new Espresso()));
        ICoffee b = new Milk(new DoubleCup(new Espresso()));
        Console.WriteLine(a.Describe() + " = " + a.Cost());
        Console.WriteLine(b.Describe() + " = " + b.Cost());
    }
}`,
    answer: `
Double(Espresso + Milk) = 80
Double(Espresso) + Milk = 70`,
    why: 'Each decorator <strong>wraps</strong> another <code>ICoffee</code>, asks it first, then adds its own behaviour. The wrapping order matters: (30 + 10) x 2 = 80, but 30 x 2 + 10 = 70.' },

  { id: 'write-command-remote', m: 'l5', kind: 'write', lang: 'C#', title: 'Remote control with undo',
    prompt: 'Using <strong>Command</strong>, write a remote control that can turn a <code>Light</code> on and off and <strong>undo</strong> the last presses, one at a time.',
    answer: `
using System.Collections.Generic;

public class Light                               // Receiver
{
    public void On() => Console.WriteLine("Light on");
    public void Off() => Console.WriteLine("Light off");
}

public interface ICommand { void Execute(); void Undo(); }

public class LightOnCommand : ICommand
{
    private readonly Light light;
    public LightOnCommand(Light light) { this.light = light; }
    public void Execute() => light.On();
    public void Undo() => light.Off();
}
public class LightOffCommand : ICommand
{
    private readonly Light light;
    public LightOffCommand(Light light) { this.light = light; }
    public void Execute() => light.Off();
    public void Undo() => light.On();
}

public class RemoteControl                       // Invoker
{
    private readonly Stack<ICommand> history = new Stack<ICommand>();
    public void Press(ICommand command)
    {
        command.Execute();
        history.Push(command);
    }
    public void Undo()
    {
        if (history.Count > 0) history.Pop().Undo();
    }
}

// Client
var light = new Light();
var remote = new RemoteControl();
remote.Press(new LightOnCommand(light));   // Light on
remote.Press(new LightOffCommand(light));  // Light off
remote.Undo();                             // Light on
remote.Undo();                             // Light off`,
    why: 'Command <strong>encapsulates a request as an object</strong>. The remote only knows <code>ICommand</code>, and because requests are objects they can be stored in a stack and reversed.',
    checklist: ['Command interface with <code>Execute</code> and <code>Undo</code>', 'Receiver does the real work', 'Concrete commands wrap the receiver', 'Invoker does not know the receiver', 'History stack, safe when empty'] },

  { id: 'fix-builder', m: 'l5', kind: 'fix', lang: 'C#', title: 'A broken Builder',
    prompt: '(extra example) <code>new PizzaBuilder().Size("L").Topping("olives").Cheese().Build()</code> should compile and return a large pizza with olives and cheese. Click the three wrong lines.',
    code: `
public class PizzaBuilder
{
    private readonly Pizza pizza = new Pizza();
    public PizzaBuilder Size(string s) { pizza.Size = s; return this; }
    public void Topping(string t) { pizza.Toppings.Add(t); }
    public PizzaBuilder Cheese() { pizza.Cheese = true; return new PizzaBuilder(); }
    public Pizza Build() => new Pizza();
}`,
    bugLines: [5, 6, 7],
    answer: `
public class PizzaBuilder
{
    private readonly Pizza pizza = new Pizza();
    public PizzaBuilder Size(string s) { pizza.Size = s; return this; }
    public PizzaBuilder Topping(string t) { pizza.Toppings.Add(t); return this; }
    public PizzaBuilder Cheese() { pizza.Cheese = true; return this; }
    public Pizza Build() => pizza;
}`,
    why: `<ul><li><strong>Line 5:</strong> returns <code>void</code>, so the chain cannot continue (compile error). Every step returns <code>this</code>.</li><li><strong>Line 6:</strong> returns a <em>new, empty</em> builder, so everything set so far is lost.</li><li><strong>Line 7:</strong> <code>Build()</code> returns a blank <code>Pizza</code> instead of the one that was configured.</li></ul>` },

  // ----------------------------------------------------------------- Layered design (L6)
  { id: 'fix-layers-ui-db', m: 'l6', kind: 'fix', lang: 'C#', title: 'The page that queries the database',
    prompt: 'This <strong>presentation layer</strong> class does work that belongs to lower layers. Click the two lines, then see the three-layer version.',
    code: `
public class ProductPage          // presentation layer
{
    private readonly ProductService service = new ProductService();
    public void Show(int id)
    {
        var p = Database.Query("SELECT * FROM Products WHERE Id = " + id);
        decimal total = p.Price * 1.14m;   // add 14% VAT
        Console.WriteLine(p.Name + ": " + total);
    }
}`,
    bugLines: [6, 7],
    answer: `
public class ProductRepository     // data access layer
{
    public Product FindById(int id) =>
        Database.Query("SELECT * FROM Products WHERE Id = @id", id);
}
public class ProductService        // business layer
{
    private readonly ProductRepository repo = new ProductRepository();
    public (string Name, decimal Total) GetPriced(int id)
    {
        Product p = repo.FindById(id);
        return (p.Name, p.Price * 1.14m);
    }
}
public class ProductPage           // presentation layer
{
    private readonly ProductService service = new ProductService();
    public void Show(int id)
    {
        var item = service.GetPriced(id);
        Console.WriteLine(item.Name + ": " + item.Total);
    }
}`,
    why: `<ul><li><strong>Line 6:</strong> SQL in the UI. Only the <strong>data access</strong> layer should talk to the database (the parameter also removes the string concatenation).</li><li><strong>Line 7:</strong> VAT is a <strong>business</strong> rule. In the UI it would be copied into every screen.</li></ul><p>Each layer calls only the one below: Presentation, Business, Data Access.</p>` },

  // ----------------------------------------------------------------- Design by Contract (L7)
  { id: 'write-dbc-account', m: 'l7', kind: 'write', lang: 'C#', title: 'BankAccount with a contract',
    prompt: 'Write a <code>BankAccount</code> with <code>Deposit</code> and <code>Withdraw</code>. Check the <strong>preconditions</strong>, the <strong>postconditions</strong> and the <strong>class invariant</strong> (balance is never negative).',
    answer: `
using System.Diagnostics;

public class BankAccount
{
    public decimal Balance { get; private set; }

    public BankAccount(decimal initial)
    {
        if (initial < 0) throw new ArgumentException("initial must be >= 0");
        Balance = initial;
        CheckInvariant();
    }

    public void Deposit(decimal amount)
    {
        CheckInvariant();
        if (amount <= 0) throw new ArgumentException("amount must be positive");       // pre
        decimal before = Balance;
        Balance += amount;
        Debug.Assert(Balance == before + amount);                                      // post
        CheckInvariant();
    }

    public void Withdraw(decimal amount)
    {
        CheckInvariant();
        if (amount <= 0) throw new ArgumentException("amount must be positive");       // pre
        if (amount > Balance) throw new InvalidOperationException("insufficient funds"); // pre
        decimal before = Balance;
        Balance -= amount;
        Debug.Assert(Balance == before - amount);                                      // post
        CheckInvariant();
    }

    private void CheckInvariant() => Debug.Assert(Balance >= 0);
}`,
    why: '<strong>Preconditions</strong> are checked on entry and raise an error: the caller broke the contract. <strong>Postconditions</strong> are checked at the end: a failure means the method has a bug. The <strong>class invariant</strong> must hold after construction and before and after every public method. A private setter stops outsiders from breaking it.',
    checklist: ['Preconditions first: positive amount, enough funds', 'Old balance saved so the postcondition can compare', 'Invariant <code>Balance &gt;= 0</code> checked in constructor and public methods', 'Balance cannot be set from outside', 'Says whose fault each violation is (caller or implementer)'] },

  { id: 'fix-dbc-precondition', m: 'l7', kind: 'fix', lang: 'C#', title: 'The missing precondition',
    prompt: 'Calling <code>Withdraw(500)</code> on a balance of 100 changes the object first and only then fails an assertion. A precondition is missing. Click the line <strong>before which</strong> it has to be checked.',
    code: `
public void Withdraw(decimal amount)
{
    if (amount <= 0) throw new ArgumentException("amount must be positive");
    decimal before = Balance;
    Balance -= amount;
    Debug.Assert(Balance == before - amount);   // postcondition
    Debug.Assert(Balance >= 0);                 // invariant
}`,
    bugLines: [5],
    answer: `
public void Withdraw(decimal amount)
{
    if (amount <= 0) throw new ArgumentException("amount must be positive");
    if (amount > Balance) throw new InvalidOperationException("insufficient funds");
    decimal before = Balance;
    Balance -= amount;
    Debug.Assert(Balance == before - amount);   // postcondition
    Debug.Assert(Balance >= 0);                 // invariant
}`,
    why: 'Line 5 mutates the state without knowing that <code>amount &lt;= Balance</code>. That is a <strong>precondition</strong>: the caller must satisfy it, and it has to be checked before anything changes. The invariant assertion at the end only reports the damage after it happened.' },

  // ----------------------------------------------------------------- Jest & Supertest (Lab 8)
  { id: 'fix-jest-toequal', m: 'lab8', kind: 'fix', lang: 'JavaScript (Jest)', title: 'toBe on objects and arrays',
    prompt: '<code>getUser()</code> returns <code>{ id: 1, name: "Menna" }</code> and <code>getIds()</code> returns <code>[1, 2]</code>. Both are correct, yet two tests fail. Click the failing assertions.',
    code: `
test("returns the user", () => {
  expect(getUser()).toBe({ id: 1, name: "Menna" });
});
test("returns the ids", () => {
  expect(getIds()).toBe([1, 2]);
});
test("counts the ids", () => {
  expect(getIds().length).toBe(2);
});`,
    bugLines: [2, 5],
    answer: `
test("returns the user", () => {
  expect(getUser()).toEqual({ id: 1, name: "Menna" });
});
test("returns the ids", () => {
  expect(getIds()).toEqual([1, 2]);
});
test("counts the ids", () => {
  expect(getIds().length).toBe(2);
});`,
    why: '<code>toBe</code> uses <code>Object.is</code>: two different objects with the same content are not the same reference. <code>toEqual</code> does <strong>deep equality</strong> for objects and arrays. Line 8 is fine because <code>length</code> is a number.' },

  { id: 'fix-jest-await', m: 'lab8', kind: 'fix', lang: 'JavaScript (Jest)', title: 'Supertest without await',
    prompt: '<code>GET /users</code> returns two users. The first test passes even when the status is wrong, and the second fails although the API works. Click the two lines.',
    code: `
it("responds with 200", () => {
  request(app).get("/users").expect(200);
});
it("returns two users", async () => {
  const response = request(app).get("/users");
  expect(response.body).toHaveLength(2);
});`,
    bugLines: [2, 5],
    answer: `
it("responds with 200", () => {
  return request(app).get("/users").expect(200);
});
it("returns two users", async () => {
  const response = await request(app).get("/users");
  expect(response.body).toHaveLength(2);
});`,
    why: `<ul><li><strong>Line 2:</strong> the request is neither returned nor awaited, so the test function ends at once and Jest passes it. Nothing ever checks the status (Supertest only sends the request when it is awaited, returned or ended). <code>return</code> it, or make the test <code>async</code> and <code>await</code>.</li><li><strong>Line 5:</strong> without <code>await</code>, <code>response</code> is the pending request object, so <code>response.body</code> is <code>undefined</code>.</li></ul>` },

  { id: 'write-jest-mock', m: 'lab8', kind: 'write', lang: 'JavaScript (Jest)', title: 'Mock getUsers',
    prompt: 'The route <code>GET /users</code> in <code>server.js</code> does <code>await getUsers()</code> (from <code>./getUsers</code>, which hits MongoDB) and answers 200 with the list, or 500 with <code>{ message: "Failed to retrieve users" }</code>. Write tests for <strong>both</strong> cases without a database.',
    answer: `
const request = require("supertest");
const app = require("./server");
const getUsers = require("./getUsers");

jest.mock("./getUsers");                       // replace the real module

describe("GET /users", () => {
  it("returns the users", async () => {
    getUsers.mockResolvedValue([{ id: 1, name: "Menna" }]);   // Arrange
    const response = await request(app).get("/users");        // Act
    expect(response.status).toBe(200);                        // Assert
    expect(response.body).toEqual([{ id: 1, name: "Menna" }]);
  });

  it("returns 500 when the database fails", async () => {
    getUsers.mockRejectedValue(new Error("Database error"));
    const response = await request(app).get("/users");
    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: "Failed to retrieve users" });
  });
});`,
    why: '<code>jest.mock("./getUsers")</code> swaps the module for a mock, so the route receives fake data you control: isolated, fast and able to force an error. Supertest calls the exported <code>app</code> without <code>app.listen()</code>.',
    checklist: ['<code>jest.mock</code> with the same path the route requires', '<code>mockResolvedValue</code> for success, <code>mockRejectedValue</code> for failure', '<code>async</code> tests that <code>await</code> the request', 'Status and body asserted (<code>toEqual</code> for objects)', 'Arrange, Act, Assert'] },

  // ----------------------------------------------------------------- Playwright (Lab 9)
  { id: 'fix-playwright-cart', m: 'lab9', kind: 'fix', lang: 'JavaScript (Playwright)', title: 'A flaky add-to-cart test',
    prompt: 'TC-02: add Combination Pliers to the cart. This spec is flaky and brittle. Click the four bad lines.',
    code: `
test('add pliers to the cart', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com/');
  await page.getByPlaceholder('Search').fill('Combination Pliers');
  page.getByRole('button', { name: 'Search' }).click();
  await page.locator('div:nth-child(2) > div > a:nth-child(1) h5').click();
  await page.waitForTimeout(3000);
  await page.locator('[data-test="add-to-cart"]').click();
  await page.locator('[data-test="nav-cart"]').click();
  expect(page.locator('[data-test="product-title"]')).toContainText('Combination Pliers');
});`,
    bugLines: [4, 5, 6, 9],
    answer: `
test('add pliers to the cart', async ({ page }) => {
  await page.goto('https://practicesoftwaretesting.com/');
  await page.getByPlaceholder('Search').fill('Combination Pliers');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.locator('[data-test="product-name"]')
    .filter({ hasText: 'Combination Pliers' }).first().click();
  await page.locator('[data-test="add-to-cart"]').click();
  await page.locator('[data-test="nav-cart"]').click();
  await expect(page.locator('[data-test="product-title"]'))
    .toContainText('Combination Pliers');
});`,
    why: `<ul><li><strong>Line 4:</strong> missing <code>await</code> on an action.</li><li><strong>Line 5:</strong> a CSS path tied to page layout breaks with any UI change. Use a user-facing or test-id locator.</li><li><strong>Line 6:</strong> a fixed wait is slow and still unreliable. Playwright <strong>auto-waits</strong> before actions.</li><li><strong>Line 9:</strong> the assertion is asynchronous: without <code>await</code> the test can end before it is checked.</li></ul>` },

  // ----------------------------------------------------------------- k6 (Lab 10)
  { id: 'fix-k6-options', m: 'lab10', kind: 'fix', lang: 'JavaScript (k6)', title: 'Load test stages and thresholds',
    prompt: 'Requirement: ramp up to 10 users in 30s, hold for 1 minute, ramp <strong>down to zero</strong> in 30s. The test must pass only if 95% of requests finish in under 500 ms and fewer than 1% fail. Click the two wrong lines.',
    code: `
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 10 },
    { duration: '30s', target: 10 },
  ],
  thresholds: {
    http_req_duration: ['p(95)>500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get('http://localhost:3000/users');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}`,
    bugLines: [8, 11],
    answer: `
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },   // ramp-up
    { duration: '1m', target: 10 },    // steady load
    { duration: '30s', target: 0 },    // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get('http://localhost:3000/users');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}`,
    why: `<ul><li><strong>Line 8:</strong> <code>target</code> is the number of virtual users to reach by the end of the stage. Ramp-down needs <code>target: 0</code>.</li><li><strong>Line 11:</strong> a threshold states what must be <em>true to pass</em>. <code>p(95)&gt;500</code> passes only when the system is slow. It must be <code>p(95)&lt;500</code>.</li></ul>` },
];
