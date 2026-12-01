const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');

const rice = { name: 'Rice', sku: 'RICE', hsn: '1006', qty: 2, price: 510 };
const tea = { name: 'Tea', sku: 'TEA', hsn: '0902', qty: 1, price: 500 };
const ghee = { name: 'Ghee', sku: 'GHEE', hsn: '0405', qty: 1, price: 100 };
const billedOrder = { id: 1002, items: [rice], coupon: 'SAVE10',
  subtotal: 1020, discount: 102, tax: 45.90, total: 963.90 };

test('invoice matches checkout for 18% items without a coupon', () => {
  const figures = invoice.computeInvoiceFigures({ items: [tea] });
  assert.equal(figures.tax, 90);
  assert.equal(figures.discount, 0);
  assert.equal(figures.total, 590);
});

test('printed invoice figures match the billed SAVE10 order', () => {
  const figures = invoice.computeInvoiceFigures(billedOrder);
  assert.equal(figures.subtotal, 1020);
  assert.equal(figures.discount, 102);
  assert.equal(figures.tax, 45.90);
  assert.equal(figures.total, 963.90);
  assert.equal(figures.rows[0].gstPercent, 5);
  assert.equal(figures.rows[0].lineTax, 45.90);
  assert.equal(figures.cgst + figures.sgst, figures.tax);
  assert.match(invoice.render(billedOrder), /Invoice Total<\/td><td class="r">₹963\.90/);
  assert.doesNotMatch(invoice.render(billedOrder), /Accountant Reconciliation Notice/);
});

test('applies the SAVE10 cap before calculating GST across slabs', () => {
  const figures = invoice.computeInvoiceFigures({
    items: [rice, tea, ghee, { ...rice, qty: 1, price: 620 }],
    coupon: 'SAVE10'
  });
  assert.equal(figures.subtotal, 2240);
  assert.equal(figures.discount, 150);
  assert.deepEqual(figures.rows.map(row => row.gstPercent), [5, 18, 12, 5]);
  assert.deepEqual(figures.rows.map(row => row.lineTax), [47.59, 83.97, 11.20, 28.92]);
  assert.equal(figures.tax, 171.68);
  assert.equal(figures.total, 2261.68);
});

test('uses 5% and 12% HSN slabs without a coupon', () => {
  const figures = invoice.computeInvoiceFigures({ items: [rice, ghee] });
  assert.equal(figures.tax, 63);
  assert.equal(figures.total, 1183);
});
