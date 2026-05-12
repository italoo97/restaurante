import { Urgency } from '../types'

export function formatElapsed(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000)
  const m = Math.floor(diff / 60)
  const s = diff % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function getUrgency(ts: number): Urgency {
  const minutes = (Date.now() - ts) / 60000
  if (minutes < 5) return 'low'
  if (minutes < 10) return 'mid'
  return 'high'
}

export function formatTableTime(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000)
  if (diff < 3600) {
    const m = Math.floor(diff / 60)
    return `${m}min`
  }
  const h = Math.floor(diff / 3600)
  const m = Math.floor((diff % 3600) / 60)
  return `${h}h${m > 0 ? ` ${m}min` : ''}`
}

export function formatDate(): string {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  })
}
