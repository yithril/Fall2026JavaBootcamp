# SQL Injection Demo — Teacher's Instructions

The app only shows employee **first and last names**. In unsafe mode, crafted input can append a `UNION SELECT` and pull back data the app never asked for — including a fake **SSN** column you add to the database beforehand.

---

## Before you start

- **Northwind** on MySQL 8 (`Employees` table)
- Project in your IDE (Java 17), Workbench connected to the same server
- Fake SSNs only — local training database

---

## Step 1 — Prepare the database

Run `sql/01-add-ssn.sql` against **Northwind** in Workbench. It adds a fake `SSN` column and fills random `###-##-####` values. Safe to re-run.

Optional cleanup after class: `sql/99-rollback-ssn.sql`.

---

## Step 2 — Configure and run the app

Set **`db.username`** and **`db.password`** in `application.properties`, then run **`Main`** from your IDE.

The app shows a **demo menu** — pick a step by number. Each option runs the right payload and mode for you (no copy-paste, no command line).

| Menu | What it shows |
|------|----------------|
| **1** | Normal lookup |
| **2** | Prove UNION works |
| **3** | Discover column names |
| **4** | Exfiltrate another employee's SSN |
| **5** | All SSNs *(optional)* |
| **6** | Same attack blocked (safe mode) |

Walk through **1 → 2 → 3 → 4 → 6** in order for the full demo. Each step shows the **original query**, what gets **appended** from user input, and the **final SQL** sent to the database (color-coded in the console). SSN-like values highlight in red in the results.

**You Try (menu 7)** — after the guided demo, open this for hands-on practice. Pick **unsafe** or **safe** mode, then type any EmployeeID or injection payload. Example payloads for students: [TRY_IT_OUT.md](TRY_IT_OUT.md).

---

## Talking points

**Core idea** — The query only selects FirstName and LastName. With concatenation, an attacker can UNION in any two columns; the UI label still says `FirstName` but the value can be an SSN (position, not meaning).

**Why UNION, not `OR 1=1`?** — `OR 1=1` returns more rows but the same two columns. UNION lets the attacker choose what each column contains.

**Discovery** — Attackers don't need source code; `information_schema` (menu 3), guessing, or errors work. Don't mention you added SSN unless you want to skip discovery.

**Safe mode** — `PreparedStatement` binds the whole string as a literal (menu 6). Also mention least privilege and not storing sensitive columns you don't need.

**Discussion questions**

1. What did the app's SQL select vs. the UNION half?
2. Why did SSN appear under `FirstName`?
3. How learn column names without source code?
4. What does `PreparedStatement` do differently?
5. What else reduces impact besides parameterization?

---

## Troubleshooting

| Symptom | Likely cause |
|---------|----------------|
| `Unknown column 'SSN'` | `01-add-ssn.sql` not run |
| UNION error / no rows | Wrong column count or typo |
| Attack works on menu 6 | Bug — menu 6 should use safe mode |
| Connection failed | Wrong `jdbc.url` or credentials in `application.properties` |

---

## Ethics

Fake SSNs, local DB only. Frame defensively — motivate parameterized queries, not real-world abuse.
