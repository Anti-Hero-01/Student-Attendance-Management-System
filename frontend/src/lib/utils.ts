import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function formatPercentage(value: number) {
  return `${Math.round(value * 100) / 100}%`
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case 'present':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'absent':
      return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'pending':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    default:
      return 'bg-muted text-muted-foreground border-border'
  }
}

export function getNotificationTypeColor(type: string) {
  switch (type) {
    case 'success':
      return 'bg-green-500/20 text-green-400 border-green-500/30'
    case 'warning':
      return 'bg-amber-500/20 text-amber-400 border-amber-500/30'
    case 'error':
      return 'bg-red-500/20 text-red-400 border-red-500/30'
    case 'info':
    default:
      return 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  }
}
