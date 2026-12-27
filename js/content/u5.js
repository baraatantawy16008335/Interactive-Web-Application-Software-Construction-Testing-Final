import { K, T, W, terms, compare, steps, code, table } from './helpers.js';

// ---------------------------------------------------------------- code samples (RAW)
const SINGLETON_LAZY_CS = `
public class Singleton
{
    private static Singleton instance;        // 2. the one stored instance (static, own type)

    private Singleton() { }                    // 1. private constructor: no "new Singleton()" outside

    public static Singleton Instance           // 3. global access point
    {
        get {
            if (instance == null)              // 4. create on first use only (lazy)
                instance = new Singleton();
            return instance;
        }
    }
}
// Usage
Singleton singleton = Singleton.Instance;`;

const SINGLETON_LOCK_CS = `
public sealed class Singleton
{
    private static Singleton instance;
    private static readonly object padlock = new object();

    private Singleton() { }

    public static Singleton Instance
    {
        get {
            lock (padlock)                     // only one thread at a time passes this point
            {
                if (instance == null)
                    instance = new Singleton();
                return instance;
            }
        }
    }
}`;

const SINGLETON_EAGER_CS = `
public sealed class Logger
{
    private static readonly Logger instance = new Logger();   // created once, when the class is first used

    private Logger() { }

    public static Logger Instance => instance;

    public void Log(string msg) { Console.WriteLine("[LOG] " + msg); }
}
// Usage
Logger a = Logger.Instance;
Logger b = Logger.Instance;
Console.WriteLine(ReferenceEquals(a, b));   // True`;

const SINGLETON_LAZY_JAVA = `
public class Singleton {
    private static Singleton instance;                  // 2. static field of own type

    private Singleton() { }                              // 1. private constructor

    public static synchronized Singleton getInstance() { // 3. static accessor (synchronized = thread safe)
        if (instance == null)                            // 4. lazy creation
            instance = new Singleton();
        return instance;
    }
}
// Usage
Singleton s = Singleton.getInstance();`;

const SINGLETON_EAGER_JAVA = `
public final class AppConfig {
    private static final AppConfig INSTANCE = new AppConfig();   // eager, thread safe

    private AppConfig() { }

    public static AppConfig getInstance() { return INSTANCE; }

    public String theme = "Light";
}
// Usage
AppConfig c1 = AppConfig.getInstance();
AppConfig c2 = AppConfig.getInstance();
c1.theme = "Dark";
System.out.println(c2.theme);     // Dark
System.out.println(c1 == c2);     // true`;

const FM_CS = `
// Product
public interface IProduct
{ void Operation(); }

// ConcreteProduct
public class ConcreteProduct : IProduct
{
    public void Operation() { Console.WriteLine("ConcreteProduct.Operation"); }
}

// Creator
public abstract class Creator
{
    public abstract IProduct FactoryMethod();       // subclasses decide
    public void SomeOperation()
    {
        IProduct product = FactoryMethod();         // no concrete class named here
        product.Operation();
    }
}

// ConcreteCreator
public class ConcreteCreator : Creator
{
    public override IProduct FactoryMethod() { return new ConcreteProduct(); }
}

// Usage
Creator creator = new ConcreteCreator();
creator.SomeOperation();`;

const FM_JAVA = `
interface IProduct { void operation(); }

class ConcreteProduct implements IProduct {
    public void operation() { System.out.println("ConcreteProduct.operation"); }
}

abstract class Creator {
    public abstract IProduct factoryMethod();
    public void someOperation() {
        IProduct product = factoryMethod();
        product.operation();
    }
}

class ConcreteCreator extends Creator {
    @Override
    public IProduct factoryMethod() { return new ConcreteProduct(); }
}

// Usage
Creator creator = new ConcreteCreator();
creator.someOperation();`;

const LOGI_CS = `
// Product
interface ITransport { void Deliver(); }

// Concrete Products
class Truck : ITransport
{ public void Deliver() { Console.WriteLine("Deliver by land in a truck"); } }
class Ship : ITransport
{ public void Deliver() { Console.WriteLine("Deliver by sea in a ship"); } }

// Creator (the "factory")
abstract class Logistics
{
    public abstract ITransport CreateTransport();   // Factory Method
}

// Concrete Creators
class RoadLogistics : Logistics
{ public override ITransport CreateTransport() { return new Truck(); } }
class SeaLogistics : Logistics
{ public override ITransport CreateTransport() { return new Ship(); } }

// Client
Logistics logistics = new RoadLogistics();
ITransport transport = logistics.CreateTransport();
transport.Deliver();`;

const LOGI_JAVA = `
interface ITransport { void deliver(); }

class Truck implements ITransport {
    public void deliver() { System.out.println("Deliver by land in a truck"); }
}
class Ship implements ITransport {
    public void deliver() { System.out.println("Deliver by sea in a ship"); }
}

abstract class Logistics {
    public abstract ITransport createTransport();      // factory method
}
class RoadLogistics extends Logistics {
    @Override public ITransport createTransport() { return new Truck(); }
}
class SeaLogistics extends Logistics {
    @Override public ITransport createTransport() { return new Ship(); }
}

// Client
Logistics logistics = new RoadLogistics();
logistics.createTransport().deliver();`;

const AIR_CS = `
// Two NEW classes. Nothing else is edited.
class Airplane : ITransport
{
    public void Deliver() { Console.WriteLine("Deliver by air in a plane"); }
}
class AirLogistics : Logistics
{
    public override ITransport CreateTransport() { return new Airplane(); }
}

// Client
Logistics logistics = new AirLogistics();
logistics.CreateTransport().Deliver();`;

const SIMPLE_CS = `
public static class TransportFactory
{
    public static ITransport CreateTransport(string type)
    {
        if (type.ToLower() == "road")
            return new Truck();
        else if (type.ToLower() == "sea")
            return new Ship();
        // adding Airplane = editing THIS method (another else if)
        else
            throw new ArgumentException("Invalid transport type");
    }
}
// Client
ITransport transport = TransportFactory.CreateTransport("road");
transport.Deliver();      // Deliver by land in a truck`;

const NOSINGLE_CS = `
class AppConfig
{
    public string Theme = "Light";
}
AppConfig config1 = new AppConfig();
AppConfig config2 = new AppConfig();      // a second, independent object
config1.Theme = "Dark";
Console.WriteLine(config1.Theme);          // Dark
Console.WriteLine(config2.Theme);          // Light  (problem: two different configs)`;

const APPCONFIG_CS = `
sealed class AppConfig
{
    private static readonly AppConfig instance = new AppConfig();
    private AppConfig() { }
    public static AppConfig Instance => instance;
    public string Theme = "Light";
}
AppConfig c1 = AppConfig.Instance;
AppConfig c2 = AppConfig.Instance;
c1.Theme = "Dark";
Console.WriteLine(c2.Theme);                  // Dark
Console.WriteLine(ReferenceEquals(c1, c2));   // True`;

const BUILDER_CS = `
public class Product
{
    private string partA;
    private string partB;

    public void SetPartA(string partA) { this.partA = partA; }
    public void SetPartB(string partB) { this.partB = partB; }
    public void Show() { Console.WriteLine($"Part A: {partA}\\nPart B: {partB}"); }
}

public abstract class Builder
{
    public abstract void BuildPartA();
    public abstract void BuildPartB();
    public abstract Product GetResult();
}

public class ConcreteBuilder : Builder
{
    private Product product = new Product();
    public override void BuildPartA() { product.SetPartA("Part A"); }
    public override void BuildPartB() { product.SetPartB("Part B"); }
    public override Product GetResult() { return product; }
}

public class Director
{
    public void Construct(Builder builder)
    {
        builder.BuildPartA();
        builder.BuildPartB();
    }
}

// Usage:
Director director = new Director();
Builder builder = new ConcreteBuilder();
director.Construct(builder);
Product product = builder.GetResult();
product.Show();`;

const ADAPTER_CS = `
public class Target
{
    public virtual void Request() { Console.WriteLine("Target.Request"); }
}

public class Adaptee
{
    public void SpecificRequest() { Console.WriteLine("Adaptee.SpecificRequest"); }
}

public class Adapter : Target
{
    private Adaptee adaptee = new Adaptee();
    public override void Request() { adaptee.SpecificRequest(); }
}

// Usage:
Target target = new Adapter();
target.Request();`;

const DECORATOR_CS = `
public interface IComponent
{
    void Operation();
}

public class ConcreteComponent : IComponent
{
    public void Operation() { Console.WriteLine("ConcreteComponent.Operation"); }
}

public abstract class Decorator : IComponent
{
    protected IComponent component;
    public Decorator(IComponent component) { this.component = component; }
    public virtual void Operation() { component.Operation(); }
}

public class ConcreteDecorator : Decorator
{
    public ConcreteDecorator(IComponent component) : base(component) { }
    public override void Operation()
    {
        base.Operation();
        Console.WriteLine("ConcreteDecorator.Operation");
    }
}

// Usage:
IComponent component = new ConcreteComponent();
IComponent decorator = new ConcreteDecorator(component);
decorator.Operation();`;

const PROXY_CS = `
public interface ISubject
{
    void Request();
}

public class RealSubject : ISubject
{
    public void Request() { Console.WriteLine("RealSubject.Request"); }
}

public class Proxy : ISubject
{
    private RealSubject realSubject = new RealSubject();

    public void Request()
    {
        // Perform additional actions before delegating to the real subject
        Console.WriteLine("Proxy.Request");

        realSubject.Request();

        // Perform additional actions after the real subject has performed its operation
    }
}

// Usage:
ISubject subject = new Proxy();
subject.Request();`;

const PROXY_GUARD_CS = `
public class AdminOnlyProxy : ISubject
{
    private RealSubject realSubject;          // created only when really needed
    private readonly bool isAdmin;
    public AdminOnlyProxy(bool isAdmin) { this.isAdmin = isAdmin; }

    public void Request()
    {
        if (!isAdmin) { Console.WriteLine("Access denied"); return; }
        if (realSubject == null) realSubject = new RealSubject();
        realSubject.Request();
    }
}`;

const OBSERVER_CS = `
public interface IObserver
{
    void Update();
}

public class ConcreteObserver : IObserver
{
    public void Update() { Console.WriteLine("ConcreteObserver.Update"); }
}

public interface ISubject
{
    void Attach(IObserver observer);
    void Detach(IObserver observer);
    void Notify();
}

public class ConcreteSubject : ISubject
{
    private List<IObserver> observers = new List<IObserver>();

    public void Attach(IObserver observer) { observers.Add(observer); }
    public void Detach(IObserver observer) { observers.Remove(observer); }

    public void Notify()
    {
        foreach (IObserver observer in observers)
        {
            observer.Update();
        }
    }
}

// Usage:
ISubject subject = new ConcreteSubject();
IObserver observer = new ConcreteObserver();
subject.Attach(observer);
subject.Notify();`;

const STRATEGY_CS = `
public interface IStrategy
{
    void Execute();
}

public class ConcreteStrategyA : IStrategy
{
    public void Execute() { Console.WriteLine("ConcreteStrategyA.Execute"); }
}

public class ConcreteStrategyB : IStrategy
{
    public void Execute() { Console.WriteLine("ConcreteStrategyB.Execute"); }
}

public class Context
{
    private IStrategy strategy;
    public Context(IStrategy strategy) { this.strategy = strategy; }
    public void SetStrategy(IStrategy strategy) { this.strategy = strategy; }
    public void ExecuteStrategy() { strategy.Execute(); }
}

// Usage:
Context context = new Context(new ConcreteStrategyA());
context.ExecuteStrategy();

context.SetStrategy(new ConcreteStrategyB());
context.ExecuteStrategy();`;

const COMMAND_CS = `
public interface ICommand
{
    void Execute();
}

public class Receiver
{
    public void Action() { Console.WriteLine("Receiver.Action"); }
}

public class ConcreteCommand : ICommand
{
    private Receiver receiver;
    public ConcreteCommand(Receiver receiver) { this.receiver = receiver; }
    public void Execute() { receiver.Action(); }
}

public class Invoker
{
    private ICommand command;
    public void SetCommand(ICommand command) { this.command = command; }
    public void ExecuteCommand() { command.Execute(); }
}

// Usage:
Receiver receiver = new Receiver();
ICommand command = new ConcreteCommand(receiver);
Invoker invoker = new Invoker();
invoker.SetCommand(command);
invoker.ExecuteCommand();`;

const RECIPE_OBSERVER = `
interface IObserver { void Update(string news); }                 // Observer

class User : IObserver                                            // ConcreteObserver
{
    private readonly string name;
    public User(string name) { this.name = name; }
    public void Update(string news) { Console.WriteLine(name + ": " + news); }
}

class Shop                                                        // Subject
{
    private readonly List<IObserver> observers = new List<IObserver>();
    public void Subscribe(IObserver o)   { observers.Add(o); }
    public void Unsubscribe(IObserver o) { observers.Remove(o); }
    public void Notify(string news) { foreach (var o in observers) o.Update(news); }
}`;

const RECIPE_STRATEGY = `
interface IPayment { void Pay(int amount); }                      // Strategy

class Card : IPayment { public void Pay(int a) { Console.WriteLine("Card " + a); } }
class Cash : IPayment { public void Pay(int a) { Console.WriteLine("Cash " + a); } }

class Checkout                                                    // Context
{
    private IPayment payment;
    public Checkout(IPayment p)   { payment = p; }
    public void SetPayment(IPayment p) { payment = p; }           // swap at run time
    public void Confirm(int total)     { payment.Pay(total); }    // no if/else
}`;

const RECIPE_ADAPTER = `
interface ITemperature { double Celsius(); }                      // Target

class OldSensor { public double Fahrenheit() => 212; }            // Adaptee (cannot edit)

class SensorAdapter : ITemperature                                // Adapter
{
    private readonly OldSensor sensor;
    public SensorAdapter(OldSensor s) { sensor = s; }
    public double Celsius() => (sensor.Fahrenheit() - 32) * 5 / 9;   // translate
}

// Client
ITemperature t = new SensorAdapter(new OldSensor());
Console.WriteLine(t.Celsius());                                   // 100`;

const RECIPE_DECORATOR = `
interface ICoffee { int Cost(); }                                 // Component
class Espresso : ICoffee { public int Cost() => 30; }             // ConcreteComponent

abstract class AddOn : ICoffee                                    // Decorator: IS an ICoffee, HAS an ICoffee
{
    protected readonly ICoffee inner;
    protected AddOn(ICoffee c) { inner = c; }
    public virtual int Cost() => inner.Cost();
}
class Milk : AddOn                                                // ConcreteDecorator
{
    public Milk(ICoffee c) : base(c) { }
    public override int Cost() => base.Cost() + 10;
}

// Client
ICoffee order = new Milk(new Milk(new Espresso()));
Console.WriteLine(order.Cost());                                  // 50`;

const FACADE_CS = `
class VideoFile
{
    public string FileName { get; }
    public VideoFile(string filename) { FileName = filename; }
}
// Compression codec classes (subsystems)
class OggCompressionCodec { }
class MPEG4CompressionCodec { }

class CodecFactory
{
    public object Extract(VideoFile file)
    {
        Console.WriteLine("Extracting codec from " + file.FileName);
        return new object();
    }
}

class BitrateReader
{
    public static string Read(string filename, object codec)
    {
        Console.WriteLine("Reading file: " + filename);
        return "buffer";
    }
    public static string Convert(string buffer, object codec)
    {
        Console.WriteLine("Converting buffer to new format");
        return "converted file";
    }
}

// Facade: one simple method over the whole subsystem
class VideoConverter
{
    public string Convert(string filename, string format)
    {
        VideoFile file = new VideoFile(filename);
        object sourceCodec = new CodecFactory().Extract(file);

        object destinationCodec = format == "mp4"
            ? new MPEG4CompressionCodec()
            : new OggCompressionCodec();

        string buffer = BitrateReader.Read(filename, sourceCodec);
        string result = BitrateReader.Convert(buffer, destinationCodec);
        return result;
    }
}

// Client
class Application
{
    static void Main(string[] args)
    {
        VideoConverter converter = new VideoConverter();
        string mp4 = converter.Convert("funny-cats-video.ogg", "mp4");
        Console.WriteLine("Converted file: " + mp4);
    }
}`;

const FACADE_OUT = `
Extracting codec from funny-cats-video.ogg
Reading file: funny-cats-video.ogg
Converting buffer to new format
Converted file: converted file`;

const ITERATOR_CS = `
abstract class Iterator : IEnumerator                // using System.Collections;
{
    public abstract object Current { get; }
    public abstract bool MoveNext();
    public abstract void Reset();
}
interface IIterable { Iterator GetIterator(); }

class StringIterator : Iterator
{
    private readonly List<string> _collection;
    private int _position = -1;
    public StringIterator(List<string> collection) => _collection = collection;
    public override object Current => _collection[_position];
    public override bool MoveNext() { _position++; return _position < _collection.Count; }
    public override void Reset() => _position = -1;
}

class StringCollection : IIterable
{
    private List<string> _items = new List<string>();
    public void Add(string item) => _items.Add(item);
    public Iterator GetIterator() => new StringIterator(_items);
}

// Client
var collection = new StringCollection();
collection.Add("First");
collection.Add("Second");
collection.Add("Third");
var iterator = collection.GetIterator();
while (iterator.MoveNext())
    Console.WriteLine(iterator.Current);             // First, Second, Third`;

const AF_PRODUCTS_CS = `
// 1. Product interfaces
public interface IChair { void SitOn(); bool HasLegs(); }
public interface ISofa  { void LieOn(); bool HasLegs(); }

// 2. Concrete products
public class ModernChair : IChair
{
    public void SitOn() { Console.WriteLine("Sitting on a modern chair."); }
    public bool HasLegs() => true;
}
public class ModernSofa : ISofa
{
    public void LieOn() { Console.WriteLine("Lying on a modern sofa."); }
    public bool HasLegs() => true;
}
// The slide shows "..." for the Victorian bodies; filled in to match the expected output
public class VictorianChair : IChair
{
    public void SitOn() { Console.WriteLine("Sitting on a Victorian chair."); }
    public bool HasLegs() => true;
}
public class VictorianSofa : ISofa
{
    public void LieOn() { Console.WriteLine("Lying on a Victorian sofa."); }
    public bool HasLegs() => true;
}`;

const AF_FACTORY_CS = `
// 3. Abstract factory interface
public interface IFurnitureFactory
{
    IChair CreateChair();
    ISofa CreateSofa();
}

// 4. Concrete factories: one per family
public class ModernFurnitureFactory : IFurnitureFactory
{
    public IChair CreateChair() => new ModernChair();
    public ISofa CreateSofa() => new ModernSofa();
}
public class VictorianFurnitureFactory : IFurnitureFactory
{
    public IChair CreateChair() => new VictorianChair();
    public ISofa CreateSofa() => new VictorianSofa();
}

// 5. Client (HAS a factory: composition)
public class Client
{
    private IFurnitureFactory _furnitureFactory;

    public void SetFactory(IFurnitureFactory factory) { _furnitureFactory = factory; }

    public void CreateFurniture()
    {
        var chair = _furnitureFactory.CreateChair();
        chair.SitOn();
        var sofa = _furnitureFactory.CreateSofa();
        sofa.LieOn();
    }
}

// 6. Usage
public class Program
{
    public static void Main(string[] args)
    {
        Client client = new Client();
        client.SetFactory(new ModernFurnitureFactory());
        client.CreateFurniture();
        client.SetFactory(new VictorianFurnitureFactory());
        client.CreateFurniture();
    }
}`;

const AF_OUT = `
Sitting on a modern chair.
Lying on a modern sofa.
Sitting on a Victorian chair.
Lying on a Victorian sofa.`;

const BEFORE_ADAPTER_CS = `
// (extra example) Before: the app has XML, the library only understands JSON
AnalyticsService analytics = new AnalyticsService();
string xmlData = "<data>XML data</data>";

analytics.AnalyzeData(xmlData);        // compile error: no such method
analytics.AnalyzeDataJson(xmlData);    // compiles, but the library receives XML, not JSON`;

const XML_ADAPTER_CS = `
// The Target interface used by the client code
public interface ITarget
{
    void AnalyzeData(string xmlData);
}

// Service class (Adaptee): useful behaviour, incompatible interface
class AnalyticsService
{
    public void AnalyzeDataJson(string jsonData)
    {
        Console.WriteLine("Processing JSON Data: " + jsonData);
    }
}

// Adapter: makes the Adaptee compatible with the Target
class XmlToJsonAdapter : ITarget
{
    private AnalyticsService _analyticsService;

    public XmlToJsonAdapter(AnalyticsService analyticsService)
    {
        this._analyticsService = analyticsService;
    }

    public void AnalyzeData(string xmlData)
    {
        string jsonData = ConvertXmlToJson(xmlData);        // translate
        this._analyticsService.AnalyzeDataJson(jsonData);   // delegate
    }

    private string ConvertXmlToJson(string xmlData)
    {
        return "{ \\"data\\": \\"Converted from XML\\" }";      // simplified conversion
    }
}

// Client
class Program
{
    static void Main(string[] args)
    {
        AnalyticsService analyticsService = new AnalyticsService();
        ITarget target = new XmlToJsonAdapter(analyticsService);

        Console.WriteLine("Using adapter to process XML data.");
        string xmlData = "<data>XML data</data>";
        target.AnalyzeData(xmlData);
    }
}`;

const YT_CS = `
// 1. Observer interface
public interface IObserver { void Update(string videoTitle); }

// 2. Concrete observer
public class Subscriber : IObserver
{
    private string _name;
    public Subscriber(string name) { _name = name; }
    public void Update(string videoTitle)
    {
        Console.WriteLine($"{_name} notified: New video - {videoTitle}");
    }
}

// 3. Subject / Publisher
public class YouTubeChannel
{
    private List<IObserver> _subscribers = new List<IObserver>();

    public void Subscribe(IObserver observer)   { _subscribers.Add(observer); }
    public void Unsubscribe(IObserver observer) { _subscribers.Remove(observer); }

    public void Notify(string videoTitle)
    {
        foreach (IObserver observer in _subscribers)
        {
            observer.Update(videoTitle);
        }
    }

    public void UploadVideo(string videoTitle)
    {
        Console.WriteLine($"Channel uploaded: {videoTitle}");
        Notify(videoTitle);
    }
}

// 4. Client
public class Program
{
    public static void Main(string[] args)
    {
        YouTubeChannel channel = new YouTubeChannel();
        IObserver ali = new Subscriber("Ali");
        IObserver sara = new Subscriber("Sara");
        channel.Subscribe(ali);
        channel.Subscribe(sara);
        channel.UploadVideo("Observer Pattern Explained");
        channel.Unsubscribe(ali);
        channel.UploadVideo("Design Patterns in C#");
    }
}`;

const YT_OUT = `
Channel uploaded: Observer Pattern Explained
Ali notified: New video - Observer Pattern Explained
Sara notified: New video - Observer Pattern Explained
Channel uploaded: Design Patterns in C#
Sara notified: New video - Design Patterns in C#`;

// ---------------------------------------------------------------- LECTURE
const spot = (t) => `<div class="prose"><p><strong>Spot it in a question:</strong> ${t}</p></div>`;
const card = (cat, def, use) => `<div class="prose"><p><strong>Category:</strong> ${cat}. <strong>Lecture definition / intent:</strong> <em>${def}</em></p><p><strong>Use it when</strong> ${use}</p></div>`;

export const lecture = {
  id: 'l5', kind: 'lecture', num: 'L5', icon: 'blueprint',
  title: 'Design Patterns', navTitle: 'Design Patterns', mapLabel: 'Design patterns',
  short: 'Reusable solutions to common design problems: all the creational, structural and behavioral patterns of Topics 5 and 6, with Singleton and Factory in most depth.',
  goals: [
    'Define a design pattern, name the three categories and place every pattern in one.',
    'Write Singleton and Factory Method (main coding topics) and spot broken versions.',
    'Read the slide code of Builder, Adapter, Decorator, Proxy, Observer, Strategy and Command and name each role.',
    'Tell look-alike patterns apart (Adapter, Decorator, Proxy, Facade; Strategy, Command; Factory Method, Abstract Factory).',
    'Pick the right pattern for a real-life scenario and justify it.',
  ],
  sections: [
    {
      id: 'what-are-patterns', title: 'What a design pattern is',
      body: `<div class="prose">
<p><strong>Design patterns</strong> are <strong>reusable solutions to common problems</strong> that arise during software development. They give a structured approach to designing software and help improve <strong>code quality, maintainability and scalability</strong>.</p>
<ul>
<li>A pattern is a <strong>blueprint</strong> (a template), not ready-made code you copy. You adapt it to your problem.</li>
<li>It is <strong>language independent</strong>: the same idea works in C#, Java, Python. That is why the exam accepts any language.</li>
<li>Each pattern has its own purpose and usage scenario. Patterns can be combined and adapted.</li>
<li><strong>Why reuse?</strong> No reinventing the wheel, proven solutions are more reliable, development is faster, and it promotes best practices (lab).</li>
</ul></div>
${K('Almost every pattern is built from the same ingredients: an <strong>interface</strong>, classes that <strong>implement</strong> it, and a class that holds a <strong>reference to the interface</strong>. Learn the role names (Product, Creator, ...) because exam answers are marked on them.')}`,
    },
    {
      id: 'categories', title: 'The three categories',
      body: `<div class="prose"><p>The lecture groups patterns by <em>what problem they address</em>.</p></div>
${terms([
  ['hammer', 'Creational', 'Object <strong>creation mechanisms</strong>: create objects in a flexible and reusable way. Singleton, Factory Method, Builder.'],
  ['blocks', 'Structural', '<strong>Composition</strong> of classes and objects: relationships that form larger structures. Adapter, Decorator, Proxy.'],
  ['chats-circle', 'Behavioral', 'How objects <strong>communicate and interact</strong>. Observer, Strategy, Command.'],
])}
${table(['Pattern', 'Category', 'Lecture definition'], [
  ['Singleton', 'Creational', 'Ensures a class has only one instance and provides a global point of access to it.'],
  ['Factory Method', 'Creational', 'Defines an interface for creating objects but lets subclasses decide which class to instantiate.'],
  ['Builder', 'Creational', 'Separates the construction of complex objects from their representation, allowing the same construction process to create different representations.'],
  ['Adapter', 'Structural', 'Converts the interface of a class into another interface that clients expect.'],
  ['Decorator', 'Structural', 'Dynamically adds responsibilities to objects by wrapping them with additional behavior.'],
  ['Proxy', 'Structural', 'Provides a surrogate or placeholder for another object to control access to it.'],
  ['Observer', 'Behavioral', 'Defines a one-to-many dependency between objects, so that when one object changes state, all its dependents are notified and updated automatically.'],
  ['Strategy', 'Behavioral', 'Defines a family of algorithms, encapsulates each one, and makes them interchangeable. It lets the algorithm vary independently from clients that use it.'],
  ['Command', 'Behavioral', 'Encapsulates a request as an object, thereby allowing users to parameterize clients with queues, requests, and operations.'],
])}
${K('The labs add three more: <strong>Abstract Factory</strong> (creational, <a href="#/m/lab6">Lab 6</a>), <strong>Facade</strong> (structural, <a href="#/m/lab5">Lab 5</a>) and <strong>Iterator</strong> (behavioral, hidden slides in <a href="#/m/lab5">Lab 5</a>). Coding questions are mainly on <strong>Singleton and Factory</strong>, so those two get the most depth here.')}`,
    },
    {
      id: 'singleton', title: 'Singleton: intent and structure',
      body: `<div class="prose">
<p><strong>Intent:</strong> only <strong>one instance</strong> of a class, plus a <strong>global access point</strong> to it.</p>
<p><strong>Use it when</strong> several components must share the same object and one shared instance is genuinely required. Typical examples: <strong>application configuration, a logging service, a cache manager</strong>, a database connection manager (extra example).</p>
<p><strong>Without it</strong>, every <code>new</code> creates another independent object, so two parts of the app can hold different values:</p></div>
${code(NOSINGLE_CS, 'C# · lab 5 · the problem')}
<div class="prose"><h4>The 3 structural parts (+ the guard)</h4></div>
${steps([
  ['Private constructor', 'Prevents anyone outside from writing <code>new Singleton()</code>.'],
  ['Private static field of its own type', 'Stores the single instance. It is <code>static</code> so it belongs to the class, not to an object.'],
  ['Public static property or method', 'The global access point (<code>Instance</code> / <code>GetInstance()</code>). It is <code>static</code> so it can be called with no object.'],
  ['Creation rule', 'Lazy: create when the field is still <code>null</code>. Eager: create at declaration with <code>static readonly</code>.'],
])}
${code(SINGLETON_LAZY_CS, 'C# · lecture · lazy initialisation')}
${code(SINGLETON_LAZY_JAVA, 'Java · same idea')}
${W('u5Singleton')}
${T('The chicken-and-egg trap: if the accessor is <em>not</em> static and the constructor is private, nobody can ever get an object. Both the field and the accessor must be <code>static</code>.')}
<div class="prose"><p><strong>Spot it in a question:</strong> "only one", "shared / global", "configuration", "logger", "connection", or code with a private constructor and a static field of its own type.</p></div>`,
    },
    {
      id: 'singleton-threads', title: 'Singleton and threads: lazy, lock, eager',
      body: `<div class="prose">
<p>The <strong>lazy</strong> version from the lecture (<code>if (instance == null) instance = new Singleton();</code>) is <strong>not thread safe</strong>. If two threads call it at the same moment, both can see <code>null</code> before either has assigned, so <strong>each creates its own object</strong>. The "only one instance" promise is broken.</p>
<p>Watch the interleaving, then switch to the two fixes and replay.</p></div>
${W('u5Race')}
${compare(
  ['lock-key', 'Lazy + lock (thread safe)', ['Object is created on first use.', 'A <code>lock</code> makes threads queue; the second one then sees <code>instance != null</code>.', 'Cost: every call pays for the lock.', 'Java: <code>synchronized</code> on the method.']],
  ['lightning', 'Eager static readonly (thread safe)', ['Object is created once when the class is first used, by the runtime.', 'No null check, nothing to race on, simplest code.', 'This is the <strong>lab</strong> version.', 'Cost: created even if never used.']],
)}
${code(SINGLETON_LOCK_CS, 'C# · lazy + lock (extra, not on the slides)')}
${code(SINGLETON_EAGER_CS, 'C# · eager, the lab style')}
${code(SINGLETON_EAGER_JAVA, 'Java · eager')}
${K('Lab note: <em>"static initialisation provides thread-safe instance creation in C#."</em> If the question says "thread safe", use the eager <code>private static readonly ... = new ...()</code> version, or add a lock to the lazy one.')}
<div class="prose"><h4>Pitfalls (extra, general knowledge)</h4>
<ul>
<li><strong>Global state:</strong> any code can change the shared object, so bugs can appear far from their cause.</li>
<li><strong>Hard to test:</strong> tests share the same instance, so one test can leak state into the next, and you cannot easily swap in a fake.</li>
<li><strong>Overuse:</strong> use it only when one shared instance is <em>genuinely required</em> (lab wording). A <code>Student</code> or <code>Product</code> class must have many instances.</li>
</ul></div>`,
    },
    {
      id: 'singleton-bugs', title: 'Spot and fix a broken Singleton',
      body: `<div class="prose"><p>Exam questions often give a nearly correct Singleton and ask you to find the error. Check the four parts in order: <strong>constructor, field, accessor, creation rule</strong>.</p></div>
${W('u5SingletonBugs')}
${table(['Symptom in the code', 'What is wrong', 'Fix'], [
  ['<code>public Logger() { }</code>', 'Anyone can call <code>new</code>', 'Make the constructor <code>private</code>'],
  ['<code>private Logger instance;</code> (no static)', 'The field belongs to an object; a static accessor cannot reach it', 'Add <code>static</code>'],
  ['<code>public Logger GetInstance()</code> (no static)', 'You need an object to call it, but you cannot create one', 'Add <code>static</code> to the method'],
  ['<code>instance = new Logger();</code> with no <code>if</code>', 'A new object on every call', 'Guard with <code>if (instance == null)</code>'],
  ['Lazy check, two threads', 'Race: two objects', 'Add <code>lock</code> / <code>synchronized</code>, or go eager'],
])}
${T('<code>readonly</code> / <code>final</code> alone does not make a Singleton. A public constructor still lets callers build more objects. The private constructor is the core of the pattern.')}`,
    },
    {
      id: 'factory-method', title: 'Factory Method',
      body: `<div class="prose">
<p><strong>Intent:</strong> a <strong>Creator</strong> declares a factory method that returns a <strong>Product interface</strong>; <strong>subclasses decide</strong> which concrete class to instantiate. The client never calls <code>new ConcreteProduct()</code> directly.</p>
<p><strong>Use it when</strong> creation logic would otherwise be spread over the code (<code>new</code> everywhere), making it tightly coupled to concrete classes, and when <strong>new product types will be added later</strong>.</p></div>
${terms([
  ['package', 'Product', 'The interface (<code>IProduct</code>, <code>ITransport</code>). The only type the client knows.'],
  ['cube', 'ConcreteProduct', 'Implements Product (<code>Truck</code>, <code>Ship</code>).'],
  ['factory', 'Creator', 'Abstract class that declares the factory method and may use it in other operations.'],
  ['gear', 'ConcreteCreator', 'Subclass that overrides the factory method and returns one ConcreteProduct (<code>RoadLogistics</code>).'],
])}
${code(FM_CS, 'C# · lecture template')}
${code(FM_JAVA, 'Java · same template')}
${W('u5Roles')}
<div class="prose"><h4>How it follows the Open/Closed Principle</h4>
<p>OCP says software should be <strong>open for extension, closed for modification</strong>. To support a new product you <strong>add</strong> a new ConcreteProduct and a new ConcreteCreator. The Product interface, the Creator and the existing creators and products are <strong>not touched</strong>. The client works through the Creator, so it does not change either.</p></div>
${K('<strong>Spot it:</strong> an <em>abstract method that returns an interface type</em>, and several subclasses that each override it with <code>return new X()</code>. The Creator\'s own method (<code>SomeOperation</code>) calls the factory method and uses the result through the interface, with no concrete class named.')}
${T('Do not confuse Factory Method with a static <code>if/else</code> factory method that picks a class from a string. That is the <strong>Simple Factory</strong> (Lab 5 section). It centralises creation but must be edited for each new type, so it violates OCP.')}`,
    },
    {
      id: 'builder', title: 'Builder',
      body: `${card('Creational', 'Separates the construction of complex objects from their representation, allowing the same construction process to create different representations.', 'an object is assembled from several parts in steps, and the same steps should be able to produce different versions (extra examples: a meal order, a computer configuration, a report with header, body and footer).')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Product', '<code>Product</code>', 'The complex object (part A, part B).'],
  ['Builder', '<code>abstract class Builder</code>', 'Declares the building steps and <code>GetResult()</code>.'],
  ['ConcreteBuilder', '<code>ConcreteBuilder</code>', 'Implements the steps and holds the product being built.'],
  ['Director', '<code>Director</code>', 'Runs the steps in order: <code>Construct(builder)</code>.'],
])}
${code(BUILDER_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>Part A: Part A</code> then <code>Part B: Part B</code> on two lines. To get a different representation, write another ConcreteBuilder. The Director stays the same.</p></div>
${T('Builder and Factory Method are both creational. Factory Method makes <strong>one object in one call</strong> and a subclass picks its class. Builder assembles <strong>one complex object step by step</strong>.')}
${spot('"step by step", "many parts / optional parts", "same construction process, different representations", a <code>Director</code> calling <code>BuildPartX()</code> and then <code>GetResult()</code>.')}`,
    },
    {
      id: 'adapter', title: 'Adapter',
      body: `${card('Structural', 'Converts the interface of a class into another interface that clients expect.', 'an existing, third-party or legacy class does useful work but its method names or data format do not match what your client calls, and you cannot or should not change it.')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Target', '<code>Target</code> (<code>Request()</code>)', 'The interface the client understands.'],
  ['Adaptee', '<code>Adaptee</code> (<code>SpecificRequest()</code>)', 'The existing, incompatible class.'],
  ['Adapter', '<code>Adapter : Target</code>', 'Holds an Adaptee and translates the call.'],
  ['Client', 'usage lines', 'Talks only to Target.'],
])}
${code(ADAPTER_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>Adaptee.SpecificRequest</code>. The client called <code>Request()</code>, and the override forwarded it. (<code>Target.Request</code> is never printed because the override does not call <code>base</code>.) The XML to JSON version with a simulator is in <a href="#/m/lab6">Lab 6</a>.</p></div>
${spot('"incompatible interface", "legacy system", "third-party library", "XML but it expects JSON", "without changing the existing class".')}`,
    },
    {
      id: 'decorator', title: 'Decorator',
      body: `${card('Structural', 'Dynamically adds responsibilities to objects by wrapping them with additional behavior.', 'you want to add features to individual objects at run time, in any combination, without editing the class and without one subclass per combination (extra examples: coffee add-ons, compression plus encryption on a file).')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Component', '<code>IComponent</code>', 'The common interface.'],
  ['ConcreteComponent', '<code>ConcreteComponent</code>', 'The base object being wrapped.'],
  ['Decorator', '<code>abstract class Decorator : IComponent</code>', '<strong>Is</strong> an IComponent and <strong>holds</strong> an IComponent; forwards the call.'],
  ['ConcreteDecorator', '<code>ConcreteDecorator</code>', 'Calls <code>base.Operation()</code>, then adds its own behaviour.'],
])}
${code(DECORATOR_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>ConcreteComponent.Operation</code> then <code>ConcreteDecorator.Operation</code>. If the two lines inside the override are swapped, the output order swaps too. Because a decorator is itself an <code>IComponent</code>, it can wrap another decorator.</p></div>
${W('u5Decorator')}
${spot('"add behaviour at run time", "wrap", "toppings / add-ons / any combination", "without modifying the class", a class that implements an interface <em>and</em> takes the same interface in its constructor, then adds something.')}`,
    },
    {
      id: 'proxy', title: 'Proxy',
      body: `${card('Structural', 'Provides a surrogate or placeholder for another object to control access to it.', 'something must stand in front of an object to decide <em>whether, when or how</em> it is reached: permission checks, lazy loading of a heavy object, caching, logging of calls (these four are extra examples).')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Subject', '<code>ISubject</code>', 'Interface shared by the real object and the proxy.'],
  ['RealSubject', '<code>RealSubject</code>', 'Does the real work.'],
  ['Proxy', '<code>Proxy : ISubject</code>', 'Holds the RealSubject, does something before/after, then delegates.'],
])}
${code(PROXY_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>Proxy.Request</code> then <code>RealSubject.Request</code>. The client uses <code>ISubject</code>, so it cannot tell it is talking to a surrogate.</p></div>
${code(PROXY_GUARD_CS, 'C# · (extra example) a proxy that really controls access')}
${spot('"control access", "only admins", "placeholder", "load the big image only when shown", "cache the result of an expensive call", same interface as the real object.')}`,
    },
    {
      id: 'observer', title: 'Observer',
      body: `${card('Behavioral', 'Defines a one-to-many dependency between objects, so that when one object changes state, all its dependents are notified and updated automatically.', 'several objects must react when one object changes, and they should be able to join or leave at run time without the subject knowing their concrete classes.')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Observer', '<code>IObserver</code> (<code>Update()</code>)', 'How a dependent is notified.'],
  ['ConcreteObserver', '<code>ConcreteObserver</code>', 'Reacts to the notification.'],
  ['Subject', '<code>ISubject</code> (<code>Attach, Detach, Notify</code>)', 'Manages the list.'],
  ['ConcreteSubject', '<code>ConcreteSubject</code>', 'Keeps <code>List&lt;IObserver&gt;</code> and loops over it in <code>Notify()</code>.'],
])}
${code(OBSERVER_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>ConcreteObserver.Update</code>, once per attached observer.</p></div>
${W('u5Observer')}
${spot('"notify", "subscribe / unsubscribe", "followers", "when X changes, update all Y", "publisher / subscriber", event listeners.')}`,
    },
    {
      id: 'strategy', title: 'Strategy',
      body: `${card('Behavioral', 'Defines a family of algorithms, encapsulates each one, and makes them interchangeable. It lets the algorithm vary independently from clients that use it.', 'there are several ways to do the same job (sort, pay, compress, price), you want to choose or swap one at run time, and you want to remove a long <code>if/else</code> or <code>switch</code>.')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Strategy', '<code>IStrategy</code> (<code>Execute()</code>)', 'Common interface of the algorithms.'],
  ['ConcreteStrategy', '<code>ConcreteStrategyA</code>, <code>ConcreteStrategyB</code>', 'One algorithm each.'],
  ['Context', '<code>Context</code>', 'Holds an IStrategy, can replace it (<code>SetStrategy</code>), delegates to it.'],
])}
${code(STRATEGY_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>ConcreteStrategyA.Execute</code> then <code>ConcreteStrategyB.Execute</code>. Same Context object, same method call, different behaviour.</p></div>
${W('u5Strategy')}
${spot('"choose at run time", "different algorithms / methods for the same task", "interchangeable", "replace the if/else on payment type", a context with <code>SetStrategy</code>.')}`,
    },
    {
      id: 'command', title: 'Command',
      body: `${card('Behavioral', 'Encapsulates a request as an object, thereby allowing users to parameterize clients with queues, requests, and operations.', 'a request has to be stored, passed around, queued or triggered later by something that does not know how it is carried out (extra examples: menu buttons, a job queue, undo history, a remote control).')}
${table(['Role', 'In the slide code', 'Job'], [
  ['Command', '<code>ICommand</code> (<code>Execute()</code>)', 'The request as an interface.'],
  ['ConcreteCommand', '<code>ConcreteCommand</code>', 'Holds a Receiver; <code>Execute()</code> calls its action.'],
  ['Receiver', '<code>Receiver</code> (<code>Action()</code>)', 'Knows how to do the real work.'],
  ['Invoker', '<code>Invoker</code>', 'Holds a command and triggers it. Never sees the Receiver.'],
])}
${code(COMMAND_CS, 'C# · lecture')}
<div class="prose"><p><strong>Output:</strong> <code>Receiver.Action</code>. Call chain: <code>Invoker.ExecuteCommand()</code> then <code>ConcreteCommand.Execute()</code> then <code>Receiver.Action()</code>.</p></div>
${spot('"request as an object", "queue / schedule / log operations", "undo" (extra), "button or remote that can be assigned any action", the words <code>Invoker</code> and <code>Receiver</code>.')}`,
    },
    {
      id: 'compare-patterns', title: 'Telling look-alike patterns apart',
      body: `<div class="prose"><h4>Adapter vs Decorator vs Proxy vs Facade</h4>
<p>All four are structural and all sit between a client and another object. Ask <strong>why</strong> it sits there.</p></div>
${table(['Pattern', 'Why it exists', 'Interface the client sees', 'Wraps'], [
  ['Adapter', 'Fix an <strong>incompatible</strong> interface', 'A <strong>different</strong> one from the wrapped object (the Target)', 'One adaptee'],
  ['Decorator', '<strong>Add responsibilities</strong>', '<strong>Same</strong> as the wrapped object, plus behaviour', 'One component (which may itself be a decorator)'],
  ['Proxy', '<strong>Control access</strong>', '<strong>Same</strong> as the real subject', 'One real subject'],
  ['Facade (lab)', '<strong>Simplify</strong> a complex subsystem', 'A <strong>new, simpler</strong> one', 'Many subsystem classes'],
])}
<div class="prose"><h4>Strategy vs Command</h4>
<p>Both put something behind a one-method interface, so their code can look alike.</p></div>
${table(['', 'Strategy', 'Command'], [
  ['The object represents', '<strong>How</strong> to do a job (an algorithm)', '<strong>What</strong> is requested (an action)'],
  ['Holder', 'Context', 'Invoker'],
  ['Variants are', 'Interchangeable ways of doing the same task', 'Usually different operations'],
  ['Typical clue', 'choose / swap at run time', 'queue, store, trigger later'],
])}
<div class="prose"><h4>Factory Method vs Abstract Factory (lab 6)</h4></div>
${table(['Aspect', 'Factory Method', 'Abstract Factory'], [
  ['Creates', 'One type of object, subclasses decide which class', 'Families of related objects without specifying exact classes'],
  ['Mechanism', 'Inheritance: subclasses override the creation method', 'Composition: factories contain methods that create related objects'],
  ['Example', 'Payment types (Card, PayPal, Apple Pay)', 'Smart-home device families (Google, Alexa, Apple)'],
  ['Use when', 'You want subclasses to control which object is created', 'You need consistent groups of related objects across variants'],
])}
${K('One notification type to create: <strong>Factory Method</strong>. A matching Button + Checkbox + Menu for Windows or Mac: <strong>Abstract Factory</strong>.')}`,
    },
    {
      id: 'which-pattern', title: 'Which pattern? Scenario practice',
      body: `<div class="prose"><p>Scenario questions give a story and ask for the pattern <em>with a reason</em>. Name the pattern, its category, and quote the clue from the story.</p></div>
${table(['Problem wording in the question', 'Pattern'], [
  ['exactly one shared object for the whole app (config, logger, cache, connection)', 'Singleton'],
  ['client should not call <code>new</code>; new product types will be added; subclasses decide', 'Factory Method'],
  ['matching families of related objects (theme, platform, furniture style)', 'Abstract Factory'],
  ['complex object built step by step; same process, different representations', 'Builder'],
  ['incompatible interface; legacy or third-party class; data format conversion', 'Adapter'],
  ['add features at run time by wrapping; any combination', 'Decorator'],
  ['control access; placeholder; load late, check permission, cache', 'Proxy'],
  ['one simple method hiding many subsystem steps', 'Facade'],
  ['one changes, many are notified; subscribe and unsubscribe', 'Observer'],
  ['several interchangeable algorithms chosen at run time', 'Strategy'],
  ['turn a request into an object; queue or trigger it later', 'Command'],
  ['walk through a collection without exposing how it is stored', 'Iterator'],
  ['one static method picks a class from a string/enum, small stable system', 'Simple Factory (not a full pattern; violates OCP)'],
  ['ordinary data objects, many instances, nothing to hide', 'No pattern needed'],
])}
${W('u5Picker')}
<div class="prose"><h4>Focus drill: Singleton and Factory</h4></div>
${W('u5Which')}`,
    },
    {
      id: 'exam-recipes', title: 'Writing it in the exam',
      body: `<div class="prose"><p>Coding questions accept <strong>any language</strong>. Write role names in comments; markers look for them.</p>
<h4>Singleton recipe</h4></div>
${steps([
  ['Class header', 'C#: <code>sealed class X</code> (optional). Java: <code>final class X</code>.'],
  ['Private static field of own type', 'Lazy: <code>private static X instance;</code> Eager: <code>private static readonly X instance = new X();</code> (Java: <code>static final</code>).'],
  ['Private constructor', '<code>private X() { }</code>'],
  ['Public static accessor', 'C#: <code>public static X Instance { get { ... } }</code> or <code>=&gt; instance</code>. Java: <code>public static X getInstance()</code>.'],
  ['Guard (lazy only)', '<code>if (instance == null) instance = new X();</code> and mention <code>lock</code> / <code>synchronized</code> if thread safety is asked.'],
  ['Usage', '<code>X a = X.Instance; X b = X.Instance;</code> then show <code>ReferenceEquals(a, b)</code> is true (Java: <code>a == b</code>). Never use <code>new X()</code>.'],
])}
${code(SINGLETON_EAGER_CS, 'C# · complete answer')}
<div class="prose"><h4>Factory Method recipe</h4></div>
${steps([
  ['Product interface', '<code>interface IProduct { void Operation(); }</code>'],
  ['Two ConcreteProducts', 'Each implements the interface and prints something.'],
  ['Abstract Creator', '<code>abstract IProduct FactoryMethod();</code> (optionally a method that uses it).'],
  ['One ConcreteCreator per product', 'Override and <code>return new ConcreteProductX();</code>'],
  ['Client', '<code>Creator c = new ConcreteCreatorX(); c.FactoryMethod().Operation();</code> and comment the roles.'],
])}
${code(LOGI_CS, 'C# · complete answer (Logistics)')}
${code(LOGI_JAVA, 'Java · complete answer')}
${table(['C# (slides)', 'Java'], [
  ['<code>class A : B</code> / <code>class A : IB</code>', '<code>class A extends B</code> / <code>class A implements IB</code>'],
  ['<code>public override</code>', '<code>@Override public</code>'],
  ['<code>sealed class</code>', '<code>final class</code>'],
  ['<code>static readonly</code>', '<code>static final</code>'],
  ['property <code>Instance { get {...} }</code>', 'method <code>getInstance()</code>'],
  ['<code>lock (padlock) { }</code>', '<code>synchronized</code> method'],
  ['<code>ReferenceEquals(a, b)</code>', '<code>a == b</code>'],
  ['<code>Console.WriteLine</code>', '<code>System.out.println</code>'],
])}
<div class="prose"><h4>Observer recipe</h4><p>Observer interface with <code>Update</code>, at least one concrete observer, a subject with a list plus subscribe, unsubscribe and a notify loop.</p></div>
${code(RECIPE_OBSERVER, 'C# · short answer (extra example)')}
<div class="prose"><h4>Strategy recipe</h4><p>Strategy interface, two concrete strategies, a context that receives one (constructor or setter) and only delegates.</p></div>
${code(RECIPE_STRATEGY, 'C# · short answer (extra example)')}
<div class="prose"><h4>Adapter recipe</h4><p>Target interface, the adaptee you cannot edit, an adapter that implements Target, holds the adaptee, converts and forwards.</p></div>
${code(RECIPE_ADAPTER, 'C# · short answer (extra example)')}
<div class="prose"><h4>Decorator recipe</h4><p>Component interface, concrete component, base decorator that implements the interface and holds one, concrete decorator that calls the base and adds.</p></div>
${code(RECIPE_DECORATOR, 'C# · short answer (extra example)')}`,
    },
  ],
};

// ---------------------------------------------------------------- LAB
export const labs = [{
  id: 'lab5', kind: 'lab', num: 'Lab 5', icon: 'factory',
  title: 'Design Patterns I: Singleton, Factory, Facade & SOLID', navTitle: 'Patterns I & SOLID', mapLabel: 'Patterns in C#',
  short: 'Lab practice: why reuse, the AppConfig Singleton, Simple Factory versus Factory Method, Facade, Iterator (hidden slides) and SOLID.',
  goals: [
    'Explain why we reuse design ideas and what the three types are.',
    'State the five SOLID principles with the lab examples.',
    'Explain each keyword in the lab Singleton: sealed, private static readonly, private constructor, Instance.',
    'Refactor a Simple Factory into Factory Method (add Airplane) and justify it with OCP.',
    'Explain how a Facade hides a complex subsystem behind one method.',
  ],
  sections: [
    {
      id: 'lab-reuse-types', title: 'Why reuse, and the types of patterns',
      body: `<div class="prose">
<p><strong>Why reuse?</strong> It avoids duplication (no reinventing the wheel), enhances reliability (proven solutions, fewer bugs), speeds up development and promotes best practices. We can reuse code or design ideas.</p>
<p><strong>Design patterns</strong> are reusable solutions to commonly occurring design problems. They are <strong>design templates</strong> (a blueprint, not ready-to-use code) and <strong>language independent</strong>.</p></div>
${table(['Type', 'Focus (lab wording)', 'Examples'], [
  ['Creational', 'How objects are created. Use inheritance or delegation to make creation flexible and reusable.', 'Abstract Factory, Factory, Singleton, Builder'],
  ['Structural', 'How classes and objects are combined into larger structures. Use inheritance or composition to add functionality without changing existing code.', 'Facade, Adapter, Decorator, Proxy'],
  ['Behavioral', 'How objects communicate. Define how responsibilities and behaviour are distributed between objects.', 'Iterator, Observer, Strategy, Command'],
])}
${K('Lab study tip: for each pattern know its <strong>purpose</strong>, <strong>features</strong> (structure), a practical <strong>example</strong>, the <strong>code</strong>, and be able to identify it in a <strong>case study</strong> and explain why. Focus on distinguishing patterns rather than memorising code.')}`,
    },
    {
      id: 'lab-singleton', title: 'Singleton lab example: AppConfig',
      body: `<div class="prose"><p><strong>Singleton</strong> is a creational pattern that ensures a class has <strong>only one instance</strong> while providing a <strong>global access point</strong>. It is useful when multiple components share the same object: app configuration, logging services, cache managers. Use it only when one shared instance is genuinely required.</p>
<p><strong>Problem:</strong> if the whole app must share one configuration, <code>new</code> gives independent objects with different values.</p></div>
${code(NOSINGLE_CS, 'C# · lab · without Singleton')}
<div class="prose"><p><strong>Solution</strong> (the lab says static initialisation is thread safe in C#):</p></div>
${code(APPCONFIG_CS, 'C# · lab · with Singleton')}
${table(['Keyword', 'Meaning (lab)'], [
  ['<code>sealed class</code>', 'Prevents another class from inheriting from AppConfig (a subclass could otherwise create more instances).'],
  ['<code>private static readonly</code>', 'Stores a shared reference that cannot be reassigned after initialisation.'],
  ['<code>new AppConfig()</code>', 'Creates the single instance (once, by static initialisation).'],
  ['<code>private AppConfig()</code>', 'Prevents other classes from calling the constructor.'],
  ['<code>public static Instance</code>', 'Lets other classes access the shared instance.'],
])}
${K('Both variables reference <strong>the same object</strong>, so changing <code>c1.Theme</code> is seen through <code>c2</code>, and <code>ReferenceEquals(c1, c2)</code> is <code>True</code>.')}
${code(SINGLETON_EAGER_JAVA, 'Java version')}`,
    },
    {
      id: 'lab-factory', title: 'Factory: Simple Factory vs Factory Method',
      body: `<div class="prose">
<p><strong>Factory Method</strong> is a creational pattern that defines a method for creating objects in a superclass while letting <strong>subclasses decide</strong> which concrete class to instantiate. It hides creation logic from the client: instead of <code>new</code>, the client calls a factory method.</p>
<p><strong>Problem (lab):</strong> a logistics company delivers by land or by sea. If Truck and Ship are created with <code>new</code> directly in client code, creation logic is repeated and tightly coupled to specific classes. Adding Airplane means modifying client code <strong>everywhere</strong>. The system becomes tightly coupled, hard to maintain and hard to extend.</p>
<h4>Step 1: Simple Factory (centralise creation)</h4>
<p>Move creation into one factory method that selects the class from an input. Object creation is now out of the client, but:</p></div>
${code(SIMPLE_CS, 'C# · Simple Factory')}
${T('<strong>Adding Airplane requires modifying</strong> <code>TransportFactory.CreateTransport()</code>. Existing code must change, so it <strong>violates the Open/Closed Principle</strong>. Simple Factory is fine only for small systems or when types rarely change.')}
<div class="prose"><h4>Step 2: Factory Method (the lab solution)</h4></div>
${code(LOGI_CS, 'C# · Factory Method')}
<div class="prose"><p><strong>Role mapping:</strong> Product = <code>ITransport</code>; ConcreteProducts = <code>Truck</code>, <code>Ship</code>; Creator = <code>Logistics</code>; ConcreteCreators = <code>RoadLogistics</code>, <code>SeaLogistics</code>. The client only cares that the transport can <code>Deliver()</code>.</p>
<h4>Adding Airplane</h4></div>
${code(AIR_CS, 'C# · new transport')}
${W('u5Factory')}
${code(LOGI_JAVA, 'Java version')}
${table(['Aspect', 'Simple Factory', 'Factory Method'], [
  ['Creation', 'One method selects a concrete class', 'Subclasses determine the concrete class'],
  ['Mechanism', 'Conditional logic (static)', 'Inheritance and overriding (dynamic)'],
  ['New transport', 'Modify the existing factory', 'Add a new concrete creator'],
  ['OCP', 'Limited (violates)', 'Supports extension through new creators'],
])}`,
    },
    {
      id: 'lab-facade', title: 'Facade: the video converter',
      body: `<div class="prose">
<p><strong>Facade</strong> is a structural design pattern that provides a <strong>simplified interface</strong> to a library, a framework, or any other complex set of classes.</p>
<p><strong>Problem:</strong> the client must work with several subsystem objects and know the correct sequence of operations. <strong>Solution:</strong> one facade class handles those interactions internally.</p>
<p><strong>Analogy (lab):</strong> in a restaurant you tell the waiter your order; you do not talk to the chef, kitchen assistant and cashier yourself. The waiter is the facade. Converting .ogg to .mp4 needs reading the file, identifying the codec, choosing the output format and converting, but you only want to say "convert this to MP4".</p></div>
${code(FACADE_CS, 'C# · lab · VideoConverter facade')}
${code(FACADE_OUT, 'Output')}
${T('A Facade does not forbid direct use of the subsystem and adds no new feature. It only makes the common path simple. If the goal is to make an <strong>incompatible</strong> interface fit, that is Adapter.')}
${spot('"complex library", "many objects in a specific order", "one simple method", "the client should not need to know the steps".')}`,
    },
    {
      id: 'lab-iterator', title: 'Iterator (hidden slides in the deck)',
      body: `<div class="prose">
<p><em>These slides are hidden in the Lab 5 deck.</em> <strong>Iterator</strong> is a behavioral pattern that lets you <strong>traverse the elements of a collection without exposing its underlying representation</strong> (list, stack, tree, etc.).</p>
<p><strong>Problem:</strong> complex collections need different traversals (depth-first, breadth-first). Putting them in the collection complicates it and couples the client to its internal structure. <strong>Solution:</strong> move traversal into a separate iterator object that keeps the current position, so several iterators can walk the same collection independently.</p></div>
${table(['Part', 'Lab code'], [
  ['Iterator', '<code>abstract class Iterator : IEnumerator</code>'],
  ['Collection (also called Aggregate)', '<code>IIterable</code> with <code>GetIterator()</code>'],
  ['Concrete iterator', '<code>StringIterator</code>'],
  ['Concrete collection', '<code>StringCollection</code>'],
])}
${code(ITERATOR_CS, 'C# · lab (hidden slides)')}`,
    },
    {
      id: 'lab-solid', title: 'SOLID principles',
      body: `<div class="prose"><p>SOLID helps us design software that is <strong>easier to maintain, extend and test</strong>. It guides us to clear responsibilities and reduced coupling, and helps avoid common design problems.</p></div>
${table(['Principle', 'Rule', 'Lab example'], [
  ['<strong>S</strong>ingle Responsibility', 'A class should have only one reason to change.', 'A <code>User</code> class should not also send emails or write logs.'],
  ['<strong>O</strong>pen/Closed', 'Open for extension, closed for modification.', 'Add a new payment method by creating a new class, not rewriting old code.'],
  ['<strong>L</strong>iskov Substitution', 'Subclasses should be replaceable for their parent without breaking behaviour.', 'A child class must honour the contract of the parent.'],
  ['<strong>I</strong>nterface Segregation', 'Classes should not be forced to depend on methods they do not use.', 'Split large interfaces into smaller, specific ones.'],
  ['<strong>D</strong>ependency Inversion', 'High-level modules depend on abstractions, not concrete implementations.', 'Business logic depends on an interface, not a specific DB driver.'],
])}
${K('<strong>Why OCP matters here:</strong> Simple Factory breaks it (edit the factory for every new type); Factory Method keeps it (add classes only). Coding to <code>ITransport</code> in the client is Dependency Inversion.')}
${W('u5Solid')}`,
    },
  ],
}, {
  id: 'lab6', kind: 'lab', num: 'Lab 6', icon: 'puzzle-piece',
  title: 'Design Patterns II: Abstract Factory, Adapter, Observer', navTitle: 'Patterns II', mapLabel: 'Families, adapt, notify',
  short: 'Lab practice: Abstract Factory with the furniture shop, Adapter with XML to JSON, and Observer with YouTube notifications.',
  goals: [
    'Explain the furniture-shop problem and name the parts of Abstract Factory.',
    'Compare Factory Method with Abstract Factory.',
    'Implement the XML to JSON adapter and contrast Adapter with Facade.',
    'Trace the YouTube Observer program and predict its output.',
  ],
  sections: [
    {
      id: 'lab6-abstract-factory', title: 'Abstract Factory: problem and solution',
      body: `<div class="prose">
<p><strong>Abstract Factory</strong> is a creational pattern that lets you produce <strong>families of related objects without specifying their concrete classes</strong>. Each concrete factory creates one family.</p>
<p><strong>Key features:</strong> creates multiple related products through a common factory interface; keeps the client independent of concrete product classes; ensures consistent product families; switches family by changing the factory. Lab example: cross-platform UI.</p>
<p><strong>Problem:</strong> a furniture shop simulator has a family of products (<code>Chair</code> + <code>Sofa</code> + <code>CoffeeTable</code>) in several variants (<code>Modern</code>, <code>Victorian</code>, <code>ArtDeco</code>). Objects must match others of the same family, and you do not want to change core code when vendors add products or families.</p></div>
${steps([
  ['Abstract Products', 'An interface for each product in a family (Chair, Sofa, CoffeeTable).'],
  ['Concrete Products', 'Each variant implements them: ModernChair / ModernSofa, VictorianChair / VictorianSofa.'],
  ['Abstract Factory interface', '<code>CreateChair()</code>, <code>CreateSofa()</code>, returning the abstract product types.'],
  ['Concrete Factories', 'ModernFurnitureFactory and so on, each creating only its own variant.'],
  ['Client', 'Uses the factory and the products without knowing concrete classes.'],
  ['Program', 'Main decides which concrete factory to create and passes it to the client.'],
])}
${W('u5AbstractFactory')}`,
    },
    {
      id: 'lab6-af-code', title: 'Abstract Factory: implementation',
      body: `${code(AF_PRODUCTS_CS, 'C# · lab · products')}
${code(AF_FACTORY_CS, 'C# · lab · factories, client, usage')}
${code(AF_OUT, 'Output')}
${table(['Aspect', 'Factory Method', 'Abstract Factory'], [
  ['Creates', 'One type of object (product), subclasses decide which class', 'Groups (families) of related objects'],
  ['Mechanism', 'Inheritance: subclasses override the creation method', 'Composition: factories contain methods to create related objects'],
  ['Example', 'Payment types (Card, PayPal, Apple Pay)', 'Smart-home families (Google, Alexa, Apple)'],
  ['Use when', 'Subclasses should control which object is created', 'You need consistent groups across variants'],
])}
${T('A new <strong>family</strong> (ArtDeco) only adds classes. A new <strong>product type</strong> (CoffeeTable) means adding a method to <code>IFurnitureFactory</code> and therefore editing every concrete factory (general knowledge, not on the slides).')}`,
    },
    {
      id: 'lab6-adapter', title: 'Adapter: XML app, JSON library',
      body: `<div class="prose">
<p><strong>Adapter</strong> is a structural pattern that allows objects with <strong>incompatible interfaces to collaborate</strong>. It makes legacy code work with modern classes. Flow: <code>Client → Target interface → Adapter → Adaptee</code>. It is <strong>translating, not replacing</strong>.</p>
<p><strong>Problem:</strong> a stock market app downloads XML; a new third-party analytics library only accepts JSON. Changing the library could disrupt existing code and may be impossible without its source.</p></div>
${code(BEFORE_ADAPTER_CS, 'C# · before')}
${W('u5Adapter')}
<div class="prose"><h4>Implementation steps</h4></div>
${steps([
  ['Identify classes', 'Service (Adaptee): existing, incompatible. Client: needs the service.'],
  ['Define the Target interface', 'The methods the client expects.'],
  ['Create the Adapter', 'It implements Target and keeps a reference to the Adaptee.'],
  ['Implement the methods', 'Translate the request or data, then delegate the real work to the service.'],
  ['Use it', 'The client talks through Target. Neither the service nor the client logic changes.'],
])}
${code(XML_ADAPTER_CS, 'C# · lab · after')}
<div class="prose"><p><strong>Output:</strong> <code>Using adapter to process XML data.</code> then <code>Processing JSON Data: { "data": "Converted from XML" }</code></p>
<h4>Adapter vs Facade</h4></div>
${table(['', 'Adapter', 'Facade'], [
  ['Problem', 'Incompatible interface', 'Complex interface'],
  ['Purpose', 'Changes interfaces to make them compatible', 'Makes a subsystem easier to use with a simpler one'],
  ['Focus', 'Compatibility', 'Simplicity'],
  ['Example', 'XML → JSON service', 'Video conversion subsystem'],
])}
${K('Use Adapter for: legacy API with a new application, XML with JSON, different payment SDKs, an external library behind an internal interface.')}`,
    },
    {
      id: 'lab6-observer', title: 'Observer: YouTube notifications',
      body: `<div class="prose">
<p><strong>Observer</strong> is a behavioral pattern that defines a <strong>subscription mechanism</strong> to automatically notify multiple objects when an event or state change occurs in the object they observe.</p>
<p><strong>Problem:</strong> customers want to know when a new phone arrives. <em>Repeated checking</em> wastes their time; <em>notifying everyone</em> bothers people who are not interested. How can the store notify only interested customers?</p>
<p><strong>Solution:</strong> the Subject (publisher) keeps a list of subscribers; observers register; they can subscribe and unsubscribe; on an important event the publisher notifies all registered observers. Components: Subject, Observer interface (<code>Update()</code>), Concrete Observers, Client.</p></div>
${code(YT_CS, 'C# · lab')}
${code(YT_OUT, 'Expected output')}
${compare(
  ['check', 'When to use Observer', ['<strong>One-to-many dependency:</strong> many objects react when one changes.', '<strong>Dynamic subscriptions:</strong> join or leave at run time.', '<strong>Loose coupling:</strong> the subject does not depend on concrete observer classes.', '<strong>Automatic updates:</strong> a change triggers notifications.']],
  ['bell', 'Lab examples', ['YouTube subscriptions', 'Stock price alerts', 'Weather updates', 'GUI event listeners']],
)}
${T('After <code>Unsubscribe(ali)</code> Ali gets nothing from later uploads, but what he already received stays printed. Observers are notified in the order they were added to the list.')}`,
    },
  ],
}];

// ---------------------------------------------------------------- QUESTIONS
const Q = (id, m, q, o, why) => ({ id, m, q, o, why });
const pre = (s) => `<pre class="code">${s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>`;

export const questions = [
  Q('l5-1', 'l5', 'Which statement best describes a design pattern?',
    ['A reusable, language-independent solution template for a common design problem', 'A ready-made class library that you copy into your project', 'A programming language feature that enforces good structure', 'A testing technique for finding errors in object-oriented code'],
    'A pattern is a blueprint for a commonly occurring problem, not finished code and not tied to one language.'),
  Q('l5-2', 'l5', 'To which category do <strong>Singleton</strong> and <strong>Factory Method</strong> both belong?',
    ['Creational: they control how objects are created', 'Structural: they compose classes into larger structures', 'Behavioral: they define how objects communicate', 'Structural for Singleton, creational for Factory Method'],
    'Both deal with object creation, so both are creational patterns.'),
  Q('l5-3', 'l5', 'Which set lists the three structural parts of a Singleton?',
    ['Private constructor, private static instance field, public static access property/method', 'Public constructor, public instance field, public static method', 'Abstract class, interface, concrete subclass', 'Private constructor, public instance method, public setter'],
    'Private constructor stops outside creation, the static field stores the instance, and a static accessor returns it.'),
  Q('l5-4', 'l5', 'Why must the field that stores the single instance be <code>static</code>?',
    ['It must belong to the class itself so it can be reached without creating an object', 'So that it can be modified by every thread without locking', 'Because C# forbids instance fields in classes with private constructors', 'So that the garbage collector never removes the object'],
    'No object exists before the first call, so the stored instance and the accessor must belong to the class.'),
  Q('l5-5', 'l5', 'A hospital app needs one shared <code>AppSettings</code> object that every screen reads (language, theme), and a change must be visible everywhere. Which pattern fits best?',
    ['Singleton', 'Factory Method', 'Simple Factory', 'No pattern: each screen should create its own AppSettings'],
    'One shared object with a global access point is exactly the Singleton intent (application configuration is a lecture/lab example).'),
  Q('l5-6', 'l5', 'A shop has a <code>Customer</code> class. Each customer has a different name and cart. A developer makes <code>Customer</code> a Singleton. What is the main problem?',
    ['The system now allows only one customer object, but many are required', 'Singletons cannot contain string fields', 'The constructor becomes public, which is unsafe', 'Customers can no longer be compared with ReferenceEquals'],
    'Singleton is only for cases where one shared instance is genuinely required. Entities with many instances must not be Singletons.'),
  Q('l5-7', 'l5', 'What does this lazy Singleton risk when two threads call <code>Instance</code> at the same time?' + pre(`public static Singleton Instance {
    get {
        if (instance == null)
            instance = new Singleton();
        return instance;
    }
}`),
    ['Both threads may see null and create two objects', 'A deadlock, because both threads wait forever', 'A NullReferenceException on the second call', 'Nothing: the check makes it always thread safe'],
    'The check and the assignment are separate steps, so both threads can pass the null check before either assigns. Two instances result.'),
  Q('l5-8', 'l5', 'Which change makes the <strong>lazy</strong> Singleton above thread safe while keeping lazy creation?',
    ['Wrap the null check and creation in <code>lock (padlock)</code>', 'Make the constructor public', 'Replace <code>if</code> with <code>while</code>', 'Make the <code>Instance</code> property non-static'],
    'A lock lets only one thread at a time run the check and creation, so the second thread sees a non-null instance.'),
  Q('l5-9', 'l5', 'What is the main trade-off of the eager version <code>private static readonly Logger instance = new Logger();</code>?',
    ['It is thread safe and simple, but the object is created even if never used', 'It is lazy but not thread safe', 'It allows several instances but is faster', 'It cannot be accessed from other classes'],
    'Static initialisation runs once for the class (thread safe) but cannot wait for first use.'),
  Q('l5-10', 'l5', 'What happens when code outside the class runs <code>Logger l = new Logger();</code> and <code>Logger</code> is a correct Singleton?',
    ['Compile error: the constructor is private', 'It returns the existing instance', 'It creates a second instance that is ignored', 'A runtime exception is thrown on the second call'],
    'A private constructor is the compiler-enforced barrier. Callers must use the static accessor.'),
  Q('l5-11', 'l5', 'Find the bug in this "Singleton":' + pre(`public class Logger {
    private static Logger instance;
    private Logger() { }
    public Logger GetInstance() {
        if (instance == null) instance = new Logger();
        return instance;
    }
}`),
    ['<code>GetInstance</code> is not static, so no one can call it (the constructor is private)', 'The constructor must be public', 'The field must not be static', 'The null check must be removed'],
    'Without static the method needs an object, which cannot be created. The accessor must be static.'),
  Q('l5-12', 'l5', 'What does this code print?' + pre(`public class Logger {
    private static Logger instance;
    private Logger() { }
    public static Logger GetInstance() {
        instance = new Logger();
        return instance;
    }
}
// Client
var a = Logger.GetInstance();
var b = Logger.GetInstance();
Console.WriteLine(ReferenceEquals(a, b));`),
    ['False: the null check is missing, so every call creates a new object', 'True: the constructor is private', 'True: the field is static', 'It does not compile'],
    'Each call assigns a brand new Logger, so a and b point to different objects. Guard with <code>if (instance == null)</code>.'),
  Q('l5-13', 'l5', 'Given a correct Singleton <code>AppConfig</code> with a public field <code>Theme</code>, what is printed?' + pre(`var c1 = AppConfig.Instance;
var c2 = AppConfig.Instance;
c1.Theme = "Dark";
Console.WriteLine(c2.Theme);`),
    ['Dark', 'Light', 'null', 'It does not compile'],
    'c1 and c2 reference the same object, so the change is visible through both.'),
  Q('l5-14', 'l5', 'Which is a commonly cited drawback of the Singleton pattern (general knowledge, not on the slides)?',
    ['It introduces global shared state, which makes code harder to test and reason about', 'It prevents the class from having any methods', 'It always requires multiple threads', 'It makes object creation slower for every call'],
    'Everything touches the same object, so tests can leak state into each other and swapping in a fake is awkward.'),
  Q('l5-15', 'l5', 'Which is the lecturer\'s definition of <strong>Factory Method</strong>?',
    ['It defines an interface for creating objects but lets subclasses decide which class to instantiate', 'It ensures a class has only one instance with a global access point', 'It separates the construction of a complex object from its representation', 'It converts the interface of a class into another interface clients expect'],
    'The other options describe Singleton, Builder and Adapter.'),
  Q('l5-16', 'l5', 'In the Factory Method pattern, which role declares the factory method (usually abstract) and may use it in its own operations?',
    ['Creator', 'Product', 'ConcreteProduct', 'Client'],
    'The Creator declares <code>FactoryMethod()</code>. ConcreteCreators override it to return a ConcreteProduct.'),
  Q('l5-17', 'l5', 'In the Logistics example, a new transport <code>Airplane</code> is added with Factory Method. Which classes must be <strong>modified</strong>?',
    ['None: only <code>Airplane</code> and <code>AirLogistics</code> are added', 'Logistics and every ConcreteCreator', 'Only the client class', 'Truck and Ship'],
    'Factory Method supports extension by adding classes. Nothing existing needs editing, which is the Open/Closed Principle.'),
  Q('l5-18', 'l5', 'Adding Airplane to a <strong>Simple Factory</strong> requires adding another <code>else if</code> in <code>CreateTransport()</code>. Which principle does this violate?',
    ['Open/Closed Principle', 'Single Responsibility Principle', 'Interface Segregation Principle', 'Liskov Substitution Principle'],
    'Existing code must be modified to extend behaviour: it is not closed for modification.'),
  Q('l5-19', 'l5', 'What does this code print?' + pre(`Logistics l = new SeaLogistics();
ITransport t = l.CreateTransport();
t.Deliver();
// SeaLogistics.CreateTransport() returns new Ship()
// Ship.Deliver() prints "Deliver by sea in a ship"`),
    ['Deliver by sea in a ship', 'Deliver by land in a truck', 'Nothing: Logistics is abstract and cannot be assigned', 'It does not compile because the client names ITransport'],
    'The variable type is the abstract Creator, but the runtime object is SeaLogistics, so its override runs and creates a Ship.'),
  Q('l5-20', 'l5', 'Identify the pattern:' + pre(`abstract class Application {
    public abstract IDocument CreateDocument();
}
class PdfApplication : Application {
    public override IDocument CreateDocument() { return new PdfDocument(); }
}
class WordApplication : Application {
    public override IDocument CreateDocument() { return new WordDocument(); }
}`),
    ['Factory Method', 'Singleton', 'Simple Factory', 'Strategy'],
    'An abstract method returning an interface, overridden by subclasses that each return <code>new X()</code>: Factory Method. (There is no if/else, so not Simple Factory.)'),
  Q('l5-21', 'l5', 'A messaging app supports Email and SMS now, and Push, WhatsApp and others will be added over time without editing existing, tested code. Which design is the best choice?',
    ['Factory Method: a Sender interface with a creator subclass per channel', 'A Simple Factory with a growing if/else on the channel name', 'A Singleton that stores all senders', 'Create each sender with <code>new</code> directly in the client'],
    'New types should be added by new classes only. Simple Factory forces editing the factory, and a Singleton does not address creation of varying types.'),
  Q('l5-22', 'l5', 'A small tool converts a file with <code>if (fmt == "csv") return new CsvWriter(); else return new JsonWriter();</code> in one static method. Formats almost never change. Which description is most accurate?',
    ['A Simple Factory: acceptable for small stable systems, but not open for extension', 'A Factory Method: subclasses decide the class', 'A Singleton: there is one writer at a time', 'Not a pattern of any kind: it is just a method'],
    'One method selecting a class by input is Simple Factory. It centralises creation but needs edits for new types.'),
  Q('l5-23', 'l5', 'Critical analysis: why does the client in Factory Method create its transport through <code>Logistics</code> instead of calling <code>new Truck()</code>?',
    ['So the client depends only on abstractions and does not need to change when new products are added', 'Because Truck has a private constructor', 'Because <code>new</code> is slower than a method call', 'Because interfaces cannot be instantiated in C#'],
    'Hiding the concrete class reduces coupling, which also supports Dependency Inversion and Open/Closed.'),
  Q('l5-24', 'l5', 'Which sentence about the <code>Creator</code>\'s <code>SomeOperation()</code> in the lecture template is correct?' + pre(`public void SomeOperation() {
    IProduct product = FactoryMethod();
    product.Operation();
}`),
    ['It works with any product because it only knows the IProduct interface', 'It must be edited each time a ConcreteProduct is added', 'It decides which ConcreteProduct to create using an if/else', 'It can only be called on the abstract Creator itself'],
    'The Creator calls the abstract factory method; the subclass chooses the product, and the Creator never names a concrete class.'),
  Q('l5-25', 'l5', 'Which of these patterns is <strong>creational</strong>?',
    ['Factory Method', 'Adapter', 'Strategy', 'Proxy'],
    'Adapter and Proxy are structural, Strategy is behavioral.'),
  Q('l5-26', 'l5', 'A developer says: "I made the Singleton thread safe by marking the instance field <code>readonly</code>, but I left <code>public Singleton() { }</code>." What is the flaw?',
    ['The public constructor lets anyone create more instances, so it is not a Singleton at all', 'readonly cannot be used on static fields', 'Singletons must be lazy', 'The class must be abstract'],
    'Thread safety is irrelevant if the constructor is public. The private constructor is the core of the pattern.'),
  Q('l5-27', 'l5', 'A game needs a single <code>ScoreBoard</code> shared by all levels, created only when the first level asks for it. Which implementation fits <strong>and</strong> is safe if levels load on different threads?',
    ['A static field with a null check inside a <code>lock</code> block', 'A static field with a null check and no lock', 'An instance field plus a public constructor', 'A new ScoreBoard created in each level'],
    'Lazy creation needs the null check; multiple threads need the lock to keep it to one object.'),

  Q('l5-28', 'l5', 'Which is the lecture definition of <strong>Builder</strong>?',
    ['Separates the construction of complex objects from their representation, so the same construction process can create different representations', 'Ensures a class has one instance with a global point of access', 'Creates families of related objects without specifying concrete classes', 'Dynamically adds responsibilities to objects by wrapping them'],
    'The others are Singleton, Abstract Factory and Decorator.'),
  Q('l5-29', 'l5', 'In the Builder slide code, which class decides the <strong>order</strong> of the construction steps?',
    ['Director', 'Product', 'ConcreteBuilder', 'The abstract Builder'],
    '<code>Director.Construct(builder)</code> calls BuildPartA then BuildPartB. The ConcreteBuilder only knows how to do each step.'),
  Q('l5-30', 'l5', 'A food app assembles a meal in steps (bread, filling, sauce, drink), and the same steps must produce a vegan meal or a kids meal. Which pattern?',
    ['Builder', 'Singleton', 'Observer', 'Adapter'],
    'Step by step construction with different representations from the same process.'),
  Q('l5-31', 'l5', 'Your app calls <code>Pay(amount)</code>, but a bank library that you cannot edit only offers <code>MakeTransaction(cents)</code>. Which pattern?',
    ['Adapter', 'Decorator', 'Proxy', 'Strategy'],
    'Incompatible interfaces: an adapter implements your interface, converts, and forwards to the library.'),
  Q('l5-32', 'l5', 'In the Adapter slide code, what does <code>Target target = new Adapter(); target.Request();</code> print?',
    ['Adaptee.SpecificRequest', 'Target.Request', 'Target.Request then Adaptee.SpecificRequest', 'Adapter.Request'],
    'The override calls only <code>adaptee.SpecificRequest()</code>, not <code>base.Request()</code>.'),
  Q('l5-33', 'l5', 'Identify the pattern:' + pre(`class JsonReportAdapter : IReport {
    private readonly XmlReportService service = new XmlReportService();
    public string AsJson() {
        return Convert(service.GetXml());
    }
}`),
    ['Adapter', 'Facade', 'Factory Method', 'Command'],
    'It implements the interface the client expects and translates the output of an existing class with another format.'),
  Q('l5-34', 'l5', 'What does this print?' + pre(`IComponent c = new ConcreteDecorator(
                   new ConcreteDecorator(
                       new ConcreteComponent()));
c.Operation();`),
    ['ConcreteComponent.Operation, then ConcreteDecorator.Operation twice', 'ConcreteDecorator.Operation twice, then ConcreteComponent.Operation', 'ConcreteComponent.Operation, then ConcreteDecorator.Operation once', 'It does not compile: a decorator cannot wrap a decorator'],
    'Each override calls <code>base.Operation()</code> first, which goes inward, then prints its own line on the way out.'),
  Q('l5-35', 'l5', 'A coffee shop offers 6 optional add-ons in any combination. Why is Decorator better than one subclass per combination?',
    ['Wrappers can be combined at run time, so you avoid an explosion of subclasses', 'It guarantees that only one coffee object exists', 'It hides a complex subsystem behind one method', 'It converts an incompatible interface'],
    'Each add-on is one class; combinations are made by stacking them.'),
  Q('l5-36', 'l5', 'In the slide Decorator, why does <code>Decorator</code> both implement <code>IComponent</code> and store an <code>IComponent</code>?',
    ['So it can be used wherever the component is used, and can wrap any component including another decorator', 'So it can create the component lazily', 'So only one decorator instance exists', 'Because abstract classes must hold a field'],
    '"Is a" gives the same interface to the client; "has a" gives something to delegate to.'),
  Q('l5-37', 'l5', 'A photo gallery shows a placeholder object that loads the heavy image only when it is first displayed. Which pattern?',
    ['Proxy', 'Builder', 'Decorator', 'Facade'],
    'Proxy: a surrogate or placeholder that controls access to the real object.'),
  Q('l5-38', 'l5', 'Identify the pattern:' + pre(`class SecureDocument : IDocument {
    private RealDocument real = new RealDocument();
    public void Open(User u) {
        if (!u.IsAdmin) { Console.WriteLine("Denied"); return; }
        real.Open(u);
    }
}`),
    ['Proxy', 'Adapter', 'Strategy', 'Observer'],
    'Same interface as the real object, and it controls whether the call reaches it.'),
  Q('l5-39', 'l5', 'Which statement correctly separates <strong>Proxy</strong> from <strong>Decorator</strong>?',
    ['Proxy controls access to an object; Decorator adds responsibilities to it', 'Proxy changes the interface; Decorator keeps it', 'Proxy is behavioral; Decorator is structural', 'Proxy wraps many objects; Decorator wraps none'],
    'Both are structural wrappers with the same interface. The intent differs.'),
  Q('l5-40', 'l5', 'Users follow a stock, and every follower must be told when its price changes. Followers come and go. Which pattern?',
    ['Observer', 'Strategy', 'Singleton', 'Proxy'],
    'One-to-many dependency with dynamic subscribe and unsubscribe.'),
  Q('l5-41', 'l5', 'With the slide Observer classes, what is printed?' + pre(`var s = new ConcreteSubject();
var a = new ConcreteObserver();
var b = new ConcreteObserver();
s.Attach(a);
s.Attach(b);
s.Detach(a);
s.Notify();`),
    ['ConcreteObserver.Update once', 'ConcreteObserver.Update twice', 'Nothing', 'It does not compile'],
    'Only <code>b</code> is still in the list when Notify loops over it.'),
  Q('l5-42', 'l5', 'Which line is the bug?' + pre(`class Subject {
    private IObserver observer;                       // 1
    public void Attach(IObserver o) { observer = o; } // 2
    public void Notify() { observer.Update(); }       // 3
}
// requirement: any number of subscribers`),
    ['Lines 1 and 2: a single field keeps only the last observer; it must be a list', 'Line 3: Notify must be static', 'Line 2: Attach must return a bool', 'Nothing: this supports many observers'],
    'One-to-many needs a collection (<code>List&lt;IObserver&gt;</code>) and a loop in Notify.'),
  Q('l5-43', 'l5', 'Why is the Observer subject said to be loosely coupled to its observers?',
    ['It only knows the IObserver interface, never the concrete classes', 'It creates every observer itself', 'Each observer holds the whole list', 'It calls observers through static methods'],
    'New observer types can be added without editing the subject.'),
  Q('l5-44', 'l5', 'A navigation app lets the user switch between fastest, shortest and cheapest route calculation while driving. Which pattern?',
    ['Strategy', 'Factory Method', 'Command', 'Observer'],
    'A family of interchangeable algorithms chosen at run time.'),
  Q('l5-45', 'l5', 'Which refactor is the Strategy answer to this code?' + pre(`double Price(string kind, double p) {
    if (kind == "student") return p * 0.8;
    else if (kind == "vip") return p * 0.7;
    else return p;
}`),
    ['An IDiscount interface, one class per discount, and a context that holds an IDiscount', 'Make Price a Singleton', 'Wrap Price in a proxy that checks the kind', 'Move the same if/else into a static DiscountFactory and keep the calculation there'],
    'Each algorithm is encapsulated in its own class, so a new discount is a new class (OCP).'),
  Q('l5-46', 'l5', 'In the Strategy slide code, what changes between the two <code>ExecuteStrategy()</code> calls?',
    ['Only the strategy object held by the Context, replaced through SetStrategy', 'The Context class is swapped for a subclass', 'A new Context is created', 'ExecuteStrategy is overridden'],
    'Same context, same call; the algorithm varies independently.'),
  Q('l5-47', 'l5', 'In the Command slide code, which object actually performs the work?',
    ['Receiver', 'Invoker', 'ICommand', 'The client'],
    'Invoker calls Execute, ConcreteCommand forwards to <code>receiver.Action()</code>.'),
  Q('l5-48', 'l5', 'A smart remote has buttons that can be assigned any action, and actions can be queued to run at night. Which pattern?',
    ['Command', 'Strategy', 'Observer', 'Adapter'],
    'Each request becomes an object that can be stored, queued and triggered by an invoker.'),
  Q('l5-49', 'l5', 'Identify the pattern:' + pre(`interface IAction { void Run(); }
class SaveAction : IAction {
    private readonly Editor editor;
    public SaveAction(Editor e) { editor = e; }
    public void Run() { editor.Save(); }
}
class Toolbar {
    private readonly Queue<IAction> pending = new();
    public void Add(IAction a) => pending.Enqueue(a);
    public void Flush() { while (pending.Count > 0) pending.Dequeue().Run(); }
}`),
    ['Command', 'Strategy', 'Observer', 'Factory Method'],
    'The request is an object (SaveAction) with a receiver (Editor), queued by an invoker (Toolbar).'),
  Q('l5-50', 'l5', 'Which pair of pattern and category is <strong>wrong</strong>?',
    ['Decorator: behavioral', 'Builder: creational', 'Proxy: structural', 'Command: behavioral'],
    'Decorator is structural: it composes objects by wrapping.'),
  Q('l5-51', 'l5', 'Why is Strategy, not Command, the better name for interchangeable sorting methods?',
    ['The objects describe different ways of doing the same job, not different requests to queue or trigger', 'Command cannot use an interface', 'Strategy can only have two classes', 'Command is a creational pattern'],
    'Strategy encapsulates how; Command encapsulates what is being requested.'),
  Q('l5-52', 'l5', 'A system has one <code>PrintSpooler</code>, and jobs sent to it are stored as objects and executed one after another. Which two patterns are combined?',
    ['Singleton and Command', 'Factory Method and Adapter', 'Proxy and Builder', 'Observer and Decorator'],
    'One shared spooler (Singleton) holding queued request objects (Command). The lecture notes that patterns can be combined.'),

  // ---- lab
  Q('lab5-1', 'lab5', 'In the lab\'s AppConfig Singleton, what does the keyword <code>sealed</code> do?',
    ['Prevents another class from inheriting from AppConfig', 'Prevents the constructor from being called', 'Makes the field thread safe', 'Stops the Theme field from being changed'],
    'A subclass could otherwise add its own creation path and break the one-instance guarantee.'),
  Q('lab5-2', 'lab5', 'In the lab, what does <code>private static readonly</code> on the instance field mean?',
    ['It stores a shared reference that cannot be reassigned after initialisation', 'The object can only be read, never modified', 'The field is created every time it is read', 'The field is visible to subclasses only'],
    '<code>readonly</code> locks the reference, not the object\'s contents (Theme can still change).'),
  Q('lab5-3', 'lab5', 'Which SOLID principle is violated by a <code>User</code> class that also sends emails and writes logs?',
    ['Single Responsibility', 'Open/Closed', 'Liskov Substitution', 'Dependency Inversion'],
    'The class has several reasons to change. SRP: only one.'),
  Q('lab5-4', 'lab5', 'Business logic depends on an <code>IDatabase</code> interface rather than a specific driver class. Which principle is this?',
    ['Dependency Inversion', 'Interface Segregation', 'Single Responsibility', 'Open/Closed'],
    'High-level modules depend on abstractions, not concrete implementations.'),
  Q('lab5-5', 'lab5', 'Which row of the lab comparison between Simple Factory and Factory Method is correct?',
    ['Simple Factory uses conditional logic; Factory Method uses inheritance and overriding', 'Simple Factory uses inheritance; Factory Method uses conditional logic', 'Both need the existing factory to change when a type is added', 'Factory Method needs a string parameter to choose the class'],
    'Simple Factory selects with if/else (static). Factory Method lets subclasses decide through overriding.'),
  Q('lab5-6', 'lab5', 'A class <code>Printer</code> is forced to implement <code>Fax()</code> and <code>Scan()</code> from one big <code>IMachine</code> interface although it only prints. Which principle suggests splitting the interface?',
    ['Interface Segregation', 'Single Responsibility', 'Open/Closed', 'Liskov Substitution'],
    'Classes should not be forced to depend on methods they do not use.'),
  Q('lab5-7', 'lab5', 'Why does the lab say Factory Method "supports extension" while Simple Factory has "limited" OCP?',
    ['A new type means adding a new creator class, not editing an existing method', 'Factory Method has fewer classes overall', 'Simple Factory cannot return interface types', 'Factory Method avoids using interfaces'],
    'Open for extension (add a class), closed for modification (no edits to existing code).'),
  Q('lab5-8', 'lab5', 'When is Singleton useful, according to the lab?',
    ['Several components must share the same object, e.g. configuration, logging or cache managers', 'It makes every class faster by reusing memory', 'It lets a class be created without a constructor', 'It replaces the need for interfaces'],
    'The lab: useful when multiple components need to share the same object; use it when one shared instance is genuinely required.'),
  Q('lab5-9', 'lab5', 'What does the Facade in the video converter example do?',
    ['Gives the client one Convert method that runs the subsystem steps in the right order', 'Changes the interface of one class so it matches another', 'Adds behaviour to VideoFile at run time', 'Guarantees only one VideoConverter exists'],
    'Facade: a simplified interface to a complex set of classes.'),

  Q('lab6-1', 'lab6', 'What does Abstract Factory let you do?',
    ['Produce families of related objects without specifying their concrete classes', 'Produce one object step by step', 'Ensure one instance of a factory', 'Notify many objects of a change'],
    'The lab definition.'),
  Q('lab6-2', 'lab6', 'After <code>client.SetFactory(new VictorianFurnitureFactory()); client.CreateFurniture();</code> what is printed?',
    ['Sitting on a Victorian chair. then Lying on a Victorian sofa.', 'Sitting on a modern chair. then Lying on a Victorian sofa.', 'Only Sitting on a Victorian chair.', 'Nothing until CreateChair is called by Main'],
    'Both products come from the same factory, so they belong to the same family.'),
  Q('lab6-3', 'lab6', 'Which change adds an ArtDeco style to the furniture shop?',
    ['Add ArtDeco product classes and an ArtDecoFurnitureFactory; the Client is unchanged', 'Add an if/else for ArtDeco inside Client.CreateFurniture', 'Edit ModernFurnitureFactory to return ArtDeco objects', 'Change IChair to include a style parameter'],
    'The client depends only on IFurnitureFactory and the product interfaces.'),
  Q('lab6-4', 'lab6', 'According to the lab table, which mechanism does Abstract Factory use, compared with Factory Method?',
    ['Composition, while Factory Method uses inheritance', 'Inheritance, while Factory Method uses composition', 'Conditional logic, while Factory Method uses a string', 'Both use only static methods'],
    'The client holds a factory object; Factory Method relies on subclasses overriding a method.'),
  Q('lab6-5', 'lab6', 'In the XML to JSON example, which class is the <strong>Adaptee</strong>?',
    ['AnalyticsService', 'XmlToJsonAdapter', 'ITarget', 'Program'],
    'The existing service with the incompatible JSON interface.'),
  Q('lab6-6', 'lab6', 'Where is the bug?' + pre(`class XmlToJsonAdapter : ITarget {
    private AnalyticsService _service;
    public XmlToJsonAdapter(AnalyticsService s) { _service = s; }
    public void AnalyzeData(string xmlData) {
        string jsonData = ConvertXmlToJson(xmlData);
        _service.AnalyzeDataJson(xmlData);
    }
}`),
    ['The service is given xmlData instead of the converted jsonData', 'The adapter must inherit from AnalyticsService', 'ITarget must declare AnalyzeDataJson', 'The constructor must be private'],
    'The adapter must translate and then delegate the translated data.'),
  Q('lab6-7', 'lab6', 'Which statement matches the lab comparison of Adapter and Facade?',
    ['Adapter focuses on compatibility; Facade focuses on simplicity', 'Adapter simplifies a subsystem; Facade converts data formats', 'Both exist to notify subscribers', 'Facade requires source code of the library to be changed'],
    'Incompatible interface versus complex interface.'),
  Q('lab6-8', 'lab6', 'In the YouTube program, Ali and Sara subscribe, a video is uploaded, Ali unsubscribes, and a second video is uploaded. How many "notified" lines are printed in total?',
    ['3', '4', '2', '5'],
    'Two for the first video (Ali, Sara) and one for the second (Sara).'),
  Q('lab6-9', 'lab6', 'In the electronics store problem, why is "notify every customer" a bad solution?',
    ['It sends messages to people who are not interested', 'Customers have to visit the store repeatedly', 'It requires one class per customer', 'It breaks the Singleton pattern'],
    'Repeated visits are the other bad option. Observer notifies only subscribers.'),
];

// ---------------------------------------------------------------- GLOSSARY
export const glossary = [
  ['Design pattern', 'Reusable, language-independent blueprint for a common design problem; not ready-made code.', 'l5'],
  ['Creational pattern', 'Pattern about how objects are created (Singleton, Factory Method, Builder).', 'l5'],
  ['Structural pattern', 'Pattern about composing classes/objects into larger structures (Adapter, Decorator, Proxy).', 'l5'],
  ['Behavioral pattern', 'Pattern about how objects communicate (Observer, Strategy, Command).', 'l5'],
  ['Singleton', 'Ensures a class has only one instance and provides a global point of access to it.', 'l5'],
  ['Private constructor', 'Singleton part 1: stops outside code from calling <code>new</code>.', 'l5'],
  ['Lazy initialisation', 'The instance is created on first use (<code>if (instance == null)</code>). Not thread safe by itself.', 'l5'],
  ['Eager initialisation', 'Instance created at declaration (<code>static readonly ... = new ...()</code>). Thread safe, may be created unused.', 'l5'],
  ['Thread safety (lock)', '<code>lock</code> / <code>synchronized</code> makes threads take turns so only one instance is created.', 'l5'],
  ['Factory Method', 'Defines an interface for creating objects but lets subclasses decide which class to instantiate.', 'l5'],
  ['Product / ConcreteProduct', 'The interface the client uses, and the real classes that implement it.', 'l5'],
  ['Creator / ConcreteCreator', 'Abstract class declaring the factory method, and subclasses that override it to return a ConcreteProduct.', 'l5'],
  ['Builder', 'Separates construction of a complex object from its representation; the same process can create different representations.', 'l5'],
  ['Director', 'Builder role that calls the building steps in order.', 'l5'],
  ['Adapter', 'Converts the interface of a class into another interface that clients expect.', 'l5'],
  ['Adaptee', 'The existing class with the incompatible interface that an Adapter wraps.', 'l5'],
  ['Decorator', 'Adds responsibilities to objects dynamically by wrapping them.', 'l5'],
  ['Proxy', 'Surrogate or placeholder for another object that controls access to it.', 'l5'],
  ['Observer', 'One-to-many dependency: when one object changes state, all dependents are notified.', 'l5'],
  ['Subject (Publisher)', 'The observed object; keeps the subscriber list and notifies it.', 'l5'],
  ['Strategy', 'A family of encapsulated, interchangeable algorithms.', 'l5'],
  ['Context', 'Strategy role that holds a strategy and delegates to it.', 'l5'],
  ['Command', 'A request encapsulated as an object, so it can be queued or passed around.', 'l5'],
  ['Invoker / Receiver', 'Command roles: the Invoker triggers the command, the Receiver does the work.', 'l5'],
  ['Facade', 'Simplified interface to a complex set of classes.', 'lab5'],
  ['Iterator', 'Traverses a collection without exposing how it is stored.', 'lab5'],
  ['Abstract Factory', 'Creates families of related objects without specifying their concrete classes.', 'lab6'],
  ['Product family', 'Related products in one variant that must match, e.g. Modern chair and Modern sofa.', 'lab6'],
  ['Target interface', 'The interface the client understands, which the Adapter implements.', 'lab6'],
  ['Simple Factory', 'One method selects a concrete class with if/else; centralises creation but violates OCP.', 'lab5'],
  ['Open/Closed Principle', 'Open for extension, closed for modification: add new classes instead of editing old ones.', 'lab5'],
  ['SOLID', 'Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.', 'lab5'],
  ['sealed / final', 'Class modifier that prevents inheritance (C# sealed, Java final).', 'lab5'],
  ['static readonly', 'Field set once at static initialisation and never reassigned (Java: static final).', 'lab5'],
];

// ---------------------------------------------------------------- CHEAT SHEET
export const cheat = [
  ['l5', 'Creational: Singleton', [
    'Pattern = reusable, language-independent blueprint for a common problem.',
    'Categories: Creational (creation), Structural (composition), Behavioral (communication).',
    'Coding questions focus mainly on Singleton and Factory.',
    'Singleton = one instance + global access point.',
    '3 parts: private ctor, private static field, public static accessor (+ null check if lazy).',
    'Lazy (if null) is NOT thread safe: two threads can each create an object.',
    'Fixes: lock / synchronized, or eager static readonly (lab, thread safe).',
    'Use for config, logger, cache, connection. Not for entities with many instances.',
  ]],
  ['l5', 'Creational: Factory Method and Builder', [
    'Subclasses decide which class to instantiate; client never calls new ConcreteProduct().',
    'Roles: Product (interface), ConcreteProduct, Creator (abstract, FactoryMethod()), ConcreteCreator (override, return new X()).',
    'Add a product = add ConcreteProduct + ConcreteCreator, edit nothing (OCP).',
    'Spot: abstract method returning an interface + subclasses returning new X().',
    'Exam: any language; name roles in comments; show usage with Creator-typed variable.',
    'Builder: Product, Builder (BuildPartA/B, GetResult), ConcreteBuilder, Director (order of steps).',
  ]],
  ['l5', 'Structural: Adapter, Decorator, Proxy', [
    'Adapter: incompatible interface. Target, Adapter (holds Adaptee), Adaptee. Translate then delegate.',
    'Decorator: add behaviour at run time. Same interface + holds one; base.Operation() then extra.',
    'Proxy: control access. Same interface as RealSubject; check/log/load, then delegate.',
    'Facade (lab): simplify many subsystem classes behind one method.',
  ]],
  ['l5', 'Behavioral: Observer, Strategy, Command', [
    'Observer: one-to-many. Attach/Detach/Notify loop over List<IObserver>, each gets Update().',
    'Strategy: interchangeable algorithms. Context + IStrategy + SetStrategy; replaces if/else.',
    'Command: request as object. Invoker -> ICommand.Execute() -> Receiver.Action(). Queue it.',
    'Strategy = how to do a job; Command = what is requested.',
  ]],
  ['lab5', 'Lab: Singleton, Factory, SOLID', [
    'AppConfig: sealed class, private static readonly instance, private ctor, public static Instance.',
    'ReferenceEquals(c1, c2) is True; change via c1 visible via c2.',
    'Simple Factory = static if/else; adding Airplane edits it, violating OCP.',
    'Factory Method = inheritance/overriding; add AirLogistics + Airplane only.',
    'SOLID: SRP one reason to change, OCP extend not modify, LSP substitutable, ISP small interfaces, DIP depend on abstractions.',
    'Facade: VideoConverter.Convert() hides codec extraction, reading and converting.',
    'Iterator (hidden slides): traverse without exposing the structure; MoveNext / Current.',
  ]],
  ['lab6', 'Lab: Abstract Factory, Adapter, Observer', [
    'Abstract Factory: IFurnitureFactory (CreateChair, CreateSofa), one concrete factory per style; client holds the factory.',
    'Factory Method = one product, inheritance. Abstract Factory = families, composition.',
    'XML to JSON: XmlToJsonAdapter : ITarget wraps AnalyticsService.',
    'Adapter = compatibility; Facade = simplicity.',
    'YouTubeChannel: Subscribe, Unsubscribe, Notify; UploadVideo calls Notify. Unsubscribed users get nothing later.',
  ]],
];
