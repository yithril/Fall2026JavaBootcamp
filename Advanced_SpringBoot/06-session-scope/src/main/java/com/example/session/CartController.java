package com.example.session;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/cart")
public class CartController {
    private final ShoppingCart cart; // a proxy: finds the current visitor's cart

    public CartController(ShoppingCart cart) {
        this.cart = cart;
    }

    @PostMapping("/{item}")
    public List<String> add(@PathVariable String item) {
        cart.add(item);
        return cart.items();
    }

    @GetMapping
    public List<String> view() {
        return cart.items();
    }
}
