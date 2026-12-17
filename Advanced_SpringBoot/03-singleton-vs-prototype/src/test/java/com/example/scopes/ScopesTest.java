package com.example.scopes;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** The first two tests pass by proving the bugs exist. */
@SpringBootTest
class ScopesTest {
    private static final List<String> BAD_FILE = List.of("not-an-email");
    private static final List<String> GOOD_FILE = List.of("ben@example.com");

    @Autowired BrokenImporter broken;
    @Autowired TrappedImportService trapped;
    @Autowired ImportService fixed;

    @Test
    void singletonStateLeaksBetweenImports() {
        broken.importRows(BAD_FILE);
        assertEquals(1, broken.importRows(GOOD_FILE).errors().size());
    }

    @Test
    void prototypeInjectedIntoSingletonLeaksToo() {
        trapped.importRows(BAD_FILE);
        assertEquals(1, trapped.importRows(GOOD_FILE).errors().size());
    }

    @Test
    void newPrototypePerImportIsClean() {
        fixed.importRows(BAD_FILE);
        assertEquals(new ImportResult(1, List.of()), fixed.importRows(GOOD_FILE));
    }
}
