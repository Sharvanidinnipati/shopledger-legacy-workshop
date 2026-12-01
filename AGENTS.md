# ShopLedger

ShopLedger 0.8.4 uses Node.js, CommonJS, Express 4, body-parser, and a static browser UI. The store reads and writes a single JSON file.

- `server.js` serves the UI, mounts the API routers, and serves printable invoices.
- `routes/` contains the products, orders, customers, and reports routers.
- `lib/` handles stock, orders, Khata credit, dates, pricing, GST, invoices, reports, coupons, and storage.
- `config.js` holds runtime and shop settings. `data/db.json` contains the workshop seed data.

Run `npm install --no-package-lock` to install the declared dependencies. Run `npm start` to start the app and `node --test` to run the tests.

Write characterization tests before changing behavior. Keep production changes within the module covered by the ticket. Tests must use in-memory data and never read or write `data/db.json`. Add no dependencies.
