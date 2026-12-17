package com.example.di.manual;

public class CheckoutService {
    // This class now has to know how to BUILD a gateway, including its secret key.
    private final PaymentGateway gateway = new PaymentGateway("sk_live_123");

    public void checkout(String customer, int cents) {
        gateway.charge(customer, cents);
    }
}
