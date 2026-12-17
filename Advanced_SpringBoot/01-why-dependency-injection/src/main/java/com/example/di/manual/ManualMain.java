package com.example.di.manual;

public class ManualMain {
    public static void main(String[] args) {
        new CheckoutService().checkout("Ada", 2500);
        new RefundService().refund("Ada", 500);
    }
}
