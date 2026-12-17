package com.example.di.spring;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

@SpringBootApplication
public class SpringMain {
    public static void main(String[] args) {
        try (ConfigurableApplicationContext context = SpringApplication.run(SpringMain.class, args)) {
            context.getBean(CheckoutService.class).checkout("Ada", 2500);
            context.getBean(RefundService.class).refund("Ada", 500);
        }
    }
}
