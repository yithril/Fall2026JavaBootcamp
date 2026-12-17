package com.example.clients;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/** One class (RestClient), two bean definitions, two singletons. */
@Configuration
public class ClientConfig {

    @Bean
    RestClient paymentClient(@Value("${payments.url}") String url,
                             @Value("${payments.timeout}") Duration timeout) {
        return build(url, timeout);
    }

    @Bean
    RestClient shippingClient(@Value("${shipping.url}") String url,
                              @Value("${shipping.timeout}") Duration timeout) {
        return build(url, timeout);
    }

    // A plain helper, not a bean.
    private RestClient build(String url, Duration timeout) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(timeout);
        factory.setReadTimeout(timeout);
        return RestClient.builder().baseUrl(url).requestFactory(factory).build();
    }
}
