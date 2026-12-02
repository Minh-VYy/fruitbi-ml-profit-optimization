
import { lazy, Suspense, useMemo, useState } from 'react'
import { BarChart3, Bell, CircleAlert, CircleDollarSign, Download, Package, ShoppingBasket, TrendingUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useFruitStore } from '../data/store'
import { alerts, changeDay, day, kilos, money, recommend, shortDay, stock, sum, totals } from '../domain/model'
import type { Data } from '../domain/model'
import { Button, Empty, Modal } from './primitives'

const Chart = lazy(() => import('./chart'))
const palette = ['#148358', '#a4d8b6']
const compact = new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 })
function Trend({ data, dates }: { data: Data; dates: string[] }) {
  const options = useMemo(() => {
    const points = dates.map(date => totals(data, date, date))
    return {
      color: palette,
      textStyle: { fontFamily: 'Be Vietnam Pro' },
      tooltip: { trigger: 'axis', valueFormatter: money },
      legend: { bottom: 0, textStyle: { color: '#52675c' } },
      grid: { left: 12, top: 18, right: 18, bottom: 36, containLabel: true },
      xAxis: { type: 'category', data: dates.map(shortDay), axisLine: { lineStyle: { color: '#d9e5df' } }, axisTick: { show: false }, axisLabel: { color: '#52675c' } },
      yAxis: { type: 'value', axisLabel: { formatter: (value: number) => compact.format(value), color: '#52675c' }, splitLine: { lineStyle: { color: '#edf2ef', type: 'dashed' } } },
      series: [
        { type: 'line', name: 'Doanh thu', smooth: true, data: points.map(point => point.revenue), symbolSize: 7, lineStyle: { width: 3 }, areaStyle: { color: '#def2e6', opacity: 0.6 } },
        { type: 'line', name: 'Lợi nhuận', smooth: true, data: points.map(point => point.profit), symbolSize: 7, lineStyle: { width: 3 } },
      ],
    }
  }, [data, dates])
  return <Suspense fallback={<div className="chart" role="status">Đang tải biểu đồ…</div>}><Chart options={options} label="Biểu đồ đường doanh thu và lợi nhuận theo ngày" /></Suspense>
}
export function Dashboard() {
  const { data } = useFruitStore()
  const [period, setPeriod] = useState(7)
  const today = day()
  const dates = useMemo(() => Array.from({ length: period }, (_, index) => changeDay(today, index + 1 - period)), [period, today])
  const result = totals(data, dates[0], today)
  const warning = alerts(data)
  const leaders = data.fruits.map(fruit => ({ name: fruit.name, revenue: sum(data.sales.filter(row => row.fruitId === fruit.id && row.date >= dates[0] && row.date <= today), row => row.qty * row.price) })).filter(row => row.revenue).sort((a, b) => b.revenue - a.revenue).slice(0, 4)
  const stats = [
    { name: 'Doanh thu', value: money(result.revenue), detail: 'Tổng tiền bán trái cây', icon: CircleDollarSign, color: 'green' },
    { name: 'Lợi nhuận', value: money(result.profit), detail: 'Sau giá vốn, hao hụt và chi phí', icon: TrendingUp, color: 'mint' },
    { name: 'Đơn bán', value: result.orders, detail: 'Số đơn đã ghi nhận', icon: ShoppingBasket, color: 'blue' },
    { name: 'Cần nhập thêm', value: warning.length, detail: 'Mặt hàng chạm ngưỡng tồn', icon: Package, color: 'amber' },
  ]
  return <>
    <section className="hero">
      <div><div className="hero-date">{new Intl.DateTimeFormat('vi-VN', { dateStyle: 'full' }).format(new Date())}</div><h1>Tổng quan cửa hàng</h1><p>Theo dõi doanh thu, hàng tồn và các việc cần xử lý.</p></div>
      <div className="hero-actions"><Link className="button button-hero-secondary" to="/nhap-hang?new=1"><Package size={19} /> Ghi phiếu nhập</Link><Link className="button button-hero-primary" to="/ban-hang?new=1"><ShoppingBasket size={19} /> Ghi đơn bán</Link></div>
    </section>
    <div className="section-head"><h2>Kết quả kinh doanh</h2><select aria-label="Khoảng thời gian" value={period} onChange={event => setPeriod(Number(event.target.value))}><option value={7}>7 ngày qua</option><option value={14}>14 ngày qua</option><option value={30}>30 ngày qua</option></select></div>
    <div className="stats">{stats.map(({ name, value, detail, icon: Icon, color }) => <article className="card stat" key={name}><div className={'stat-icon ' + color}><Icon size={21} /></div><p>{name}</p><strong>{value}</strong><small>{detail}</small></article>)}</div>
    <div className="dashboard-grid">
      <section className="card panel"><h2>Doanh thu & lợi nhuận</h2><p className="muted">Biến động theo từng ngày</p><Trend data={data} dates={dates} /></section>
      <section className="card panel"><h2>Trái cây bán chạy</h2><p className="muted">Xếp theo doanh thu</p>{leaders.length ? <ol className="leaders">{leaders.map(row => <li key={row.name}><div><span>{row.name}</span><b>{money(row.revenue)}</b></div><div className="progress"><i style={{ width: (row.revenue / leaders[0].revenue * 100) + '%' }} /></div></li>)}</ol> : <Empty>Chưa có đơn bán.</Empty>}</section>
    </div>
    <section className="card panel stock-preview"><div className="section-head"><h2>Tồn kho cần chú ý</h2><Link to="/canh-bao">Xem cảnh báo</Link></div>
      {warning.length ? warning.map(item => <div className="alert-row" key={item.id}><span className="stat-icon amber"><CircleAlert size={19} /></span><div><strong>{item.name}</strong><p>Còn {kilos(item.remaining)} kg · Ngưỡng {kilos(item.minimum)} kg</p></div></div>) : <Empty>Tồn kho đang trên ngưỡng tối thiểu.</Empty>}
    </section>
  </>
}
export function Inventory() {
  const data = useFruitStore(state => state.data)
  return <section className="card records"><div className="section-head"><h2>Tồn kho hiện tại</h2><Link className="button" to="/nhap-hang?new=1">Ghi phiếu nhập</Link></div>
    {data.fruits.length ? <div className="table-scroll"><table><thead><tr><th>Trái cây</th><th>Tồn hiện tại</th><th>Ngưỡng tối thiểu</th><th>Tình trạng</th></tr></thead><tbody>{data.fruits.map(fruit => {
      const quantity = stock(data, fruit)
      return <tr key={fruit.id}><td>{fruit.name}</td><td>{kilos(quantity)} kg</td><td>{kilos(fruit.minimum)} kg</td><td><span className={'pill ' + (quantity <= fruit.minimum ? 'amber' : 'mint')}>{quantity <= fruit.minimum ? 'Cần nhập' : 'Đủ hàng'}</span></td></tr>
    })}</tbody></table></div> : <Empty>Thêm trái cây ở mục Danh mục để theo dõi tồn kho.</Empty>}</section>
}
export function Reports() {
  const data = useFruitStore(state => state.data)
  const [from, setFrom] = useState(day(-6))
  const [to, setTo] = useState(day())
  const dates = useMemo(() => {
    if (!from || !to || from > to || to > changeDay(from, 365)) return []
    const result = []
    for (let date = from; date <= to; date = changeDay(date, 1)) result.push(date)
    return result
  }, [from, to])
  const result = totals(data, from, to)
  const rows = [
    ['Doanh thu', result.revenue], ['Giá vốn hàng đã bán', result.cost], ['Giá vốn hao hụt', result.loss],
    ['Chi phí vận hành', result.expenses], ['Lợi nhuận', result.profit], ['Tiền nhập hàng', result.purchases],
  ] as const
  function download() {
    const contents = ['Chỉ tiêu,Số tiền (VND)', ...rows.map(([label, value]) => label + ',' + Number(value.toFixed(2)))].join('\r\n')
    const url = URL.createObjectURL(new Blob(['\uFEFF', contents], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'fruitbi-bao-cao-' + from + '-' + to + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 0)
  }
  return <section className="card panel"><div className="table-tools"><div className="date-range"><label>Từ ngày<input type="date" value={from} onChange={event => setFrom(event.target.value)} /></label><label>Đến ngày<input type="date" value={to} onChange={event => setTo(event.target.value)} /></label></div><Button onClick={download} disabled={!dates.length}><Download size={18} /> Tải CSV</Button></div>
    {dates.length ? <><Trend data={data} dates={dates} /><div className="table-scroll"><table><thead><tr><th>Chỉ tiêu</th><th>Số tiền</th></tr></thead><tbody>{rows.map(([label, value]) => <tr key={label}><td>{label}</td><td>{money(value)}</td></tr>)}</tbody></table></div><p className="muted">Tiền nhập hàng được theo dõi riêng. Lợi nhuận sử dụng giá vốn lưu trên đơn bán và bản ghi hao hụt.</p></> : <p role="alert" className="error">Chọn khoảng ngày hợp lệ, tối đa 366 ngày.</p>}
  </section>
}
export function Forecast() {
  const { data, settings } = useFruitStore()
  return <section className="card panel"><h2><BarChart3 size={22} /> Đề xuất cho 7 ngày tới</h2><p className="muted">Nhu cầu dựa trên số kg đã bán trong 7 ngày gần nhất. Lượng nhập bù nhu cầu và tồn tối thiểu. Giá đề xuất dựa trên giá vốn và biên lãi gộp mục tiêu {settings.margin}%.</p>
    {data.fruits.length ? <div className="table-scroll"><table><thead><tr><th>Trái cây</th><th>Nhu cầu</th><th>Nên nhập</th><th>Giá hiện tại</th><th>Giá đề xuất</th></tr></thead><tbody>{data.fruits.map(fruit => {
      const result = recommend(data, fruit, settings.margin)
      return <tr key={fruit.id}><td>{fruit.name}</td><td>{kilos(result.demand)} kg</td><td>{result.order ? result.order + ' kg' : 'Chưa cần'}</td><td>{money(fruit.price)}/kg</td><td>{money(result.price)}/kg</td></tr>
    })}</tbody></table></div> : <Empty>Thêm trái cây để xem đề xuất.</Empty>}
  </section>
}
export function Notifications() {
  const { data, read, markRead } = useFruitStore()
  const items = alerts(data)
  const unread = items.filter(item => !read.includes(item.id))
  return <section className="card panel"><div className="section-head"><h2><Bell size={21} /> Cảnh báo tồn kho</h2><Button disabled={!unread.length} onClick={() => markRead(unread.map(item => item.id))}>Đánh dấu tất cả đã đọc</Button></div>
    {items.length ? items.map(item => <div className="alert-row" key={item.id}><div className="stat-icon amber"><CircleAlert size={20} /></div><div><strong>{item.name}</strong><p>Còn {kilos(item.remaining)} kg · Ngưỡng {kilos(item.minimum)} kg</p></div>{read.includes(item.id) ? <span className="muted alert-action">Đã đọc</span> : <Button className="alert-action" onClick={() => markRead([item.id])}>Đánh dấu đã đọc</Button>}</div>) : <Empty>Chưa có cảnh báo.</Empty>}
  </section>
}
export function Preferences() {
  const { settings, saveSettings, reset } = useFruitStore()
  const [shop, setShop] = useState(settings.shop)
  const [margin, setMargin] = useState(String(settings.margin))
  const [confirm, setConfirm] = useState(false)
  const [status, setStatus] = useState('')
  return <div className="settings-grid"><section className="card panel"><h2>Thông tin cửa hàng</h2><form onSubmit={event => {
    event.preventDefault()
    if (!shop.trim()) { setStatus('Vui lòng nhập tên cửa hàng.'); return }
    saveSettings({ shop: shop.trim(), margin: Number(margin) })
    setStatus('Đã lưu cài đặt.')
  }}><div className="form-grid"><label>Tên cửa hàng<input required maxLength={80} value={shop} onChange={event => setShop(event.target.value)} /></label><label>Biên lãi gộp mục tiêu (%)<input required type="number" min={0} max={95} value={margin} onChange={event => setMargin(event.target.value)} /></label></div><div className="dialog-actions"><Button tone="primary" type="submit">Lưu cài đặt</Button></div></form>{status && <p role="status" className="notice">{status}</p>}</section>
  <section className="card panel"><h2>Dữ liệu mẫu</h2><p className="muted">Dữ liệu và các thay đổi được lưu trên trình duyệt này.</p><Button onClick={() => setConfirm(true)}>Khôi phục dữ liệu mẫu</Button></section>
  {confirm && <Modal title="Khôi phục dữ liệu mẫu?" description="Thao tác sẽ xóa các chỉnh sửa và đưa cài đặt về ban đầu." close={() => setConfirm(false)}><div className="dialog-actions"><Button onClick={() => setConfirm(false)}>Hủy</Button><Button tone="danger" onClick={() => { reset(); const next = useFruitStore.getState().settings; setShop(next.shop); setMargin(String(next.margin)); setConfirm(false); setStatus('Đã khôi phục dữ liệu mẫu.') }}>Khôi phục</Button></div></Modal>}</div>
}
