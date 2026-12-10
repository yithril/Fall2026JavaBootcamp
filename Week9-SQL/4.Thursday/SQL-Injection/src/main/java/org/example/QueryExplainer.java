package org.example;

final class QueryExplainer {
    private QueryExplainer() {
    }

    static void explainUnsafe(String userInput) {
        String base = EmployeeLookup.SELECT_BY_EMPLOYEE_ID.trim();
        String finalSql = (EmployeeLookup.SELECT_BY_EMPLOYEE_ID + userInput).trim();

        Console.println("");
        Console.println(Console.label("Original query (what the developer wrote):"));
        Console.println("  " + Console.original(base));
        Console.println("");
        Console.println(Console.label("User input (appended via string concatenation — no escaping):"));
        Console.println("  + " + Console.injected(userInput));
        Console.println("");
        Console.println(Console.label("Becomes this SQL sent to the database:"));
        Console.println("  → " + Console.finalSql(finalSql));
        Console.println("");
    }

    static void explainSafe(String userInput) {
        String template = EmployeeLookup.SELECT_BY_EMPLOYEE_ID_PARAMETERIZED;

        Console.println("");
        Console.println(Console.label("Query template (parameterized — structure is fixed):"));
        Console.println("  " + Console.original(template));
        Console.println("");
        Console.println(Console.label("User input (bound as a single literal value, not SQL):"));
        Console.println("  ? = " + Console.injected(userInput));
        Console.println("");
        Console.println(Console.dim(
                "The database treats the entire string as data. It cannot break out and add UNION, "
                        + "WHERE clauses, or extra SELECTs."
        ));
        Console.println("");
    }
}
