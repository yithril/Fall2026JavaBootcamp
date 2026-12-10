package org.example;

import java.util.Scanner;

final class YouTryMenu {
    private YouTryMenu() {
    }

    static void run(Scanner scanner, AppConfig config, UnsafeQueryManager unsafe, SafeQueryManager safe) {
        while (true) {
            printMenu();
            Console.print(Console.label("Select: "));
            String choice = scanner.nextLine().trim();

            switch (choice) {
                case "0" -> {
                    return;
                }
                case "1" -> runAttempt(scanner, config, unsafe, safe, false);
                case "2" -> runAttempt(scanner, config, unsafe, safe, true);
                default -> Console.println(Console.unsafeMode("Invalid choice.") + "\n");
            }
        }
    }

    private static void printMenu() {
        Console.println("");
        Console.println(Console.title("--- You Try ---"));
        Console.println(Console.dim("  Enter your own EmployeeID and see what happens."));
        Console.println(String.format("  1. %s %s", "Unsafe mode", Console.unsafeMode("[concatenation]")));
        Console.println(String.format("  2. %s %s", "Safe mode", Console.safeMode("[parameterized]")));
        Console.println(Console.dim("  0. Back to main menu"));
    }

    private static void runAttempt(
            Scanner scanner,
            AppConfig config,
            UnsafeQueryManager unsafe,
            SafeQueryManager safe,
            boolean safeMode
    ) {
        Console.println("");
        Console.println(Console.title("--- You Try — " + (safeMode ? "safe" : "unsafe") + " mode ---"));
        Console.println(Console.dim("  Try a normal ID (e.g. 1) or craft your own injection payload."));
        Console.print(Console.label("Enter EmployeeID: "));

        String input = scanner.nextLine().trim();
        if (input.isEmpty()) {
            Console.println(Console.dim("  Cancelled.\n"));
            return;
        }

        Console.println("");

        if (safeMode) {
            safe.runQuery(config.dbUsername(), config.dbPassword(), config.jdbcUrl(), input);
        } else {
            unsafe.runQuery(config.dbUsername(), config.dbPassword(), config.jdbcUrl(), input);
        }

        Console.println("");
    }
}
