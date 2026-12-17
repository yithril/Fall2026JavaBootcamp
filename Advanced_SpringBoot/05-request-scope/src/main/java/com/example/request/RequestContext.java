package com.example.request;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.RequestScope;

/** Facts about the current HTTP request. A new one per request, thrown away afterwards. */
@Component
@RequestScope
public class RequestContext {
    private String tenant;
    private String requestId;

    public String getTenant() {
        return tenant;
    }

    public void setTenant(String tenant) {
        this.tenant = tenant;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }
}
