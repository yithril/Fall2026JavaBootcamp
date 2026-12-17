package com.example.scopes;

import org.springframework.beans.factory.config.ConfigurableBeanFactory;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/** Prototype: one object per import, with its own progress, and still injected by Spring. */
@Component
@Scope(ConfigurableBeanFactory.SCOPE_PROTOTYPE)
public class ImportJob {
    private final CustomerRepository repository;
    private final EmailValidator validator;
    private final List<String> errors = new ArrayList<>();
    private int imported;

    public ImportJob(CustomerRepository repository, EmailValidator validator) {
        this.repository = repository;
        this.validator = validator;
    }

    public ImportResult run(List<String> rows) {
        rows.forEach(this::importRow);
        return new ImportResult(imported, List.copyOf(errors));
    }

    private void importRow(String row) {
        if (validator.isValid(row)) {
            repository.save(row);
            imported++;
        } else {
            errors.add("Bad email: " + row);
        }
    }
}
