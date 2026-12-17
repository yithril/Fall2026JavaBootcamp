# Lesson 3: Singleton vs prototype

**Question:** does this object hold state, and whose state is it?

## Run it

```
./mvnw spring-boot:run
./mvnw test
```

On Windows PowerShell use `.\mvnw.cmd`. In the output, look at what Bob is told about Bob's file.

## The classes

| Class | Scope | Why |
|---|---|---|
| `EmailValidator` | singleton | Nothing changes inside it |
| `CustomerRepository` | singleton | Holds state that **everyone** should share (and is thread-safe) |
| `ImportJob` | prototype | Holds state belonging to **one** import |
| `BrokenImporter` | singleton | Bug: Bob sees Alice's errors |
| `TrappedImportService` | singleton | Bug: a prototype injected once is never replaced |
| `ImportService` | singleton | Fix: `ObjectProvider.getObject()` gives a new job |

With two imports at the same moment the broken versions are worse: `ArrayList` and `int++` are not thread-safe.

## When is prototype worth it?

Often a **local variable** is enough: create the error list inside `importRows` and stay singleton.
Reach for a prototype when one job's state is shared across several methods **and** the job needs injected beans.
If it needs no beans, plain `new` is fine.

Spring creates and initializes prototypes but does not track them afterwards, so `@PreDestroy` is never called.

## Try it

1. Fix `BrokenImporter` without changing its scope.
2. Add `@PreDestroy` to `ImportJob` and confirm it never prints.
