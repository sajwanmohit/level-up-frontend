import { apiClient, requireApiConfigured } from './client'
import type { AddMealInput, DailyNutrition } from '../types'

export function isValidNutritionDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const parsed = new Date(`${date}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}

function requireValidDate(date: string): void {
  if (!isValidNutritionDate(date)) {
    throw new Error('A valid date in YYYY-MM-DD format is required.')
  }
}

export async function getDailyNutrition(date: string): Promise<DailyNutrition> {
  requireValidDate(date)
  requireApiConfigured()
  const { data } = await apiClient.get<DailyNutrition>('/nutrition/daily', { params: { date } })
  return data
}

export async function addNutritionMeal(date: string, meal: AddMealInput): Promise<void> {
  requireValidDate(date)
  if (meal.foods.length === 0) {
    throw new Error('A meal must contain at least one food.')
  }
  requireApiConfigured()
  await apiClient.post(`/nutrition/daily/${encodeURIComponent(date)}/meals`, meal)
}

export async function deleteNutritionMeal(id: string): Promise<void> {
  requireApiConfigured()
  await apiClient.delete(`/nutrition/meals/${encodeURIComponent(id)}`)
}
