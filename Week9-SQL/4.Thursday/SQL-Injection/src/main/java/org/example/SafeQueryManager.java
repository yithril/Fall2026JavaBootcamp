package org.example;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class SafeQueryManager {
    public void runQuery(String username, String password, String url, String employeeIdInput) {
        QueryExplainer.explainSafe(employeeIdInput);

        try (Connection conn = DriverManager.getConnection(url, username, password);
             PreparedStatement ps = conn.prepareStatement(EmployeeLookup.SELECT_BY_EMPLOYEE_ID_PARAMETERIZED)) {

            ps.setString(1, employeeIdInput);

            try (ResultSet rs = ps.executeQuery()) {
                EmployeeLookup.printResults(rs);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
}
