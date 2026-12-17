package com.example.scopes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ConfigurableApplicationContext;

import java.util.List;

@SpringBootApplication
public class ScopesApplication {
    public static void main(String[] args) {
        try (ConfigurableApplicationContext context = SpringApplication.run(ScopesApplication.class, args)) {
            List<String> aliceFile = List.of("ann@example.com", "alice-typo");
            List<String> bobFile = List.of("ben@example.com");

            BrokenImporter broken = context.getBean(BrokenImporter.class);
            System.out.println("broken  Alice: " + broken.importRows(aliceFile));
            System.out.println("broken  Bob:   " + broken.importRows(bobFile));

            TrappedImportService trapped = context.getBean(TrappedImportService.class);
            System.out.println("trapped Alice: " + trapped.importRows(aliceFile));
            System.out.println("trapped Bob:   " + trapped.importRows(bobFile));

            ImportService fixed = context.getBean(ImportService.class);
            System.out.println("fixed   Alice: " + fixed.importRows(aliceFile));
            System.out.println("fixed   Bob:   " + fixed.importRows(bobFile));
        }
    }
}
