package com.example.clients;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class CheckoutService {
    private final RestClient payments;
    private final RestClient shipping;

    public CheckoutService(@Qualifier("paymentClient") RestClient payments,
                           @Qualifier("shippingClient") RestClient shipping) {
        this.payments = payments;
        this.shipping = shipping;
    }

    public String checkout() {
        String payment = payments.get().uri("/charge").retrieve().body(String.class);
        String label = shipping.get().uri("/label").retrieve().body(String.class);
        return payment + " / " + label;
    }
}
