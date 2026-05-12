import { useState, useEffect } from 'react'
import { OrderProvider, useOrders } from './context/OrderContext'
import Pedidos from './pages/Pedidos'
import Bar from './pages/Bar'
import Cozinha from './pages/Cozinha'
import Mesas from './pages/Mesas'
import { formatDate } from './utils/time'

type Tab = 'pedidos' | 'bar' | 'cozinha' | 'mesas'

// ——— SVG Icons ———
const IconReceipt = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/>
    <line x1="9" y1="9" x2="15" y2="9"/>
    <line x1="9" y1="13" x2="15" y2="13"/>
    <line x1="9" y1="17" x2="12" y2="17"/>
  </svg>
)

const IconGlass = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 22h8"/>
    <path d="M7 10h10"/>
    <path d="M12 15v7"/>
    <path d="M6 2h12l-2 8H8L6 2z"/>
  </svg>
)

const IconFlame = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
  </svg>
)

const IconGrid = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1"/>
    <rect x="14" y="3" width="7" height="7" rx="1"/>
    <rect x="3" y="14" width="7" height="7" rx="1"/>
    <rect x="14" y="14" width="7" height="7" rx="1"/>
  </svg>
)

const IconUtensils = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/>
    <path d="M7 2v20"/>
    <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>
  </svg>
)

// ——— Live clock ———
function LiveClock() {
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="header-time">
      <span className="header-date">{formatDate()}</span>
      <span className="header-clock">
        {time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </span>
    </div>
  )
}

// ——— Tab bar ———
const TAB_CONFIG = [
  { id: 'pedidos' as Tab, label: 'Pedidos', Icon: IconReceipt },
  { id: 'bar' as Tab, label: 'Bar', Icon: IconGlass },
  { id: 'cozinha' as Tab, label: 'Cozinha', Icon: IconFlame },
  { id: 'mesas' as Tab, label: 'Mesas', Icon: IconGrid },
]

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('pedidos')
  const { state } = useOrders()

  const barCount = state.orders.filter(
    (o) => o.status === 'open' && o.items.some((i) => i.product.destination === 'bar' && i.status !== 'done')
  ).length

  const kitchenCount = state.orders.filter(
    (o) => o.status === 'open' && o.items.some((i) => i.product.destination === 'kitchen' && i.status !== 'done')
  ).length

  const occupiedCount = state.tables.filter((t) => t.status === 'occupied').length

  const badges: Record<Tab, number> = {
    pedidos: 0,
    bar: barCount,
    cozinha: kitchenCount,
    mesas: occupiedCount,
  }

  return (
    <div className="app">
      {/* Global header */}
      <header className="app-header">
        <div className="header-brand">
          <span className="header-logo"><IconUtensils /></span>
          <div>
            <div className="header-name">Sistema PDV</div>
            <div className="header-sub">Gestao de Pedidos</div>
          </div>
        </div>
        <LiveClock />
      </header>

      {/* Page content */}
      <div className="content">
        {activeTab === 'pedidos' && <Pedidos />}
        {activeTab === 'bar' && <Bar />}
        {activeTab === 'cozinha' && <Cozinha />}
        {activeTab === 'mesas' && <Mesas />}
      </div>

      {/* Tab bar */}
      <nav className="tab-bar">
        {TAB_CONFIG.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={`tab-btn${activeTab === id ? ' active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <div className="tab-icon-wrap">
              <Icon />
              {badges[id] > 0 && <span className="tab-badge">{badges[id]}</span>}
            </div>
            <span className="tab-label">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <OrderProvider>
      <AppContent />
    </OrderProvider>
  )
}
