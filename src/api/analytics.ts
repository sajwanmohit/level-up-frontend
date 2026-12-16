import { apiClient, requireApiConfigured } from './client'
import type {
  ApiDailyAnalytics,
  ApiDashboardAnalytics,
  ApiNutritionAnalytics,
  ApiWorkoutRangeAnalytics,
} from '../types'

export async function getDashboardAnalytics(): Promise<ApiDashboardAnalytics> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiDashboardAnalytics>('/analytics/dashboard')
  return data
}

export async function getDailyAnalytics(workoutId: string): Promise<ApiDailyAnalytics> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiDailyAnalytics>('/analytics/daily', {
    params: { workoutId },
  })
  return data
}

export async function getWorkoutRangeAnalytics(
  range: { from: string; to: string },
  interval: ApiWorkoutRangeAnalytics['interval'],
): Promise<ApiWorkoutRangeAnalytics> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiWorkoutRangeAnalytics>('/analytics/workouts', {
    params: { ...range, interval },
  })
  return data
}

export async function getNutritionAnalytics(range: { from: string; to: string }): Promise<ApiNutritionAnalytics> {
  requireApiConfigured()
  const { data } = await apiClient.get<ApiNutritionAnalytics>('/analytics/nutrition', { params: range })
  return data
}
