# Cost Manager

Live site: https://cost-manager-project.netlify.app/

A front-end web application for managing personal costs, built as the
final project of a front-end development course.

## Features
- Add a cost item: sum, currency, category and description.
  The date is added automatically.
- Monthly report of the costs in a chosen currency.
- Pie chart of the costs by category for a chosen month and year.
- Bar chart of the total costs for the 12 months of a chosen year.
- Settings screen for the URL of the exchange rates JSON file.
- Supported currencies: USD, ILS, GBP, EURO.

## Technologies
- React with MUI (Material UI), built with Vite.
- The costs are stored in the browser with localStorage (`db.js`).
- Exchange rates are fetched with the Fetch API from `public/rates.json`.
- Deployed on Netlify.

## Running locally
```
npm install
npm run dev
```

Before every commit: `npm run lint` and `npm run build` must pass.
