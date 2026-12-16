import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCurrentUser } from './user'
import { getProfile, updateProfile } from './profile'
import { copyPreviousNutrition, saveDailyNutrition } from './nutrition'
import { getDashboardAnalytics, getNutritionAnalytics, getWorkoutRangeAnalytics } from './analytics'
import type { FitnessProfile } from '../types'

const apiMocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn() }))

vi.mock('./client', () => ({
  apiClient: apiMocks,
  isApiConfigured: true,
  requireApiConfigured: vi.fn(),
}))

const profile: FitnessProfile = {
  id: 'profile-id',
  userId: 'user-id',
  primaryGoal: 'STRENGTH',
  experienceLevel: 'INTERMEDIATE',
  ageYears: 30,
  heightCm: 175,
  yearsTraining: 5,
  monthsTraining: 0,
  trainingFrequency: 4,
  currentTrainingFrequency: 4,
  workoutDurationMinutes: 60,
  gymEnvironment: 'COMMERCIAL_GYM',
  timezone: 'Asia/Kolkata',
  squatFamiliarity: null,
  benchPressFamiliarity: null,
  deadliftFamiliarity: null,
  overheadPressFamiliarity: null,
  currentProgrammeStatus: null,
  injuryOrMovementNotes: null,
  preferredTrainingDays: ['MONDAY'],
  equipment: ['Barbell'],
  secondaryGoals: [],
  musclePriorities: [],
  restrictions: [{ id: 'restriction-id', exerciseId: null, restrictionText: 'Avoid overhead press' }],
}

beforeEach(() => {
  vi.clearAllMocks()
  sessionStorage.clear()
})

describe('fitness data API contracts', () => {
  it('fetches the signed-in user and profile without accepting a user ID', async () => {
    const user = { id: 'user-id', name: 'Taylor Athlete', email: 'taylor@example.com' }
    apiMocks.get.mockResolvedValueOnce({ data: user }).mockResolvedValueOnce({ data: profile })

    await expect(getCurrentUser()).resolves.toEqual(user)
    await expect(getProfile()).resolves.toEqual(profile)
    expect(apiMocks.get).toHaveBeenNthCalledWith(1, '/users/me')
    expect(apiMocks.get).toHaveBeenNthCalledWith(2, '/profile')
  })

  it('preserves profile fields while excluding response-only identifiers from updates', async () => {
    apiMocks.put.mockResolvedValue({ data: profile })

    await updateProfile({ ...profile, ageYears: 31 })

    const [, request] = apiMocks.put.mock.calls[0]
    expect(apiMocks.put).toHaveBeenCalledWith('/profile', expect.objectContaining({
      ageYears: 31,
      yearsTraining: 5,
      secondaryGoals: [],
      preferredTrainingDays: ['MONDAY'],
      restrictions: [{ exerciseId: null, restrictionText: 'Avoid overhead press' }],
    }))
    expect(request).not.toHaveProperty('id')
    expect(request).not.toHaveProperty('userId')
  })

  it('uses create and update routes for daily nutrition and copies to the selected date', async () => {
    const input = {
      date: '2026-10-20',
      calories: 1800,
      protein: 120,
      carbohydrates: 200,
      fats: 60,
      fibre: 25,
    }
    apiMocks.post.mockResolvedValue({ data: { id: 'nutrition-id', ...input } })
    apiMocks.put.mockResolvedValue({ data: { id: 'nutrition-id', ...input } })

    await saveDailyNutrition(input, false)
    await saveDailyNutrition(input, true)
    await copyPreviousNutrition(input.date)

    expect(apiMocks.post).toHaveBeenCalledWith('/nutrition/daily', input)
    expect(apiMocks.put).toHaveBeenCalledWith('/nutrition/daily/2026-10-20', input)
    expect(apiMocks.post).toHaveBeenLastCalledWith('/nutrition/copy-previous', null, { params: { date: input.date } })
  })

  it('requests chart-ready analytics with only the documented range parameters', async () => {
    apiMocks.get.mockResolvedValue({ data: {} })
    await getDashboardAnalytics()
    await getWorkoutRangeAnalytics({ from: '2026-10-01', to: '2026-10-30' }, 'WEEKLY')
    await getNutritionAnalytics({ from: '2026-10-01', to: '2026-10-30' })

    expect(apiMocks.get).toHaveBeenNthCalledWith(1, '/analytics/dashboard')
    expect(apiMocks.get).toHaveBeenNthCalledWith(2, '/analytics/workouts', {
      params: { from: '2026-10-01', to: '2026-10-30', interval: 'WEEKLY' },
    })
    expect(apiMocks.get).toHaveBeenNthCalledWith(3, '/analytics/nutrition', {
      params: { from: '2026-10-01', to: '2026-10-30' },
    })
  })
})
