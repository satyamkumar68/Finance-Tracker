![Finance Tracker](docs/cover.svg)

Explore monthly spending, manage category budgets and move funds between sample accounts. The dashboard runs entirely in your browser.

**[Launch the interactive demo →](https://satyamkumar68.github.io/satyamkumar68/finance/)** &nbsp; · &nbsp; [Run locally](#run-locally) &nbsp; · &nbsp; [Tests](finance.test.mjs)

![React dashboard with sample balances, spending charts and recent transactions](docs/dashboard.jpg)

## A one-minute tour

1. Open **Transactions** and add a fictional food expense for today.
2. Go to **Budgets** to see how the expense changes this month’s food spending.
3. Open **Analytics** and compare income with expenses over the last 12 months.
4. Refresh the page. The transaction should still be there.

> [!NOTE]
> Use sample information only. The app saves data in this browser’s local storage. It has no bank connection or cross-device sync. Clearing site data removes saved changes.

## How a transaction reaches the chart

| Step | Implementation | Design choice |
| --- | --- | --- |
| Start | [Seed data](data/seedData.js) | A first visit opens with sample accounts and transactions. |
| Update | [Reducer](state/financeReducer.js) | One reducer handles transactions, transfers and budget edits. |
| Persist | [React context](state/FinanceContext.jsx) | The provider stores state under `finance-tracker-data`. |
| Display | [Analytics](views/AnalyticsView.jsx) | Recharts renders the spending breakdown and trends. |

## Run locally

Use Node.js 24 and npm.

```sh
git clone https://github.com/satyamkumar68/Finance-Tracker.git
cd Finance-Tracker
npm ci
npm run dev
```

Open the URL printed by Vite, usually [localhost:5173](http://localhost:5173).

## Verify changes

```sh
node --test finance.test.mjs
npm run build
npm run preview
```

The [tests](finance.test.mjs) check transfer balances, removal of sample entries and the add–edit–delete cycle. The [workflow](.github/workflows/dashboard.yml) also builds the production bundle. Browser persistence is a separate manual check in the tour above.
