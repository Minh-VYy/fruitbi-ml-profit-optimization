
import { useRef, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { day, kilos, money } from '../domain/model'
import type { Collection, Data, RecordOf } from '../domain/model'
import { useFruitStore } from '../data/store'
import { Button, Empty, Modal } from './primitives'

type Value = string | number
type Field = { key: string; label: string; kind?: 'date' | 'money' | 'kg' | 'fruit' | 'supplier'; min?: number }
const date: Field = { key: 'date', label: 'Ngày', kind: 'date' }
const fruit: Field = { key: 'fruitId', label: 'Trái cây', kind: 'fruit' }
const quantity: Field = { key: 'qty', label: 'Số lượng (kg)', kind: 'kg', min: 0.01 }
const price: Field = { key: 'price', label: 'Đơn giá (đ/kg)', kind: 'money', min: 1 }
const supplier: Field = { key: 'supplierId', label: 'Nhà cung cấp', kind: 'supplier' }

const lists: Record<Collection, { singular: string; add: string; fields: Field[] }> = {
  fruits: { singular: 'trái cây', add: 'Thêm trái cây', fields: [{ key: 'name', label: 'Tên trái cây' }, { key: 'category', label: 'Nhóm' }, { key: 'opening', label: 'Tồn đầu (kg)', kind: 'kg' }, { key: 'cost', label: 'Giá vốn (đ/kg)', kind: 'money' }, { key: 'price', label: 'Giá bán (đ/kg)', kind: 'money' }, { key: 'minimum', label: 'Tồn tối thiểu (kg)', kind: 'kg' }] },
  suppliers: { singular: 'nhà cung cấp', add: 'Thêm nhà cung cấp', fields: [{ key: 'name', label: 'Tên nhà cung cấp' }, { key: 'phone', label: 'Số điện thoại' }, { key: 'address', label: 'Địa chỉ' }] },
  sales: { singular: 'đơn bán', add: 'Ghi đơn bán', fields: [date, fruit, quantity, price] },
  purchases: { singular: 'phiếu nhập', add: 'Ghi phiếu nhập', fields: [date, fruit, supplier, quantity, price] },
  losses: { singular: 'hao hụt', add: 'Ghi hao hụt', fields: [date, fruit, quantity, { key: 'reason', label: 'Lý do' }] },
  expenses: { singular: 'chi phí', add: 'Thêm chi phí', fields: [date, { key: 'name', label: 'Khoản chi' }, { key: 'amount', label: 'Số tiền (đ)', kind: 'money', min: 1 }] },
  markets: { singular: 'giá tham khảo', add: 'Thêm giá tham khảo', fields: [date, fruit, { key: 'source', label: 'Chợ hoặc đối thủ' }, price] },
}
type Row = { id: string } & Record<string, Value>
const numeric = (field: Field) => field.kind === 'kg' || field.kind === 'money'
const normalize = (value: string) => value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd')
function display(field: Field, row: Row, data: Data) {
  const value = row[field.key]
  switch (field.kind) {
    case 'fruit': return data.fruits.find(item => item.id === value)?.name ?? '—'
    case 'supplier': return data.suppliers.find(item => item.id === value)?.name ?? '—'
    case 'date': return String(value).split('-').reverse().join('/')
    case 'kg': return kilos(Number(value))
    case 'money': return money(Number(value))
    default: return String(value ?? '')
  }
}
export function Records({ collection, initialAdd = false, onCloseInitial }: { collection: Collection; initialAdd?: boolean; onCloseInitial?: () => void }) {
  const { data, save } = useFruitStore()
  const { fields, singular, add } = lists[collection]
  const [query, setQuery] = useState('')
  const [editor, setEditor] = useState<Row | 'new' | null>(initialAdd ? 'new' : null)
  const [deleting, setDeleting] = useState<Row | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const addButton = useRef<HTMLButtonElement | null>(null)
  const activeButton = useRef<HTMLElement | null>(null)
  const rows: Row[] = [...data[collection]]
  rows.sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
  const visible = rows.filter(row => fields.some(field => normalize(display(field, row, data)).includes(normalize(query.trim()))))
  const market = collection === 'markets'
  const withTotal = collection === 'sales' || collection === 'purchases'
  const close = () => {
    if (initialAdd) onCloseInitial?.()
    setEditor(null)
    setDeleting(null)
    setError('')
    requestAnimationFrame(() => (activeButton.current?.isConnected ? activeButton.current : addButton.current)?.focus())
  }
  return <section className="card records">
    <div className="table-tools">
      <label className="search"><Search size={19} /><input aria-label={'Tìm ' + singular} placeholder={'Tìm ' + singular + '…'} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <Button ref={addButton} tone="primary" onClick={event => { activeButton.current = event.currentTarget; setEditor('new'); setError('') }}><Plus size={21} />{add}</Button>
    </div>
    {notice && <p className="notice" role="status">{notice}</p>}
    {visible.length ? <div className="table-scroll"><table><thead><tr>{fields.map(field => <th key={field.key}>{field.label}</th>)}{withTotal && <th>Thành tiền</th>}{market && <><th>Giá cửa hàng</th><th>Chênh lệch cửa hàng</th></>}<th>Thao tác</th></tr></thead>
      <tbody>{visible.map(row => <tr key={row.id}>{fields.map(field => <td key={field.key}>{display(field, row, data)}</td>)}{withTotal && <td>{money(Number(row.qty) * Number(row.price))}</td>}{market && <MarketComparison row={row} data={data} />}<td><div className="row-actions">
        <Button tone="plain" aria-label={'Sửa ' + singular} title="Sửa" onClick={event => { activeButton.current = event.currentTarget; setEditor(row); setError('') }}><Pencil size={18} /></Button>
        <Button tone="plain" aria-label={'Xóa ' + singular} title="Xóa" onClick={event => { activeButton.current = event.currentTarget; setDeleting(row); setError('') }}><Trash2 size={18} /></Button>
      </div></td></tr>)}</tbody></table></div> : <Empty>{query ? 'Không tìm thấy kết quả.' : 'Chưa có dữ liệu. Hãy thêm bản ghi đầu tiên.'}</Empty>}
    {editor && <Editor collection={collection} data={data} row={editor === 'new' ? undefined : editor} close={close} commit={row => { save(collection, row.id, row as RecordOf<typeof collection>); close(); setNotice('Đã lưu ' + singular + '.') }} />}
    {deleting && <Modal title={'Xóa ' + singular + '?'} description="Bản ghi sẽ bị xóa khỏi dữ liệu trên trình duyệt này." close={close}>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dialog-actions"><Button onClick={close}>Hủy</Button><Button tone="danger" onClick={() => {
        try { save(collection, deleting.id); close(); setNotice('Đã xóa ' + singular + '.') }
        catch (problem) { setError((problem as Error).message) }
      }}>Xóa</Button></div>
    </Modal>}
  </section>
}
function Editor({ collection, data, row, commit, close }: { collection: Collection; data: Data; row?: Row; commit: (row: Row) => void; close: () => void }) {
  const { fields, singular, add } = lists[collection]
  const [values, setValues] = useState<Record<string, Value>>(() => row ?? Object.fromEntries(fields.map(field => [field.key, field.kind === 'date' ? day() : ''])))
  const [error, setError] = useState('')
  return <Modal title={row ? 'Sửa ' + singular : add} description="Điền thông tin rồi chọn Lưu." close={close}>
    <form onSubmit={event => {
      event.preventDefault()
      try {
        const entry: Row = { id: row?.id ?? crypto.randomUUID() }
        for (const field of fields) {
          const value = String(values[field.key] ?? '').trim()
          if (!value) throw new Error('Vui lòng nhập ' + field.label.toLocaleLowerCase('vi') + '.')
          entry[field.key] = numeric(field) ? Number(value) : value
        }
        if (collection === 'sales' || collection === 'losses') {
          entry.cost = row && row.fruitId === entry.fruitId ? row.cost : data.fruits.find(item => item.id === entry.fruitId)!.cost
        }
        commit(entry)
      } catch (problem) { setError((problem as Error).message) }
    }}>
      <div className="form-grid">{fields.map(field => <label key={field.key}>{field.label}
        {field.kind === 'fruit' || field.kind === 'supplier' ? <select required value={values[field.key]} onChange={event => {
          const id = event.target.value
          const chosen = data.fruits.find(item => item.id === id)
          setValues(previous => ({ ...previous, [field.key]: id, ...(field.kind === 'fruit' && chosen && (collection === 'sales' || collection === 'purchases') ? { price: collection === 'sales' ? chosen.price : chosen.cost } : {}) }))
        }}><option value="">Chọn {field.label.toLocaleLowerCase('vi')}</option>{(field.kind === 'fruit' ? data.fruits : data.suppliers).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select> : <input required value={values[field.key]} type={numeric(field) ? 'number' : field.kind === 'date' ? 'date' : field.key === 'phone' ? 'tel' : 'text'} min={numeric(field) ? field.min ?? 0 : field.kind === 'date' ? '2000-01-01' : undefined} max={numeric(field) ? 1_000_000_000 : field.kind === 'date' ? day() : undefined} step={field.kind === 'kg' ? 0.01 : numeric(field) ? 1 : undefined} maxLength={150} onChange={event => setValues(previous => ({ ...previous, [field.key]: event.target.value }))} />}
      </label>)}</div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dialog-actions"><Button onClick={close}>Hủy</Button><Button type="submit" tone="primary">Lưu</Button></div>
    </form>
  </Modal>
}

function MarketComparison({ row, data }: { row: Row; data: Data }) {
  const local = data.fruits.find(item => item.id === row.fruitId)
  const difference = local ? local.price - Number(row.price) : 0
  return <><td>{local ? money(local.price) : '—'}</td><td>{local ? (difference > 0 ? '+' : '') + money(difference) : '—'}</td></>
}
