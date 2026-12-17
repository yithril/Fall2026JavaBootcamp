# Lesson 4: "Singleton" does not mean one per class

**Question:** you call a payment company and a shipping company. Both need a `RestClient`, configured differently.

## Run it

```
./mvnw spring-boot:run
./mvnw test
```

On Windows PowerShell use `.\mvnw.cmd`. Uses ports 9001 and 9002 for the pretend vendors.

## The point

A Spring singleton is one instance **per bean definition, per application context**.
`paymentClient` and `shippingClient` are two definitions, so there are two objects, each created once.

## Why not one shared client, or a new one per call?

- One shared client cannot have two base URLs, two timeouts or two sets of credentials.
  In real code each vendor's API key is set here, and must never be sent to the other vendor.
- A new client per call repeats the setup on every request and scatters the configuration.
- A slow shipping API should not force a short timeout on payments.

## Try it

1. Remove the `@Qualifier` annotations and rename the parameters to `paymentClient` and `shippingClient`.
   It still works, by matching bean names. Now rename one to `payments` and read the startup error.
2. Call `paymentClient(...)` from another `@Bean` method. Then change `@Configuration` to `@Component`
   and compare which object you get.
