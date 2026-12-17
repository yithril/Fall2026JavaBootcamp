package com.example.di.manual;

public class RefundService {
    // The same construction code, copied. A second gateway object, too.
    private final PaymentGateway gateway = new PaymentGateway("sk_live_123");

    public void refund(String customer, int cents) {
        gateway.refund(customer, cents);
    }
}
