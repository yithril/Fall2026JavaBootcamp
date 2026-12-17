package com.example.clients;

import com.sun.net.httpserver.HttpServer;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.web.client.RestClient;

import java.io.IOException;

@SpringBootApplication
public class ClientsApplication {
    public static void main(String[] args) throws IOException {
        HttpServer payments = FakeVendors.start(9001, "/charge", "payment accepted");
        HttpServer shipping = FakeVendors.start(9002, "/label", "label printed");

        SpringApplication app = new SpringApplication(ClientsApplication.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        try (ConfigurableApplicationContext context = app.run(args)) {
            context.getBeansOfType(RestClient.class)
                    .forEach((name, client) -> System.out.println(name + " -> " + client));
            System.out.println(context.getBean(CheckoutService.class).checkout());
        } finally {
            payments.stop(0);
            shipping.stop(0);
        }
    }
}
