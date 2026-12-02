
import { day } from '../domain/model'
import type { Data } from '../domain/model'

const fruits = [
  { id: 'mango', name: 'Xoài cát Hòa Lộc', category: 'Trái cây nội địa', opening: 40, cost: 42000, price: 68000, minimum: 10 },
  { id: 'orange', name: 'Cam sành', category: 'Trái cây nội địa', opening: 55, cost: 19000, price: 32000, minimum: 12 },
  { id: 'dragon', name: 'Thanh long ruột đỏ', category: 'Trái cây nội địa', opening: 17, cost: 22000, price: 38000, minimum: 10 },
  { id: 'grape', name: 'Nho xanh', category: 'Trái cây nhập khẩu', opening: 30, cost: 75000, price: 115000, minimum: 8 },
  { id: 'banana', name: 'Chuối già Nam Mỹ', category: 'Trái cây nội địa', opening: 25, cost: 13000, price: 24000, minimum: 7 },
]
export function createMock(): Data {
  const amounts = [7, 5, 9, 6, 12, 8, 14]
  const sales = amounts.flatMap((qty, index) => {
    const date = day(index - 6)
    return [fruits[index % fruits.length], fruits[(index + 1) % fruits.length]].map((fruit, line) => ({
      id: 'sale-' + index + '-' + line, date, fruitId: fruit.id, qty: line ? Math.ceil(qty / 2) : qty, price: fruit.price, cost: fruit.cost,
    }))
  })
  return {
    fruits, sales,
    suppliers: [{ id: 'farm', name: 'Vườn trái cây Miền Tây', phone: '0900000001', address: 'Tiền Giang' }, { id: 'wholesale', name: 'Sạp An Phú', phone: '0900000002', address: 'Chợ đầu mối Thủ Đức' }],
    purchases: [{ id: 'p1', date: day(-4), fruitId: 'mango', supplierId: 'farm', qty: 25, price: 42000 }, { id: 'p2', date: day(-1), fruitId: 'orange', supplierId: 'wholesale', qty: 20, price: 19000 }],
    losses: [{ id: 'l1', date: day(-2), fruitId: 'dragon', qty: 2, reason: 'Dập khi vận chuyển', cost: 22000 }],
    markets: [{ id: 'm1', date: day(), fruitId: 'mango', source: 'Chợ đầu mối Thủ Đức', price: 64000 }, { id: 'm2', date: day(-1), fruitId: 'orange', source: 'Sạp cạnh chợ', price: 35000 }, { id: 'm3', date: day(), fruitId: 'grape', source: 'Cửa hàng khu vực', price: 119000 }],
    expenses: [{ id: 'e1', date: day(-3), name: 'Vận chuyển', amount: 90000 }, { id: 'e2', date: day(-1), name: 'Túi và hộp đựng', amount: 50000 }],
  }
}
