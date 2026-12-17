package com.example.scopes;

import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/** Singleton: every caller must see the same data. */
@Repository
public class CustomerRepository {
    private final List<String> emails = new CopyOnWriteArrayList<>();

    public void save(String email) {
        emails.add(email);
    }

    public List<String> findAll() {
        return List.copyOf(emails);
    }
}
