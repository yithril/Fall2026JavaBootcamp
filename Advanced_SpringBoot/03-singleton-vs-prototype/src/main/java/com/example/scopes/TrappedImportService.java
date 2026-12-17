package com.example.scopes;

import org.springframework.stereotype.Service;

import java.util.List;

/** THE TRAP: this singleton is built once, so it receives one ImportJob and keeps it forever. */
@Service
public class TrappedImportService {
    private final ImportJob job;

    public TrappedImportService(ImportJob job) {
        this.job = job;
    }

    public ImportResult importRows(List<String> rows) {
        return job.run(rows);
    }
}
