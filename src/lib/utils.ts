import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number | string): string {
  if (value === null || value === undefined || value === '') return ''
  const number = typeof value === 'string' ? parseFloat(value.replace(/\./g, '')) : value
  if (isNaN(number)) return ''
  return number.toLocaleString('id-ID')
}

export function parseNumber(value: string): number {
  if (!value) return 0
  const cleanValue = value.replace(/\./g, '').replace(/,/g, '.')
  const number = parseFloat(cleanValue)
  return isNaN(number) ? 0 : number
}
