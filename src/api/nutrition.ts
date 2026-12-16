import { apiClient, requireApiConfigured } from './client'
import type { ApiNutritionEntry } from '../types'

export type NutritionInput = Omit<ApiNutritionEntry, 'id'>

export async function getDailyNutrition(date: string): Promise<ApiNutritionEntry> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiNutritionEntry>('/nutrition/daily', { params: { date } })
  return data
}

export async function saveDailyNutrition(input: NutritionInput, exists: boolean): Promise<ApiNutritionEntry> {
  requireApiConfigured()
  const { data } = exists
    ? await apiClient.put<ApiNutritionEntry>(`/nutrition/daily/${encodeURIComponent(input.date)}`, input)
    : await apiClient.post<ApiNutritionEntry>('/nutrition/daily', input)
  return data
}

export async function copyPreviousNutrition(date: string): Promise<ApiNutritionEntry> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiNutritionEntry>('/nutrition/copy-previous', null, { params: { date } })
  return data
}

export async function getNutritionHistory(range: { from: string; to: string }): Promise<ApiNutritionEntry[]> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiNutritionEntry[]>('/nutrition', { params: range })
  return data
}
