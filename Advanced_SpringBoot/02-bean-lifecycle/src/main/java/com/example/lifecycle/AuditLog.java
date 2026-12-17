package com.example.lifecycle;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.BufferedWriter;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.List;

/**
 * Writing to disk for every event is slow, so events are collected and written in batches.
 * That means the last few events only exist in memory until somebody flushes them.
 */
@Component
public class AuditLog {
    static final int BATCH_SIZE = 10;

    private final Path file;
    private final List<String> buffer = new ArrayList<>();
    private BufferedWriter writer;

    public AuditLog(@Value("${audit.file}") Path file) {
        this.file = file;
        System.out.println("1. AuditLog constructor: dependencies received, nothing opened yet");
    }

    @PostConstruct
    void open() throws IOException {
        writer = Files.newBufferedWriter(file, StandardCharsets.UTF_8,
                StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        System.out.println("2. AuditLog @PostConstruct: file opened");
    }

    public synchronized void record(String event) {
        buffer.add(event);
        if (buffer.size() >= BATCH_SIZE) {
            flush();
        }
    }

    private synchronized void flush() {
        try {
            for (String event : buffer) {
                writer.write(event);
                writer.newLine();
            }
            writer.flush();
            buffer.clear();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    @PreDestroy
    synchronized void close() throws IOException {
        System.out.println("5. AuditLog @PreDestroy: writing " + buffer.size() + " buffered events");
        flush();
        writer.close();
    }
}
