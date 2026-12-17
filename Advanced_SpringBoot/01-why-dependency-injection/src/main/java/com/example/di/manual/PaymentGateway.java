package com.example.di.manual;

public class PaymentGateway {
    private final String apiKey;

    public PaymentGateway(String apiKey) {
        this.apiKey = apiKey;
    }

    public void charge(String customer, int cents) {
        System.out.println("REAL charge of " + cents + " cents to " + customer + " using key " + apiKey);
    }

    public void refund(String customer, int cents) {
        System.out.println("REAL refund of " + cents + " cents to " + customer);
    }
}
