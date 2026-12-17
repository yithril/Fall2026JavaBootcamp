package com.example.session;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;

@SpringBootTest
@AutoConfigureMockMvc
class SessionScopeTest {

    @Autowired MockMvc mvc;

    @Test
    void cartFollowsTheSession() throws Exception {
        MockHttpSession alice = new MockHttpSession();
        MockHttpSession bob = new MockHttpSession();

        mvc.perform(post("/cart/book").session(alice));

        mvc.perform(get("/cart").session(alice)).andExpect(content().json("[\"book\"]", true));
        mvc.perform(get("/cart").session(bob)).andExpect(content().json("[]", true));
    }
}
