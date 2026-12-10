package org.example;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

public final class AppConfig {
    private static final String DEFAULT_JDBC_URL = "jdbc:mysql://localhost:3306/Northwind";

    private final String jdbcUrl;
    private final String dbUsername;
    private final String dbPassword;

    private AppConfig(String jdbcUrl, String dbUsername, String dbPassword) {
        this.jdbcUrl = jdbcUrl;
        this.dbUsername = dbUsername;
        this.dbPassword = dbPassword;
    }

    public static AppConfig load() {
        Properties properties = new Properties();
        try (InputStream in = AppConfig.class.getClassLoader().getResourceAsStream("application.properties")) {
            if (in != null) {
                properties.load(in);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to load application.properties", e);
        }

        String jdbcUrl = firstNonBlank(
                System.getProperty("jdbc.url"),
                properties.getProperty("jdbc.url"),
                DEFAULT_JDBC_URL
        );
        String dbUsername = firstNonBlank(
                System.getProperty("db.username"),
                properties.getProperty("db.username")
        );
        String dbPassword = firstNonBlank(
                System.getProperty("db.password"),
                properties.getProperty("db.password")
        );

        return new AppConfig(jdbcUrl, dbUsername, dbPassword);
    }

    public String jdbcUrl() {
        return jdbcUrl;
    }

    public String dbUsername() {
        return dbUsername;
    }

    public String dbPassword() {
        return dbPassword;
    }

    private static String firstNonBlank(String... values) {
        for (String value : values) {
            if (value != null && !value.isBlank()) {
                return value.trim();
            }
        }
        return "";
    }
}
