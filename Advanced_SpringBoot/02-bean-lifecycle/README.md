# Lesson 2: The bean lifecycle

**Question:** what happens between Spring creating an object and the app shutting down, and why care?

## Run it

```
./mvnw spring-boot:run
./mvnw test
```

On Windows PowerShell use `.\mvnw.cmd`. Follow the numbered lines in the console, then open `audit.log`.

## The order

| Step | Hook | Use it for |
|---|---|---|
| 1 | Constructor | Store dependencies. Keep it cheap. |
| 2 | `@PostConstruct` | Set up this bean: open a file, load a lookup table, validate config |
| 3 | `SmartLifecycle.start()` | Begin taking work, once **all** beans exist |
| 4 | `SmartLifecycle.stop()` | Stop taking work and finish what is in progress |
| 5 | `@PreDestroy` | Release resources and flush buffers |

`OrderConsumer` depends on `AuditLog`, so Spring creates `AuditLog` first and destroys it last.

## Why it matters

- 25 orders with a batch size of 10 leaves 5 in memory. Without `@PreDestroy` they vanish, with no error.
- A thread that is never stopped can keep the app from exiting.
- Every redeploy is a shutdown, so these bugs happen on ordinary release days.

## Limits

- `@PreDestroy` does **not** run if the process is force-killed (`kill -9`, power loss).
  Data that must never be lost has to be written immediately.
- `@Transactional` and similar annotations are not active inside your own `@PostConstruct`.
- Spring does not call `@PreDestroy` on prototype beans (lesson 3).

## Try it

1. Comment out `@PreDestroy`, run again, and count the lines added to `audit.log`. Run the test too.
2. Move the thread start into the constructor. What could go wrong if the worker needed a bean that is not ready?
3. Delete the `|| !queue.isEmpty()` condition. What happens to queued orders?
