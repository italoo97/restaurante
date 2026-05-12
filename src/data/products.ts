import { Product } from '../types'

export const PRODUCTS: Product[] = [
  {
    id: 'coxinha',
    name: 'Porcao de Coxinha',
    price: 28.00,
    destination: 'kitchen',
    description: '12 unidades crocantes',
    category: 'food',
    imageUrl: 'https://images.unsplash.com/photo-1562059390-a761a084768e?w=600&q=80',
    imgBg: '#3d1f00',
  },
  {
    id: 'coca',
    name: 'Coca-Cola',
    price: 8.00,
    destination: 'bar',
    description: 'Lata 350ml gelada',
    category: 'drink',
    imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=600&q=80',
    imgBg: '#1a0000',
  },
  {
    id: 'cerveja',
    name: 'Cerveja',
    price: 12.00,
    destination: 'bar',
    description: 'Long neck 355ml',
    category: 'drink',
    imageUrl: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=600&q=80',
    imgBg: '#1c1400',
  },
]
