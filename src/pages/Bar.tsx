import { useState, useEffect } from 'react'
import { useOrders } from '../context/OrderContext'
import { formatElapsed, getUrgency } from '../utils/time'
import { ItemStatus } from '../types'

const StatusIcon = ({ status }: { status: ItemStatus }) => {
  if (status === 'done') return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
  if (status === 'preparing') return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  )
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/>
    </svg>
  )
}

export default function Bar() {
  const { state, updateItemStatus } = useOrders()
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const barOrders = state.orders
    .filter((o) => o.status === 'open' && o.items.some((i) => i.product.destination === 'bar'))
    .sort((a, b) => a.createdAt - b.createdAt)

  if (barOrders.length === 0) {
    return (
      <div className="page">
        <div className="kds-header-bar">
          <h1 className="kds-title">Bar</h1>
        </div>
        <div className="kds-empty">
          <div className="kds-empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/>
              <path d="M6 2h12l-2 8H8L6 2z"/>
            </svg>
          </div>
          <p className="kds-empty-title">Sem pedidos no momento</p>
          <p className="kds-empty-sub">Os pedidos do bar aparecerao aqui</p>
        </div>
      </div>
    )
  }

  const pendingCount = barOrders.filter((o) =>
    o.items.some((i) => i.product.destination === 'bar' && i.status !== 'done')
  ).length

  return (
    <div className="page">
      <div className="kds-header-bar">
        <div className="kds-title-row">
          <h1 className="kds-title">Bar</h1>
          <span className="kds-count-badge">{pendingCount} pendente{pendingCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="kds-legend">
          <span className="legend-dot low"/>Ate 5min
          <span className="legend-dot mid"/>5–10min
          <span className="legend-dot high"/>+10min
        </div>
      </div>

      <div className="kds-grid">
        {barOrders.map((order) => {
          const items = order.items.filter((i) => i.product.destination === 'bar')
          const allDone = items.every((i) => i.status === 'done')
          const urgency = getUrgency(order.createdAt)
          const elapsed = formatElapsed(order.createdAt)

          return (
            <div key={order.id} className={`kds-card urgency-${urgency}${allDone ? ' kds-card-done' : ''}`}>
              {/* Card header */}
              <div className="kds-card-header">
                <div className="kds-card-left">
                  <span className="kds-order-num">#{String(order.code).padStart(3, '0')}</span>
                  <span className="kds-mesa-tag">Mesa {order.tableId}</span>
                </div>
                <div className="kds-card-right">
                  {allDone
                    ? <span className="kds-done-pill">Pronto</span>
                    : <span className={`kds-timer urgency-${urgency}`}>{elapsed}</span>
                  }
                </div>
              </div>

              {/* Items */}
              <div className="kds-items">
                {items.map((item) => (
                  <div key={item.id} className={`kds-item status-${item.status}`}>
                    <div className="kds-item-left">
                      <span className="kds-item-qty">{item.quantity}×</span>
                      <span className="kds-item-name">{item.product.name}</span>
                    </div>
                    <div className="kds-item-action">
                      {item.status === 'waiting' && (
                        <button
                          className="kds-btn kds-btn-start"
                          onClick={() => updateItemStatus(order.id, item.id, 'preparing')}
                        >
                          Iniciar
                        </button>
                      )}
                      {item.status === 'preparing' && (
                        <button
                          className="kds-btn kds-btn-finish"
                          onClick={() => updateItemStatus(order.id, item.id, 'done')}
                        >
                          Finalizar
                        </button>
                      )}
                      {item.status === 'done' && (
                        <span className="kds-status-done">
                          <StatusIcon status="done" /> Pronto
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
