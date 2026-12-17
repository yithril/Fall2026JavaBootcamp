package com.example.scopes;

import org.springframework.stereotype.Component;

/** Singleton: no fields that change, so sharing it is free. */
@Component
public class EmailValidator {
    public boolean isValid(String email) {
        return email.matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+");
    }
}
