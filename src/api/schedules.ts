import { apiClient, requireApiConfigured } from './client'
import type { ApiSchedule, ApiScheduleAdherence } from '../types'

export async function getSchedules(date?: string): Promise<ApiSchedule[]> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiSchedule[]>('/schedules', { params: date ? { date } : {} })
  return data
}

export async function getScheduleAdherence(date?: string): Promise<ApiScheduleAdherence> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiScheduleAdherence>('/schedules/adherence', { params: date ? { date } : {} })
  return data
}

export async function startSchedule(id: string): Promise<ApiSchedule> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiSchedule>(`/schedules/${encodeURIComponent(id)}/start`)
  return data
}

export async function rescheduleSchedule(id: string, date: string): Promise<ApiSchedule> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiSchedule>(`/schedules/${encodeURIComponent(id)}/reschedule`, { date })
  return data
}

export async function completeSchedule(id: string, workoutId?: string): Promise<ApiSchedule> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiSchedule>(`/schedules/${encodeURIComponent(id)}/complete`, { workoutId })
  return data
}

export async function missSchedule(id: string): Promise<ApiSchedule> {
  requireApiConfigured()
  const { data } = await apiClient.post<ApiSchedule>(`/schedules/${encodeURIComponent(id)}/miss`)
  return data
}
