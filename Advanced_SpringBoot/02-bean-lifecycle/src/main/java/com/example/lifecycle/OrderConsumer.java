package com.example.lifecycle;

import org.springframework.context.SmartLifecycle;
import org.springframework.stereotype.Component;

import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

/** Processes orders on a background thread, like a message queue listener. */
@Component
public class OrderConsumer implements SmartLifecycle {
    private final AuditLog auditLog;
    private final BlockingQueue<String> queue = new LinkedBlockingQueue<>();
    private volatile boolean running;
    private Thread worker;

    public OrderConsumer(AuditLog auditLog) {
        this.auditLog = auditLog;
    }

    public void submit(String orderId) {
        queue.add(orderId);
    }

    /** Called once every singleton exists, so it is safe to start doing work. */
    @Override
    public void start() {
        running = true;
        worker = new Thread(this::work, "order-consumer");
        worker.start();
        System.out.println("3. OrderConsumer start(): accepting orders");
    }

    private void work() {
        // Keep going after stop() until the queue is empty.
        while (running || !queue.isEmpty()) {
            try {
                String orderId = queue.poll(50, TimeUnit.MILLISECONDS);
                if (orderId != null) {
                    Thread.sleep(20); // pretend each order takes a moment
                    auditLog.record("processed " + orderId);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    /** Called during shutdown, before any @PreDestroy method. */
    @Override
    public void stop() {
        System.out.println("4. OrderConsumer stop(): finishing " + queue.size() + " queued orders");
        running = false;
        try {
            worker.join();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    @Override
    public boolean isRunning() {
        return running;
    }
}
