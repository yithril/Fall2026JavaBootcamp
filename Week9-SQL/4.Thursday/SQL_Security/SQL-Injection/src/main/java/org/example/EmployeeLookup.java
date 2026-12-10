package org.example;

import java.sql.ResultSet;
import java.sql.SQLException;

public final class EmployeeLookup {
    /**
     * Intentionally omits SSN — the app is only meant to show a name lookup.
     * SSN exists in the table (see sql/01-add-ssn.sql) but must not appear in normal results.
     */
    static final String SELECT_BY_EMPLOYEE_ID =
            "SELECT FirstName, LastName FROM Employees WHERE EmployeeID = ";

    static final String SELECT_BY_EMPLOYEE_ID_PARAMETERIZED =
            "SELECT FirstName, LastName FROM Employees WHERE EmployeeID = ?";

    private EmployeeLookup() {
    }

    static void printResults(ResultSet rs) throws SQLException {
        Console.println(Console.label("Results:"));

        int count = 0;
        while (rs.next()) {
            count++;
            String firstName = rs.getString("FirstName");
            String lastName = rs.getString("LastName");
            Console.println(String.format(
                    "  FirstName: %s | LastName: %s",
                    formatValue(firstName),
                    formatValue(lastName)
            ));
        }

        if (count == 0) {
            Console.println(Console.dim("  No employee found with that ID."));
        }
    }

    private static String formatValue(String value) {
        if (value != null && value.matches("\\d{3}-\\d{2}-\\d{4}")) {
            return Console.sensitive(value);
        }
        return value;
    }
}
