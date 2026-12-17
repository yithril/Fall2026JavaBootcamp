package com.example.scopes;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/** THE BUG: a singleton holding data that belongs to one import. */
@Service
public class BrokenImporter {
    private final CustomerRepository repository;
    private final EmailValidator validator;
    private final List<String> errors = new ArrayList<>();
    private int imported;

    public BrokenImporter(CustomerRepository repository, EmailValidator validator) {
        this.repository = repository;
        this.validator = validator;
    }

    public ImportResult importRows(List<String> rows) {
        for (String row : rows) {
            if (validator.isValid(row)) {
                repository.save(row);
                imported++;
            } else {
                errors.add("Bad email: " + row);
            }
        }
        return new ImportResult(imported, List.copyOf(errors));
    }
}
