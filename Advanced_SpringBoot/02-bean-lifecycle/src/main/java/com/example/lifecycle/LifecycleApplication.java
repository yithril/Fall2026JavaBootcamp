package com.example.lifecycle;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

@SpringBootApplication
public class LifecycleApplication {
    public static void main(String[] args) {
        ConfigurableApplicationContext context = SpringApplication.run(LifecycleApplication.class, args);
        OrderConsumer consumer = context.getBean(OrderConsumer.class);
        for (int i = 1; i <= 25; i++) {
            consumer.submit("order-" + i);
        }
        context.close(); // runs steps 4 and 5
    }
}
