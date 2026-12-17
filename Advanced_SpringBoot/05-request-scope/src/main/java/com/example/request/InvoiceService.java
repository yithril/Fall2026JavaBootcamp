package com.example.request;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

/**
 * A singleton that can see per-request data. What Spring injects here is a proxy,
 * which forwards each call to the RequestContext of whichever request is running.
 */
@Service
public class InvoiceService {
    private static final Map<String, List<String>> INVOICES = Map.of(
            "acme", List.of("ACME-001", "ACME-002"),
            "globex", List.of("GLOBEX-001"));

    private final RequestContext context;

    public InvoiceService(RequestContext context) {
        this.context = context;
    }

    public List<String> myInvoices() {
        System.out.println("[" + context.getRequestId() + "] listing invoices for " + context.getTenant());
        return INVOICES.getOrDefault(context.getTenant(), List.of());
    }
}
