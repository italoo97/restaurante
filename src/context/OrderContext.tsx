import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import { Order, Table, CartItem, TableStatus, ItemStatus, OrderStatus } from '../types'

const TOTAL_TABLES = 12

const initialTables: Table[] = Array.from({ length: TOTAL_TABLES }, (_, i) => ({
  id: i + 1,
  status: 'free' as TableStatus,
}))

interface State {
  orders: Order[]
  tables: Table[]
  counter: number
}

const initialState: State = {
  orders: [],
  tables: initialTables,
  counter: 0,
}

type Action =
  | { type: 'PLACE_ORDER'; tableId: number; items: CartItem[] }
  | { type: 'UPDATE_ITEM_STATUS'; orderId: string; itemId: string; status: ItemStatus }
  | { type: 'CLOSE_ORDER'; orderId: string }
  | { type: 'SET_TABLE_STATUS'; tableId: number; status: TableStatus }

function uid(): string {
  return Math.random().toString(36).slice(2, 10)
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'PLACE_ORDER': {
      const newCounter = state.counter + 1
      const orderId = uid()
      const order: Order = {
        id: orderId,
        code: newCounter,
        tableId: action.tableId,
        items: action.items.map((ci) => ({
          id: uid(),
          product: ci.product,
          quantity: ci.quantity,
          notes: '',
          status: 'waiting' as ItemStatus,
        })),
        status: 'open',
        createdAt: Date.now(),
        paid: false,
      }
      const tables = state.tables.map((t) =>
        t.id === action.tableId
          ? { ...t, status: 'occupied' as TableStatus, currentOrderId: orderId }
          : t
      )
      return { ...state, counter: newCounter, orders: [...state.orders, order], tables }
    }

    case 'UPDATE_ITEM_STATUS': {
      const orders = state.orders.map((o) => {
        if (o.id !== action.orderId) return o
        const items = o.items.map((i) =>
          i.id === action.itemId ? { ...i, status: action.status } : i
        )
        return { ...o, items }
      })
      return { ...state, orders }
    }

    case 'CLOSE_ORDER': {
      const order = state.orders.find((o) => o.id === action.orderId)
      const orders = state.orders.map((o) =>
        o.id === action.orderId ? { ...o, status: 'closed' as OrderStatus, paid: true } : o
      )
      const tables = order
        ? state.tables.map((t) =>
            t.id === order.tableId
              ? { ...t, status: 'free' as TableStatus, currentOrderId: undefined }
              : t
          )
        : state.tables
      return { ...state, orders, tables }
    }

    case 'SET_TABLE_STATUS': {
      const tables = state.tables.map((t) =>
        t.id === action.tableId ? { ...t, status: action.status } : t
      )
      return { ...state, tables }
    }

    default:
      return state
  }
}

interface ContextValue {
  state: State
  placeOrder: (tableId: number, items: CartItem[]) => void
  updateItemStatus: (orderId: string, itemId: string, status: ItemStatus) => void
  closeOrder: (orderId: string) => void
  setTableStatus: (tableId: number, status: TableStatus) => void
}

const OrderContext = createContext<ContextValue | null>(null)

export function OrderProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  return (
    <OrderContext.Provider
      value={{
        state,
        placeOrder: (tableId, items) => dispatch({ type: 'PLACE_ORDER', tableId, items }),
        updateItemStatus: (orderId, itemId, status) =>
          dispatch({ type: 'UPDATE_ITEM_STATUS', orderId, itemId, status }),
        closeOrder: (orderId) => dispatch({ type: 'CLOSE_ORDER', orderId }),
        setTableStatus: (tableId, status) =>
          dispatch({ type: 'SET_TABLE_STATUS', tableId, status }),
      }}
    >
      {children}
    </OrderContext.Provider>
  )
}

export function useOrders() {
  const ctx = useContext(OrderContext)
  if (!ctx) throw new Error('useOrders must be used within OrderProvider')
  return ctx
}
