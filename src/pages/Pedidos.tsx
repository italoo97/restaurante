import { useState } from 'react'
import { useOrders } from '../context/OrderContext'
import { PRODUCTS } from '../data/products'
import { CartItem, Category } from '../types'

type Filter = 'all' | Category

export default function Pedidos() {
  const { state, placeOrder } = useOrders()
  const [selectedTable, setSelectedTable] = useState<number | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [showSuccess, setShowSuccess] = useState(false)
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({})

  const filtered = filter === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === filter)

  const addToCart = (product: typeof PRODUCTS[0]) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id)
      if (existing) return prev.map((i) => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === productId)
      if (!existing) return prev
      if (existing.quantity === 1) return prev.filter((i) => i.product.id !== productId)
      return prev.map((i) => i.product.id === productId ? { ...i, quantity: i.quantity - 1 } : i)
    })
  }

  const getQty = (id: string) => cart.find((i) => i.product.id === id)?.quantity ?? 0

  const total = cart.reduce((s, i) => s + i.product.price * i.quantity, 0)
  const totalItems = cart.reduce((s, i) => s + i.quantity, 0)

  const handleSubmit = () => {
    if (!selectedTable || cart.length === 0) return
    placeOrder(selectedTable, cart)
    setCart([])
    setSelectedTable(null)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 2500)
  }

  return (
    <div className="page">
      {showSuccess && (
        <div className="toast">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Pedido enviado com sucesso
        </div>
      )}

      {/* Mesa selector */}
      <section className="pdv-section">
        <div className="pdv-section-header">
          <span className="pdv-section-label">Mesa</span>
          {selectedTable && (
            <span className="pdv-selected-tag">Mesa {selectedTable} selecionada</span>
          )}
        </div>
        <div className="mesa-chips">
          {state.tables.map((t) => (
            <button
              key={t.id}
              disabled={t.status !== 'free'}
              className={`mesa-chip${t.status !== 'free' ? ' unavailable' : ''}${selectedTable === t.id ? ' active' : ''}`}
              onClick={() => t.status === 'free' && setSelectedTable(t.id)}
            >
              {t.id}
            </button>
          ))}
        </div>
      </section>

      {/* Filter tabs */}
      <section className="pdv-section">
        <div className="filter-tabs">
          {(['all', 'food', 'drink'] as Filter[]).map((f) => (
            <button
              key={f}
              className={`filter-tab${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Todos' : f === 'food' ? 'Comida' : 'Bebidas'}
            </button>
          ))}
        </div>
      </section>

      {/* Product grid */}
      <section className="pdv-section">
        <div className="product-grid">
          {filtered.map((product) => {
            const qty = getQty(product.id)
            const hasError = imgErrors[product.id]
            return (
              <div key={product.id} className={`product-card${qty > 0 ? ' in-cart' : ''}`}>
                {/* Image */}
                <div className="product-img-wrap" style={{ background: product.imgBg }}>
                  {!hasError ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="product-img"
                      onError={() => setImgErrors((e) => ({ ...e, [product.id]: true }))}
                    />
                  ) : (
                    <div className="product-img-fallback">{product.name[0]}</div>
                  )}
                  <span className={`product-dest-tag ${product.destination}`}>
                    {product.destination === 'kitchen' ? 'Cozinha' : 'Bar'}
                  </span>
                  {qty > 0 && <div className="product-qty-overlay">{qty}</div>}
                </div>

                {/* Info */}
                <div className="product-body">
                  <div className="product-name">{product.name}</div>
                  <div className="product-desc">{product.description}</div>
                  <div className="product-row">
                    <span className="product-price">R$ {product.price.toFixed(2)}</span>
                    <div className="qty-ctrl">
                      {qty > 0 ? (
                        <>
                          <button className="qty-btn minus" onClick={() => removeFromCart(product.id)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                          </button>
                          <span className="qty-val">{qty}</span>
                          <button className="qty-btn plus" onClick={() => addToCart(product)}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                          </button>
                        </>
                      ) : (
                        <button className="qty-btn add" onClick={() => addToCart(product)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Cart footer */}
      {cart.length > 0 && (
        <div className="cart-bar">
          <div className="cart-info">
            <div className="cart-count">{totalItems} {totalItems === 1 ? 'item' : 'itens'}</div>
            <div className="cart-total">R$ {total.toFixed(2)}</div>
          </div>
          <button
            className={`cart-submit${!selectedTable ? ' disabled' : ''}`}
            onClick={handleSubmit}
            disabled={!selectedTable}
          >
            {selectedTable ? `Enviar — Mesa ${selectedTable}` : 'Selecione uma mesa'}
          </button>
        </div>
      )}
    </div>
  )
}
