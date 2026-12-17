# Lesson 5: Request scope

**Question:** many layers need to know who is asking. Do you pass `tenant` through every method, or store it where?

## Run it

```
./mvnw spring-boot:run
curl -i -H "X-Tenant: acme" http://localhost:8080/invoices
curl -i -H "X-Tenant: globex" http://localhost:8080/invoices
./mvnw test
```

On Windows PowerShell use `.\mvnw.cmd` and `curl.exe`.

## The choice

| Option | Problem |
|---|---|
| Field on a singleton | Simultaneous requests overwrite each other: one customer sees another's invoices |
| Parameter on every method | Safe and explicit, but noisy when many layers need it. Fine for small apps |
| Request-scoped bean | One per request, readable from singletons |

## Things to notice

- A singleton is built at startup, when no request exists. Spring injects a **proxy** that finds the current object.
  That is why this works and the prototype trap in lesson 3 does not happen.
- It only works on a thread that is handling a request. A background job or `@Async` method gets an error.
- Spring Security and logging tools (MDC) solve the same problem for user identity and request IDs.

## Try it

1. Replace `@RequestScope` with nothing (singleton), then explain why the tests can still pass even though the code is unsafe.
2. Call `myInvoices()` from a `@PostConstruct` method and read the error.
