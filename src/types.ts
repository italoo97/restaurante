export type Destination = 'kitchen' | 'bar'
export type ItemStatus = 'waiting' | 'preparing' | 'done'
export type TableStatus = 'free' | 'occupied' | 'reserved'
export type OrderStatus = 'open' | 'closed'
export type Category = 'food' | 'drink'
export type Urgency = 'low' | 'mid' | 'high'

export interface Product {
  id: string
  name: string
  price: number
  destination: Destination
  description: string
  imageUrl: string
  imgBg: string
  category: Category
}

export interface OrderItem {
  id: string
  product: Product
  quantity: number
  notes: string
  status: ItemStatus
}

export interface Order {
  id: string
  code: number
  tableId: number
  items: OrderItem[]
  status: OrderStatus
  createdAt: number
  paid: boolean
}

export interface Table {
  id: number
  status: TableStatus
  currentOrderId?: string
}

export interface CartItem {
  product: Product
  quantity: number
}
