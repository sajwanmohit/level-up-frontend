import { apiClient, requireApiConfigured } from './client'
import type { FitnessProfile, ProfileRestriction } from '../types'

type ProfileUpdate = Omit<FitnessProfile, 'id' | 'userId' | 'restrictions'> & {
  restrictions: Pick<ProfileRestriction, 'exerciseId' | 'restrictionText'>[]
}

export async function getProfile(): Promise<FitnessProfile> {
  requireApiConfigured()
  const { data } = await apiClient.get<FitnessProfile>('/profile')
  return data
}

export async function updateProfile(profile: FitnessProfile): Promise<FitnessProfile> {
  requireApiConfigured()
  const request: ProfileUpdate = {
    primaryGoal: profile.primaryGoal,
    experienceLevel: profile.experienceLevel,
    ageYears: profile.ageYears,
    heightCm: profile.heightCm,
    yearsTraining: profile.yearsTraining,
    monthsTraining: profile.monthsTraining,
    trainingFrequency: profile.trainingFrequency,
    currentTrainingFrequency: profile.currentTrainingFrequency,
    workoutDurationMinutes: profile.workoutDurationMinutes,
    gymEnvironment: profile.gymEnvironment,
    timezone: profile.timezone,
    squatFamiliarity: profile.squatFamiliarity,
    benchPressFamiliarity: profile.benchPressFamiliarity,
    deadliftFamiliarity: profile.deadliftFamiliarity,
    overheadPressFamiliarity: profile.overheadPressFamiliarity,
    currentProgrammeStatus: profile.currentProgrammeStatus,
    injuryOrMovementNotes: profile.injuryOrMovementNotes,
    preferredTrainingDays: profile.preferredTrainingDays,
    equipment: profile.equipment,
    secondaryGoals: profile.secondaryGoals,
    musclePriorities: profile.musclePriorities,
    restrictions: profile.restrictions.map(({ exerciseId, restrictionText }) => ({
      exerciseId,
      restrictionText,
    })),
  }
  const { data } = await apiClient.put<FitnessProfile>('/profile', request)
  return data
}
