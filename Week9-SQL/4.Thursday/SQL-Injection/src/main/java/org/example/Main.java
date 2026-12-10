package org.example;

import java.util.Scanner;

public class Main {
    private static final String YOU_TRY_CHOICE = "7";

    public static void main(String[] args) {
        AppConfig config = AppConfig.load();
        if (config.dbUsername().isBlank() || config.dbPassword().isBlank()) {
            System.err.println("Set db.username and db.password in application.properties");
            System.exit(1);
        }

        UnsafeQueryManager unsafe = new UnsafeQueryManager();
        SafeQueryManager safe = new SafeQueryManager();
        Scanner scanner = new Scanner(System.in);

        Console.println(Console.title("SQL Injection Demo — Employee directory lookup"));
        Console.println("");

        while (true) {
            printMenu();
            Console.print(Console.label("Select: "));
            String choice = scanner.nextLine().trim();

            if ("0".equals(choice)) {
                break;
            }

            if (YOU_TRY_CHOICE.equals(choice)) {
                YouTryMenu.run(scanner, config, unsafe, safe);
                Console.println("");
                continue;
            }

            DemoStep step = DemoStep.fromChoice(choice).orElse(null);
            if (step == null) {
                Console.println(Console.unsafeMode("Invalid choice.") + "\n");
                continue;
            }

            runStep(step, config, unsafe, safe);
            Console.println("");
        }
    }

    private static void printMenu() {
        Console.println(Console.title("--- Demo menu ---"));
        for (DemoStep step : DemoStep.values()) {
            String modeTag = step.safeMode()
                    ? Console.safeMode("[safe]")
                    : Console.unsafeMode("[unsafe]");
            Console.println(String.format("  %s. %s %s", step.choice(), step.title(), modeTag));
        }
        Console.println(String.format("  %s. %s", YOU_TRY_CHOICE, Console.title("You Try")));
        Console.println(Console.dim("  0. Exit"));
    }

    private static void runStep(DemoStep step, AppConfig config, UnsafeQueryManager unsafe, SafeQueryManager safe) {
        Console.println("");
        Console.println(Console.title("--- " + step.title() + " ---"));
        Console.println(Console.label("Mode: ") + (step.safeMode()
                ? Console.safeMode("safe")
                : Console.unsafeMode("unsafe")));
        Console.println(Console.label("Expected: ") + Console.expected(step.expected()));
        Console.println("");

        if (step.safeMode()) {
            safe.runQuery(config.dbUsername(), config.dbPassword(), config.jdbcUrl(), step.payload());
        } else {
            unsafe.runQuery(config.dbUsername(), config.dbPassword(), config.jdbcUrl(), step.payload());
        }
    }
}
