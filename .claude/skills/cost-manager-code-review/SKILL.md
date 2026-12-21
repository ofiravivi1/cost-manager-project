---
name: cost-manager-code-review
description: Use when writing, reviewing or fixing code in the Cost Manager course project, to check the lecturer's style rules, assignment requirements, bugs and improvements.
---

# Cost Manager code review recipe

Use this every time code is written or reviewed for the Cost Manager front-end project (React + MUI, deployed on Netlify). Explain findings to Michal in simple Hebrew; write all code and comments in English.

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

## Step 3: Assignment requirements
- Data is stored in localStorage through db.js: global `db`, `openCostsDB`, `addCost`, `getReport`; the vanilla db.js must work alone in the lecturer's test HTML page. With React there are two versions of db.js.
- A cost has sum (number), currency, category, description; date is added automatically.
- Currencies exactly: USD, ILS, GBP, EURO.
- Rates come via `fetch` from our JSON (https://cost-manager-project.netlify.app/rates.json) or the URL saved in Settings; format `{"USD":1,"GBP":..,"EURO":..,"ILS":..}`. Use `fetchRates()` then `db.setExchangeRates(rates)` before reports and charts.
- Screens: add cost, monthly report in a chosen currency, pie chart by category, bar chart for 12 months, settings.
- English UI; works in Chrome.

## Step 4: Bugs and consistency
- Run `npm run build` and ESLint; both must pass.
- Look for: wrong types (form text sent where a number is needed), missing error handling, unused files or imports, duplicated logic that drifted apart between Michal's and Ofir's code (currency lists, rates, conversion formula).
- Check that both partners' code still fits together after the change.

## Step 5: Improvements
- Simpler code, clearer names, better messages to the user, MUI consistency.
- Only suggest; do not rewrite the partner's code without asking.

## Step 6: Report
In simple Hebrew, grouped as:
1. Broken (must fix)
2. Against the lecturer's rules
3. Missing for the assignment
4. Nice to improve
For each item: file and line, what is wrong, how to fix. End with a recommendation and ask before changing code that belongs to the partner.
