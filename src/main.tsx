
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useSearchParams } from 'react-router-dom'
import { Apple, Bell, ChartNoAxesCombined, CircleDollarSign, LayoutDashboard, Menu, Package, Settings, ShoppingBasket, Sprout, TrendingUp, Truck, Warehouse } from 'lucide-react'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/latin-500.css'
import '@fontsource/be-vietnam-pro/latin-600.css'
import '@fontsource/be-vietnam-pro/latin-700.css'
import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-500.css'
import '@fontsource/be-vietnam-pro/vietnamese-600.css'
import '@fontsource/be-vietnam-pro/vietnamese-700.css'
import './styles.css'
import { alerts } from './domain/model'
import type { Collection } from './domain/model'
import { useFruitStore } from './data/store'
import { Records } from './ui/records'
import { Dashboard, Forecast, Inventory, Notifications, Preferences, Reports } from './ui/insights'
import { Button, Modal } from './ui/primitives'
import { useState } from 'react'

const groups = [
  { name: 'Cửa hàng', items: [
    { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
    { path: '/ban-hang', label: 'Bán hàng', icon: ShoppingBasket },
    { path: '/nhap-hang', label: 'Nhập hàng', icon: Package },
    { path: '/ton-kho', label: 'Tồn kho & hao hụt', icon: Warehouse },
    { path: '/trai-cay', label: 'Danh mục trái cây', icon: Apple },
    { path: '/nha-cung-cap', label: 'Nhà cung cấp', icon: Truck },
  ] },
  { name: 'Phân tích', items: [
    { path: '/gia-thi-truong', label: 'Giá thị trường', icon: TrendingUp },
    { path: '/chi-phi', label: 'Chi phí', icon: CircleDollarSign },
    { path: '/bao-cao', label: 'Báo cáo', icon: ChartNoAxesCombined },
    { path: '/du-bao', label: 'Dự báo & đề xuất', icon: Sprout },
  ] },
  { name: 'Hệ thống', items: [
    { path: '/canh-bao', label: 'Cảnh báo', icon: Bell },
    { path: '/cai-dat', label: 'Cài đặt', icon: Settings },
  ] },
]
function Navigation({ unread, close }: { unread: number; close?: () => void }) {
  return <nav aria-label="Điều hướng chính">{groups.map(group => <div className="nav-group" key={group.name}>
    <p>{group.name}</p>{group.items.map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'} onClick={close}><Icon size={19} /><span>{label}</span>{path === '/canh-bao' && unread > 0 && <b className="nav-count">{unread}</b>}</NavLink>)}
  </div>)}</nav>
}
function RecordRoute({ collection }: { collection: Collection }) {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  return <Records key={location.pathname} collection={collection} initialAdd={params.get('new') === '1'} onCloseInitial={() => {
    if (params.has('new')) setParams({}, { replace: true })
  }} />
}
function App() {
  const { data, read, settings } = useFruitStore()
  const [menu, setMenu] = useState(false)
  const location = useLocation()
  const unread = alerts(data).filter(item => !read.includes(item.id)).length
  const active = groups.flatMap(group => group.items).find(item => item.path === location.pathname)
  return <div className="layout">
    <a className="skip" href="#content">Đến nội dung chính</a>
    <aside className="sidebar"><Link to="/" className="brand"><span><Sprout size={23} /></span><div>Fruit<em>BI</em><small>Quản lý trái cây</small></div></Link><Navigation unread={unread} /><div className="sidebar-footer"><span className="shop-avatar"><Warehouse size={19} /></span><strong>{settings.shop}</strong></div></aside>
    <div className="workspace"><header className="topbar"><div><Button className="mobile-menu" tone="plain" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu size={23} /></Button><span className="breadcrumb">{active?.label ?? 'FruitBI'}</span></div><div><span className="demo"><i /> Dữ liệu mẫu</span><Link className="button icon-link" to="/canh-bao" aria-label={unread ? 'Cảnh báo, ' + unread + ' chưa đọc' : 'Cảnh báo'}><Bell size={20} />{unread > 0 && <i />}</Link></div></header>
    <main id="content" tabIndex={-1}>
      {location.pathname !== '/' && active && <div className="page-title"><h1>{active.label}</h1></div>}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/ban-hang" element={<RecordRoute collection="sales" />} />
        <Route path="/nhap-hang" element={<RecordRoute collection="purchases" />} />
        <Route path="/ton-kho" element={<div className="inventory-grid"><Inventory /><h2>Lịch sử hao hụt</h2><Records collection="losses" /></div>} />
        <Route path="/trai-cay" element={<RecordRoute collection="fruits" />} />
        <Route path="/nha-cung-cap" element={<RecordRoute collection="suppliers" />} />
        <Route path="/gia-thi-truong" element={<RecordRoute collection="markets" />} />
        <Route path="/chi-phi" element={<RecordRoute collection="expenses" />} />
        <Route path="/bao-cao" element={<Reports />} />
        <Route path="/du-bao" element={<Forecast />} />
        <Route path="/canh-bao" element={<Notifications />} />
        <Route path="/cai-dat" element={<Preferences />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main></div>
    {menu && <Modal title="Điều hướng FruitBI" description="Chọn mục cần sử dụng." close={() => setMenu(false)}><Navigation unread={unread} close={() => setMenu(false)} /></Modal>}
  </div>
}
createRoot(document.getElementById('root')!).render(<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>)
