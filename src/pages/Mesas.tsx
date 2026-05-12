import { useState, useEffect } from 'react'
import { useOrders } from '../context/OrderContext'
import { formatTableTime } from '../utils/time'
import { TableStatus } from '../types'

// ——— SVG top-down table ———
function TableSVG({
  status,
  active,
  num,
  time,
}: {
  status: TableStatus
  active: boolean
  num: number
  time?: string
}) {
  const palette = {
    free:     { table: '#18202e', chair: '#10161f', border: '#243050', text: '#4a5880' },
    occupied: { table: '#281a06', chair: '#1a1104', border: '#7a4c12', text: '#f59e0b' },
    reserved: { table: '#0e1c32', chair: '#091424', border: '#1e3f6a', text: '#60a5fa' },
  }
  const p = palette[status]
  const activeStroke = '#f59e0b'

  return (
    <svg viewBox="0 0 100 82" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block', width: '100%' }}>
      {/* Top chairs */}
      <rect x="18" y="2" width="26" height="11" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>
      <rect x="56" y="2" width="26" height="11" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>
      {/* Bottom chairs */}
      <rect x="18" y="69" width="26" height="11" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>
      <rect x="56" y="69" width="26" height="11" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>
      {/* Left chair */}
      <rect x="2" y="25" width="11" height="32" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>
      {/* Right chair */}
      <rect x="87" y="25" width="11" height="32" rx="4" fill={p.chair} stroke={p.border} strokeWidth="1"/>

      {/* Table surface */}
      <rect x="16" y="15" width="68" height="52" rx="9"
        fill={p.table}
        stroke={active ? activeStroke : p.border}
        strokeWidth={active ? '2' : '1.5'}
      />

      {/* Table cloth subtle inner */}
      <rect x="20" y="19" width="60" height="44" rx="6"
        fill="none"
        stroke={active ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.03)'}
        strokeWidth="1"
      />

      {/* Number */}
      <text
        x="50" y={time ? "35" : "41"}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="16"
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        fill={active ? activeStroke : p.text}
        letterSpacing="-0.5"
      >
        {num}
      </text>

      {/* Occupancy time */}
      {time && (
        <text
          x="50" y="53"
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="9"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
          fill={p.text}
          opacity="0.85"
        >
          {time}
        </text>
      )}
    </svg>
  )
}

// ——— Modal ———
function MesaModal({
  tableId,
  onClose,
}: {
  tableId: number
  onClose: () => void
}) {
  const { state, closeOrder, setTableStatus } = useOrders()
  const table = state.tables.find((t) => t.id === tableId)!
  const order = table.currentOrderId
    ? state.orders.find((o) => o.id === table.currentOrderId)
    : null
  const total = order
    ? order.items.reduce((s, i) => s + i.product.price * i.quantity, 0)
    : 0

  const handleClose = () => {
    if (order) closeOrder(order.id)
    onClose()
  }

  const statusLabel = { free: 'Livre', occupied: 'Ocupada', reserved: 'Reservada' }
  const statusColor = { free: 'var(--green)', occupied: 'var(--brand)', reserved: 'var(--blue)' }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="modal-title">Mesa {table.id}</div>
            <div className="modal-status" style={{ color: statusColor[table.status] }}>
              {statusLabel[table.status]}
              {order && ` · ${formatTableTime(order.createdAt)} aberta`}
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {order ? (
            <>
              <div className="modal-order-id">
                Pedido #{String(order.code).padStart(3, '0')}
              </div>
              <div className="modal-items">
                {order.items.map((item) => (
                  <div key={item.id} className="modal-item">
                    <div className="modal-item-left">
                      <span className="modal-item-qty">{item.quantity}×</span>
                      <span className="modal-item-name">{item.product.name}</span>
                    </div>
                    <span className="modal-item-price">
                      R$ {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="modal-total">
                <span>Total</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
              <button className="modal-btn-pay" onClick={handleClose}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Confirmar Pagamento e Fechar Mesa
              </button>
            </>
          ) : (
            <div className="modal-empty-actions">
              {table.status === 'free' && (
                <button className="modal-btn-reserve" onClick={() => { setTableStatus(table.id, 'reserved'); onClose() }}>
                  Marcar como Reservada
                </button>
              )}
              {table.status === 'reserved' && (
                <>
                  <p className="modal-empty-text">Mesa reservada, sem pedido aberto.</p>
                  <button className="modal-btn-free" onClick={() => { setTableStatus(table.id, 'free'); onClose() }}>
                    Cancelar Reserva
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ——— Page ———
export default function Mesas() {
  const { state } = useOrders()
  const [modal, setModal] = useState<number | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000)
    return () => clearInterval(id)
  }, [])

  const freeCount     = state.tables.filter((t) => t.status === 'free').length
  const occupiedCount = state.tables.filter((t) => t.status === 'occupied').length
  const reservedCount = state.tables.filter((t) => t.status === 'reserved').length

  const getOrder = (tableId: number) => {
    const t = state.tables.find((x) => x.id === tableId)
    if (!t?.currentOrderId) return null
    return state.orders.find((o) => o.id === t.currentOrderId) ?? null
  }

  return (
    <div className="page">
      {/* Stats */}
      <div className="mesas-stats">
        <div className="mesas-stat free">
          <span className="mesas-stat-num">{freeCount}</span>
          <span className="mesas-stat-label">Livres</span>
        </div>
        <div className="mesas-stat occupied">
          <span className="mesas-stat-num">{occupiedCount}</span>
          <span className="mesas-stat-label">Ocupadas</span>
        </div>
        <div className="mesas-stat reserved">
          <span className="mesas-stat-num">{reservedCount}</span>
          <span className="mesas-stat-label">Reservadas</span>
        </div>
      </div>

      {/* Tables grid */}
      <div className="mesas-grid">
        {state.tables.map((table) => {
          const order = getOrder(table.id)
          const time = order ? formatTableTime(order.createdAt) : undefined
          return (
            <div
              key={table.id}
              className={`mesa-table-wrap status-${table.status}${modal === table.id ? ' active' : ''}`}
              onClick={() => setModal(table.id)}
            >
              <TableSVG
                status={table.status}
                active={modal === table.id}
                num={table.id}
                time={time}
              />
            </div>
          )
        })}
      </div>

      {/* Modal */}
      {modal !== null && (
        <MesaModal tableId={modal} onClose={() => setModal(null)} />
      )}
    </div>
  )
}
