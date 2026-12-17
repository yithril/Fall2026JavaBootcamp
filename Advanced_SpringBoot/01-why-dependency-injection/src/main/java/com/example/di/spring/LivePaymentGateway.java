package com.example.di.spring;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class LivePaymentGateway implements PaymentGateway {
    private final String apiKey;
    private final AuditLog auditLog;

    // AuditLog was a "new requirement". Only this constructor had to change.
    // A class with one constructor does not need @Autowired.
    public LivePaymentGateway(@Value("${payment.api-key}") String apiKey, AuditLog auditLog) {
        this.apiKey = apiKey;
        this.auditLog = auditLog;
    }

    @Override
    public void charge(String customer, int cents) {
        auditLog.record("charge " + cents + " cents to " + customer);
    }

    @Override
    public void refund(String customer, int cents) {
        auditLog.record("refund " + cents + " cents to " + customer);
    }
}
