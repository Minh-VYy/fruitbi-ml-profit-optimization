
export type Collection = 'fruits' | 'suppliers' | 'sales' | 'purchases' | 'losses' | 'markets' | 'expenses'
type Entity = { id: string }
export type Fruit = Entity & { name: string; category: string; opening: number; cost: number; price: number; minimum: number }
export type Supplier = Entity & { name: string; phone: string; address: string }
export type Movement = Entity & { date: string; fruitId: string; qty: number }
export type Sale = Movement & { price: number; cost: number }
export type Purchase = Movement & { price: number; supplierId: string }
export type Loss = Movement & { reason: string; cost: number }
export type Market = Entity & { date: string; fruitId: string; source: string; price: number }
export type Expense = Entity & { date: string; name: string; amount: number }
export type Settings = { shop: string; margin: number }
export type Data = { fruits: Fruit[]; suppliers: Supplier[]; sales: Sale[]; purchases: Purchase[]; losses: Loss[]; markets: Market[]; expenses: Expense[] }
export type RecordOf<K extends Collection> = Data[K][number]
export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
export const kilos = (value: number) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(value)
export const day = (offset = 0) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export const changeDay = (value: string, offset: number) => {
  const date = new Date(value + 'T12:00:00Z')
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}
export const shortDay = (value: string) => value.split('-').reverse().slice(0, 2).join('/')
export const sum = <T,>(rows: T[], value: (row: T) => number) => rows.reduce((total, row) => total + value(row), 0)
const round = (value: number) => Math.round(value * 100) / 100
export function stock(data: Data, fruit: Fruit) {
  return round(fruit.opening + sum(data.purchases.filter(row => row.fruitId === fruit.id), row => row.qty)
    - sum(data.sales.filter(row => row.fruitId === fruit.id), row => row.qty)
    - sum(data.losses.filter(row => row.fruitId === fruit.id), row => row.qty))
}
export function totals(data: Data, from: string, to: string) {
  const inPeriod = (row: { date: string }) => row.date >= from && row.date <= to
  const sales = data.sales.filter(inPeriod)
  const revenue = sum(sales, row => row.qty * row.price)
  const cost = sum(sales, row => row.qty * row.cost)
  const loss = sum(data.losses.filter(inPeriod), row => row.qty * row.cost)
  const expenses = sum(data.expenses.filter(inPeriod), row => row.amount)
  const purchases = sum(data.purchases.filter(inPeriod), row => row.qty * row.price)
  return { revenue, cost, loss, expenses, purchases, profit: revenue - cost - loss - expenses, orders: sales.length }
}
export function recommend(data: Data, fruit: Fruit, margin: number, today = day()) {
  const from = changeDay(today, -6)
  const sold = sum(data.sales.filter(row => row.fruitId === fruit.id && row.date >= from && row.date <= today), row => row.qty)
  const demand = round(sold)
  const onHand = stock(data, fruit)
  return { demand, order: Math.max(0, Math.ceil(demand + fruit.minimum - onHand)), price: Math.ceil(fruit.cost / (1 - margin / 100) / 1000) * 1000 }
}
export function alerts(data: Data) {
  return data.fruits.filter(fruit => stock(data, fruit) <= fruit.minimum).map(fruit => {
    const remaining = stock(data, fruit)
    return { id: fruit.id + ':' + remaining + ':' + fruit.minimum, name: fruit.name, remaining, minimum: fruit.minimum }
  })
}
export function editData<K extends Collection>(data: Data, collection: K, id: string, entry?: RecordOf<K>): Data {
  if (!entry && collection === 'fruits' && [data.sales, data.purchases, data.losses, data.markets].some(rows => rows.some(row => row.fruitId === id))) {
    throw new Error('Trái cây đang có giao dịch hoặc giá tham khảo. Hãy xử lý các bản ghi liên quan trước.')
  }
  if (!entry && collection === 'suppliers' && data.purchases.some(row => row.supplierId === id)) {
    throw new Error('Nhà cung cấp đang được dùng trong phiếu nhập.')
  }
  const rows = data[collection] as RecordOf<K>[]
  const nextRows = entry ? (rows.some(row => row.id === id) ? rows.map(row => row.id === id ? entry : row) : [...rows, entry]) : rows.filter(row => row.id !== id)
  const next = { ...data, [collection]: nextRows }
  if (next.fruits.some(fruit => stock(next, fruit) < 0)) throw new Error('Thao tác này làm tồn kho âm. Hãy kiểm tra lại số kg.')
  return next
}
