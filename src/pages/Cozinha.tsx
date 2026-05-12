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

export default function Cozinha() {
  const { state, updateItemStatus } = useOrders()
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(id)
  }, [])

  const kitchenOrders = state.orders
    .filter((o) => o.status === 'open' && o.items.some((i) => i.product.destination === 'kitchen'))
    .sort((a, b) => a.createdAt - b.createdAt)

  if (kitchenOrders.length === 0) {
    return (
      <div className="page">
        <div className="kds-header-bar">
          <h1 className="kds-title">Cozinha</h1>
        </div>
        <div className="kds-empty">
          <div className="kds-empty-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
            </svg>
          </div>
          <p className="kds-empty-title">Sem pedidos no momento</p>
          <p className="kds-empty-sub">Os pedidos da cozinha aparecerao aqui</p>
        </div>
      </div>
    )
  }

  const pendingCount = kitchenOrders.filter((o) =>
    o.items.some((i) => i.product.destination === 'kitchen' && i.status !== 'done')
  ).length

  return (
    <div className="page">
      <div className="kds-header-bar">
        <div className="kds-title-row">
          <h1 className="kds-title">Cozinha</h1>
          <span className="kds-count-badge">{pendingCount} pendente{pendingCount !== 1 ? 's' : ''}</span>
        </div>
        <div className="kds-legend">
          <span className="legend-dot low"/>Ate 5min
          <span className="legend-dot mid"/>5–10min
          <span className="legend-dot high"/>+10min
        </div>
      </div>

      <div className="kds-grid">
        {kitchenOrders.map((order) => {
          const items = order.items.filter((i) => i.product.destination === 'kitchen')
          const allDone = items.every((i) => i.status === 'done')
          const urgency = getUrgency(order.createdAt)
          const elapsed = formatElapsed(order.createdAt)

          return (
            <div key={order.id} className={`kds-card urgency-${urgency}${allDone ? ' kds-card-done' : ''}`}>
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
