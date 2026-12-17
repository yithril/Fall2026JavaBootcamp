package com.example.scopes;

import java.util.List;

public record ImportResult(int imported, List<String> errors) {
}
