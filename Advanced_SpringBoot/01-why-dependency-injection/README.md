# Lesson 1: Why not just `new` it?

**Question:** `private final PaymentGateway gateway = new PaymentGateway("...");` works. Why bother with Spring?

## Run it

```
./mvnw compile exec:java -Dexec.mainClass=com.example.di.manual.ManualMain
./mvnw spring-boot:run
./mvnw test
```

On Windows PowerShell use `.\mvnw.cmd` and put quotes around the `-D` argument.

## Compare `manual` and `spring`

| Problem | `manual` | `spring` |
|---|---|---|
| Gateway now needs an `AuditLog` | Edit every class that says `new PaymentGateway(...)` | Edit one constructor |
| Secret key | Hard-coded, copied twice | One property, different per environment |
| Testing checkout | Charges the real gateway | Pass in `FakeGateway` |
| Number of gateway objects | One per service | One, shared |

## Things to notice

- The fix is **passing dependencies in**. Spring is the thing that does the passing for you.
  You could write `new CheckoutService(new LivePaymentGateway(key, new AuditLog()))` yourself,
  and in a small program that is fine. It gets painful when the graph is large.
- With `new` inside the class you cannot simply hand a test a fake. Mockito's `mockConstruction` can
  intercept it, but that is a workaround: the test has to know how the class builds its insides.
- `@Autowired` is not needed when a class has one constructor.
- Spring can only add behaviour (`@Transactional`, `@Async`, `@PostConstruct`) to objects it creates.
  Those annotations do nothing on an object you `new` yourself.
- `new` is still right for plain data objects: a `List`, a DTO, a `Money` value.

## Try it

1. Give `PaymentGateway` in `manual` an `AuditLog` constructor argument. Count the files you edit.
2. Add a third service that needs payments to both packages. Compare the work.
