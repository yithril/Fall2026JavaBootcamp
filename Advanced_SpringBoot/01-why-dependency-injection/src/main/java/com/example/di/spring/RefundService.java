package com.example.di.spring;

import org.springframework.stereotype.Service;

@Service
public class RefundService {
    private final PaymentGateway gateway;

    public RefundService(PaymentGateway gateway) {
        this.gateway = gateway;
    }

    public void refund(String customer, int cents) {
        gateway.refund(customer, cents);
    }
}
