---
name: cost-manager-code-review
description: Use when writing, reviewing or fixing code in the Cost Manager course project, to check the lecturer's style rules, assignment requirements, bugs and improvements.
---

# Cost Manager code review recipe

Use this every time code is written or reviewed for the Cost Manager front-end project (React + MUI, deployed on Netlify). The project is shared by the whole team, so treat every file as team code. Explain findings in simple Hebrew to whoever asked for the review, without assuming programming knowledge; write all code and comments in English.

## Step 1: Know what changed
- List the changed files (git diff / PR "Files changed").
- Read every changed file fully, plus the files it calls (e.g. public/db.js, src/rates.js).

## Step 2: Lecturer style rules (Haim Michael style guide)
Check each line:
- `const` by default, `let` only when reassigned, never `var`.
- Always `===` / `!==`, never `==`.
- camelCase for variables, functions, properties; PascalCase for classes, constructor functions and React components.
- Comments: only `//` and `/* */`, in English. NO JSDoc (`/** @param */`).
  - A `/* */` header above every function/class: what it does, its parameters, what it returns.
  - At least one `//` comment about every 7 lines. When in doubt, add a comment.
- Explicit conversions: `Number(x)`, `String(x)`; no `+x` or implicit string concat. Validate input at boundaries (forms, fetch, localStorage).
- Names: plural for collections, `is/has/can/should` for booleans, no vague names like `data`, `value`, `result`.
- Small, pure, single-purpose functions.
- `async/await` with `try/catch`; no `.then` chains or callback nesting.
- Semicolon at the end of every statement.
- Single quotes; backticks only for interpolation or multiline.
- `[]` not `new Array()`; arrow functions for callbacks.
- Constructor functions put methods on the prototype.
- No global state, except the global `db` the assignment requires.
- Every line is at most 80 characters. All JavaScript files are copied into the submission PDF, and the assignment says lines must not be broken there.

## Step 3: Assignment requirements
- Data is stored in localStorage through db.js: global `db`, `openCostsDB`, `addCost`, `getReport`; the vanilla db.js must work alone in the lecturer's test HTML page.
- Because the project uses React, db.js exists in two versions: a module version used by the React app and the vanilla version that is tested and submitted. Both must behave exactly the same (same functions, same validation, same report shape, same results).
- A cost has sum (number), currency, category, description; date is added automatically (the day the cost was added).
- Every stored cost keeps its original currency.
- Currencies exactly: USD, ILS, GBP, EURO.
- `getReport(currency, year, month)`: without year and month it uses the current month; each cost keeps its own currency in the report; only the total is converted to the chosen currency.
- Rates come via `fetch` from our JSON (https://cost-manager-project.netlify.app/rates.json) or the URL saved in Settings; format `{"USD":1,"GBP":..,"EURO":..,"ILS":..}`. Before reports and charts: `const database = db.openCostsDB('costsdb', 1);` then `const rates = await fetchRates();` then `database.setExchangeRates(rates);` (setExchangeRates is on the opened database, not on `db`).
- The app must get rates from the server even when no URL was entered in Settings.
- Screens: add cost, monthly report in a chosen currency, pie chart by category for a chosen month and year, bar chart for the 12 months of a chosen year, settings.
- Both charts are shown in the currency the user chooses.
- English UI; works in the latest Google Chrome.

## Step 4: Bugs and consistency
- Run `npm run build` and `npm run lint`; both must pass. The ESLint config checks part of the lecturer's rules (semicolons, single quotes, `===`, no `var`, `const`, 80-character lines); check the rest by hand.
- Open `public/db-test.html` in Chrome (for example through `npm run dev`) and check that the console prints the success messages and the right total.
- Look for: wrong types (form text sent where a number is needed), missing error handling, unused files or imports.
- Look for duplicated logic that drifted apart between files, especially the currency list, the default rates and the conversion formula (db.js and src/rates.js each have one). The same input must give the same result everywhere.
- Check that code written by different team members still fits together after the change.

## Step 5: Improvements
- Simpler code, clearer names, better messages to the user, MUI consistency.
- Only suggest; do not rewrite code another team member wrote without asking.

## Step 6: Report
In simple Hebrew, grouped as:
1. Broken (must fix)
2. Against the lecturer's rules
3. Missing for the assignment
4. Nice to improve
For each item: file and line, what is wrong, how to fix. End with a recommendation and ask before changing code that another team member wrote.
