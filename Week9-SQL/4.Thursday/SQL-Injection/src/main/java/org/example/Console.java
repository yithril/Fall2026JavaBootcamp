package org.example;

final class Console {
    private static final String RESET = "\u001B[0m";
    private static final String BOLD = "\u001B[1m";
    private static final String DIM = "\u001B[2m";
    private static final String CYAN = "\u001B[36m";
    private static final String YELLOW = "\u001B[33m";
    private static final String RED = "\u001B[31m";
    private static final String GREEN = "\u001B[32m";
    private static final String MAGENTA = "\u001B[35m";
    private static final String BLUE = "\u001B[34m";

    private Console() {
    }

    static String title(String text) {
        return CYAN + BOLD + text + RESET;
    }

    static String label(String text) {
        return CYAN + text + RESET;
    }

    static String original(String text) {
        return YELLOW + text + RESET;
    }

    static String injected(String text) {
        return MAGENTA + BOLD + text + RESET;
    }

    static String finalSql(String text) {
        return GREEN + text + RESET;
    }

    static String safeMode(String text) {
        return BLUE + text + RESET;
    }

    static String unsafeMode(String text) {
        return RED + text + RESET;
    }

    static String dim(String text) {
        return DIM + text + RESET;
    }

    static String sensitive(String text) {
        return RED + BOLD + text + RESET;
    }

    static String expected(String text) {
        return GREEN + text + RESET;
    }

    static void println(String line) {
        System.out.println(line);
    }

    static void print(String line) {
        System.out.print(line);
    }
}
