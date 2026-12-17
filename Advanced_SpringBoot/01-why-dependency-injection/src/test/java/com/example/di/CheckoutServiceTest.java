package com.example.di;

import com.example.di.spring.CheckoutService;
import com.example.di.spring.PaymentGateway;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

/** No Spring here. Because the dependency is passed in, a test can pass in a fake. */
class CheckoutServiceTest {

    static class FakeGateway implements PaymentGateway {
        final List<Integer> charges = new ArrayList<>();

        public void charge(String customer, int cents) {
            charges.add(cents);
        }

        public void refund(String customer, int cents) {
        }
    }

    private final FakeGateway gateway = new FakeGateway();
    private final CheckoutService checkout = new CheckoutService(gateway);

    @Test
    void chargesTheCustomer() {
        checkout.checkout("Ada", 2500);
        assertEquals(List.of(2500), gateway.charges);
    }

    @Test
    void neverChargesAnInvalidAmount() {
        assertThrows(IllegalArgumentException.class, () -> checkout.checkout("Ada", -1));
        assertEquals(List.of(), gateway.charges);
    }
}
