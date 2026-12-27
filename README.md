# Interactive Web Application: Software Construction & Testing (Final)

An interactive study companion for **Software Construction & Testing** (GIU, Winter 2026, Dr. Ahmed Maghawry): all nine lectures and ten labs turned into notes you can play with, built for the comprehensive final (first made for the midterm).

**Scope follows the course email:** the final is comprehensive (all lectures), in the midterm's format: MCQs, critical analysis, real-life scenarios, coding, and identifying and correcting code errors. Coding questions focus mainly on design patterns, especially **Singleton** and **Factory**. Labs are about 20% or less of the exam.

## What's inside

| Area | Content |
|---|---|
| **Lectures 1-9** | Construction & testing, imperative vs declarative, functional programming (fundamentals and advanced), design patterns (all nine, with Singleton and Factory in depth), design abstractions and layered design, design by contract, TDD / integration / end-to-end testing, code deployment |
| **Labs 1-10** | Methodologies, code quality, FP in JavaScript, specifications, C# design patterns I and II, manual testing and test-case techniques (EP, BVA, decision tables, bug reports), Jest & Supertest, Playwright, k6 performance testing |
| **Simulators** | 74 in total: methodology picker, interactive V-model, equivalence partitions and boundary values, decision tables, imperative vs declarative stepper, pure vs impure, map/filter/reduce pipeline, recursion call stack, currying and bind, a Singleton thread race, "add Airplane" for the Open/Closed Principle, Observer, Strategy, Decorator and Adapter playgrounds, layered request flow, contract checker, TDD red-green-refactor, Jest matchers and hooks, Playwright locators, deployment pipeline, k6 load shapes and percentiles |
| **Code lab** | Find-and-fix-the-bug, predict-the-output and write-the-code exercises in C#, Java and JavaScript, each with a model answer |
| **Practice** | Exam-style questions with explanations, flashcards with spaced repetition, a searchable glossary and a printable cheat sheet |

Progress (sections understood, quiz history, flashcard boxes, solved exercises) is saved in your browser's local storage.

## Run it

Static site, no build step. ES modules need to be served over HTTP:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html
css/                 styles, quiz, motion
js/app.js            router, home, module pages, quiz, flashcards, glossary, cheat sheet, search
js/codelab-view.js   the Code lab page
js/content/u1-u9.js  one file per lecture with its labs: notes, questions, glossary, cheat sheet
js/content/codelab.js  bug-fix, trace and coding exercises
js/widgets/w-u1-u9.js  the simulators
js/store.js          local progress
js/viz.js            SVG and helper functions
```

## Credits

The app framework (layout, router, quiz, flashcards, motion, service worker) is adapted from [Ahmed Atef Youssef's Data Engineering & Visualization study app](https://github.com/ahmedatefyoussef/Interactive-Web-Application-Data-Engineering-Visualization-Midterm). Course content and simulators are new.
