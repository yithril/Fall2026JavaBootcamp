package org.example;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

public class UnsafeQueryManager {
    public void runQuery(String username, String password, String url, String employeeId) {
        String query = EmployeeLookup.SELECT_BY_EMPLOYEE_ID + employeeId;

        QueryExplainer.explainUnsafe(employeeId);

        try (Connection conn = DriverManager.getConnection(url, username, password);
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(query)) {
            EmployeeLookup.printResults(rs);
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
}
