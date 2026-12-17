package com.example.lifecycle;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;

class LifecycleTest {

    @TempDir
    Path dir;

    @Test
    void noOrderIsLostOnShutdown() throws IOException {
        Path file = dir.resolve("audit.log");
        ConfigurableApplicationContext context = new SpringApplicationBuilder(LifecycleApplication.class)
                .run("--audit.file=" + file);
        OrderConsumer consumer = context.getBean(OrderConsumer.class);
        for (int i = 1; i <= 25; i++) {
            consumer.submit("order-" + i);
        }

        context.close();

        assertEquals(25, Files.readAllLines(file).size());
    }
}
