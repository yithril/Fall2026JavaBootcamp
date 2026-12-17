package com.example.clients;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.web.client.RestClient;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE)
class ClientsTest {

    @Autowired ApplicationContext context;
    @Autowired CheckoutService checkout;

    @Test
    void sameClassTwoSingletons() {
        Object payment = context.getBean("paymentClient");
        assertSame(payment, context.getBean("paymentClient"));
        assertNotSame(payment, context.getBean("shippingClient"));
        assertEquals(2, context.getBeansOfType(RestClient.class).size());
    }

    @Test
    void eachClientTalksToItsOwnVendor() throws IOException {
        HttpServer payments = FakeVendors.start(9001, "/charge", "paid");
        HttpServer shipping = FakeVendors.start(9002, "/label", "shipped");
        try {
            assertEquals("paid / shipped", checkout.checkout());
        } finally {
            payments.stop(0);
            shipping.stop(0);
        }
    }
}
