import { apiClient, requireApiConfigured } from './client'
import type { ApiBodyWeight } from '../types'

export type BodyWeightInput = Omit<ApiBodyWeight, 'id'>

export async function getBodyWeight(range: { from: string; to: string }): Promise<ApiBodyWeight[]> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiBodyWeight[]>('/body-weight', { params: range })
  return data
}

export async function saveBodyWeight(input: BodyWeightInput): Promise<ApiBodyWeight> {
  requireApiConfigured()
  const { data } = await apiClient.put<ApiBodyWeight>('/body-weight', input)
  return data
}
