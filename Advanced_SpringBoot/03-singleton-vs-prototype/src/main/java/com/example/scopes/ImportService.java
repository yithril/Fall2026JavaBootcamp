package com.example.scopes;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ImportService {
    private final ObjectProvider<ImportJob> jobs;

    public ImportService(ObjectProvider<ImportJob> jobs) {
        this.jobs = jobs;
    }

    public ImportResult importRows(List<String> rows) {
        return jobs.getObject().run(rows); // a new job every call
    }
}
