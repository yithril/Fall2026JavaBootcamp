# Lesson 6: Session scope

**Question:** where do you keep a visitor's cart between requests?

## Run it

```
./mvnw spring-boot:run
curl -c jar.txt -b jar.txt -X POST http://localhost:8080/cart/book
curl -c jar.txt -b jar.txt http://localhost:8080/cart
curl http://localhost:8080/cart
./mvnw test
```

The last `curl` sends no cookie, so it gets an empty cart. On Windows PowerShell use `.\mvnw.cmd` and `curl.exe`.

## Break it with two servers

Leave the first app running and start a second:

```
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
curl -b jar.txt http://localhost:8081/cart
```

The cart is empty: it lives in the first server's memory. This is what happens behind a load balancer.

## When to choose it

| Option | Good for | Cost |
|---|---|---|
| Session scope | One server, short-lived data that is fine to lose | Lost on restart, uses server memory |
| Shared session store (Spring Session with Redis) | Several servers | Extra infrastructure |
| Database | Carts that must survive or follow the user across devices | Most code |

Many REST APIs avoid server sessions altogether for these reasons.
