import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getCurrentUser } from './user'
import { getProfile, updateProfile } from './profile'
import { addNutritionMeal, deleteNutritionMeal, getDailyNutrition } from './nutrition'
import { getDashboardAnalytics, getNutritionAnalytics, getWorkoutRangeAnalytics } from './analytics'
import type { FitnessProfile } from '../types'

const apiMocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }))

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
  preferredTrainingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'],
  equipment: ['Barbell'],
  secondaryGoals: [],
  musclePriorities: [],
  restrictions: [{
    id: 'restriction-id',
    exerciseId: null,
    exerciseName: 'Overhead press',
    restrictionText: 'Avoid overhead press',
  }],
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

  it('saves every profile field except top-level identifiers', async () => {
    apiMocks.put.mockResolvedValue({ data: profile })

    await updateProfile({ ...profile, ageYears: 31 })

    const [, request] = apiMocks.put.mock.calls[0]
    expect(apiMocks.put).toHaveBeenCalledWith('/profile', expect.objectContaining({
      ageYears: 31,
      yearsTraining: 5,
      secondaryGoals: [],
      preferredTrainingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'],
      equipment: ['Barbell'],
      musclePriorities: [],
      restrictions: [{ exerciseId: null, restrictionText: 'Avoid overhead press' }],
    }))
    expect(request).not.toHaveProperty('id')
    expect(request).not.toHaveProperty('userId')
  })

  it('fetches daily meals and uses the meal add and delete endpoints', async () => {
    const dailyNutrition = {
      date: '2026-10-20',
      consumed: { calories: 190, protein: 7, carbohydrates: 33, fat: 3.5, fibre: 5 },
      goals: { calories: null, protein: null, carbohydrates: null, fat: null, fibre: null },
      meals: [],
    }
    const meal = {
      name: 'Breakfast',
      foods: [{
        name: 'Oats',
        servingSize: '50 g',
        calories: 190,
        protein: 7,
        carbohydrates: 33,
        fat: 3.5,
        fibre: 5,
      }],
    }
    apiMocks.get.mockResolvedValue({ data: dailyNutrition })

    await expect(getDailyNutrition('2026-10-20')).resolves.toEqual(dailyNutrition)
    await addNutritionMeal('2026-10-20', meal)
    await deleteNutritionMeal('meal/id')

    expect(apiMocks.get).toHaveBeenCalledWith('/nutrition/daily', { params: { date: '2026-10-20' } })
    expect(apiMocks.post).toHaveBeenCalledWith('/nutrition/daily/2026-10-20/meals', meal)
    expect(apiMocks.delete).toHaveBeenCalledWith('/nutrition/meals/meal%2Fid')
  })

  it('rejects invalid dates and meals without foods before making requests', async () => {
    await expect(getDailyNutrition('2026-02-30')).rejects.toThrow('A valid date in YYYY-MM-DD format is required.')
    await expect(getDailyNutrition('')).rejects.toThrow('A valid date in YYYY-MM-DD format is required.')
    await expect(addNutritionMeal('2026-10-20', { name: 'Breakfast', foods: [] })).rejects.toThrow('A meal must contain at least one food.')
    expect(apiMocks.get).not.toHaveBeenCalled()
    expect(apiMocks.post).not.toHaveBeenCalled()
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
