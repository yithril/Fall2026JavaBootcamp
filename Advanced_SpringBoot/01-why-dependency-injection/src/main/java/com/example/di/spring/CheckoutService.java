package com.example.di.spring;

import org.springframework.stereotype.Service;

@Service
public class CheckoutService {
    private final PaymentGateway gateway;

    public CheckoutService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    public void checkout(String customer, int cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        gateway.charge(customer, cents);
    }
}
