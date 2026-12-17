package com.example.di.spring;

public interface PaymentGateway {
    void charge(String customer, int cents);

    void refund(String customer, int cents);
}
