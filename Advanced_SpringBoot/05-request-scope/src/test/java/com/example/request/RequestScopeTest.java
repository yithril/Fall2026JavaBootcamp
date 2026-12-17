package com.example.request;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

@SpringBootTest
@AutoConfigureMockMvc
class RequestScopeTest {

    @Autowired MockMvc mvc;

    @Test
    void eachRequestSeesOnlyItsOwnTenant() throws Exception {
        mvc.perform(get("/invoices").header("X-Tenant", "acme"))
                .andExpect(content().json("[\"ACME-001\",\"ACME-002\"]", true));
        mvc.perform(get("/invoices").header("X-Tenant", "globex"))
                .andExpect(content().json("[\"GLOBEX-001\"]", true));
        mvc.perform(get("/invoices"))
                .andExpect(content().json("[]", true));
    }
}
