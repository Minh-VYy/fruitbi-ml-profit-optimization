
import test from 'node:test'
import assert from 'node:assert/strict'
import { alerts, changeDay, editData, recommend, stock, totals } from '../src/domain/model.ts'

const fruit = { id: 'f1', name: 'Xoài', category: 'Nội địa', opening: 5, cost: 20_000, price: 35_000, minimum: 2 }
const sale = { id: 's1', date: '2026-11-22', fruitId: fruit.id, qty: 3, price: 35_000, cost: 20_000 }
const purchase = { id: 'p1', date: '2026-11-23', fruitId: fruit.id, supplierId: 'n1', qty: 6, price: 18_000 }
const loss = { id: 'l1', date: '2026-11-23', fruitId: fruit.id, qty: 1, cost: 20_000, reason: 'Dập' }
const empty = { fruits: [fruit], sales: [], purchases: [], losses: [], markets: [], expenses: [], suppliers: [{ id: 'n1', name: 'Nhà vườn', phone: '0900000000', address: 'Đồng Tháp' }] }

test('creates, updates and deletes stock movements without double counting', () => {
  const sold = editData(empty, 'sales', sale.id, sale)
  assert.equal(stock(sold, fruit), 2)
  assert.equal(alerts(sold).length, 1)
  const received = editData(sold, 'purchases', purchase.id, purchase)
  const damaged = editData(received, 'losses', loss.id, loss)
  assert.equal(stock(damaged, fruit), 7)
  const updated = editData(damaged, 'sales', sale.id, { ...sale, qty: 4 })
  assert.equal(stock(updated, fruit), 6)
  assert.equal(stock(editData(updated, 'sales', sale.id), fruit), 10)
})

test('rejects negative stock and removal of referenced catalog entries', () => {
  assert.throws(() => editData(empty, 'sales', sale.id, { ...sale, qty: 6 }), /tồn kho âm/)
  const data = { ...empty, sales: [{ ...sale, qty: 8 }], purchases: [purchase] }
  assert.throws(() => editData(data, 'purchases', purchase.id), /tồn kho âm/)
  assert.throws(() => editData(data, 'fruits', fruit.id), /đang có/)
  assert.throws(() => editData(data, 'suppliers', 'n1'), /đang được dùng/)
  assert.equal(stock(data, fruit), 3)
})

test('reports inclusive dates and deducts recorded cost, loss and expenses once', () => {
  const data = { ...empty, sales: [sale], purchases: [purchase], losses: [loss], expenses: [{ id: 'e1', date: '2026-11-24', name: 'Phí', amount: 5_000 }] }
  assert.deepEqual(totals(data, '2026-11-22', '2026-11-24'), { revenue: 105_000, cost: 60_000, loss: 20_000, expenses: 5_000, purchases: 108_000, profit: 20_000, orders: 1 })
  assert.equal(totals(data, '2026-11-23', '2026-11-23').profit, -20_000)
})

test('forecasts with a seven-day inclusive window and rounds suggested price', () => {
  const data = { ...empty, sales: [sale, { ...sale, id: 's2', date: '2026-11-21', qty: 1 }] }
  assert.deepEqual(recommend(data, fruit, 30, '2026-11-28'), { demand: 3, order: 4, price: 29_000 })
  assert.equal(changeDay('2027-01-01', -1), '2026-12-31')
})
