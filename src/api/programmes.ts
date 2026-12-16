import { apiClient, requireApiConfigured } from './client'
import type { ApiProgramme } from '../types'

export type GenerateProgrammeRequest = {
  durationWeeks: number
  startDate: string
  name?: string
  changeRationale?: string
}

export async function getActiveProgramme(): Promise<ApiProgramme> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiProgramme>('/programmes/active')
  return data
}

export async function getProgrammeHistory(): Promise<ApiProgramme[]> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiProgramme[]>('/programmes/history')
  return data
}

export async function generateProgramme(input: GenerateProgrammeRequest): Promise<ApiProgramme> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiProgramme>('/programmes/generate', input)
  return data
}

export async function activateProgramme(id: string): Promise<ApiProgramme> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiProgramme>(`/programmes/${encodeURIComponent(id)}/activate`)
  return data
}
