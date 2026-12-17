package com.example.session;

import org.springframework.stereotype.Component;
import org.springframework.web.context.annotation.SessionScope;

import java.io.Serializable;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/** One per visitor, kept between their requests until the session expires. */
@Component
@SessionScope
public class ShoppingCart implements Serializable {
    private final List<String> items = new CopyOnWriteArrayList<>();

    public void add(String item) {
        items.add(item);
    }

    public List<String> items() {
        return List.copyOf(items);
    }
}
