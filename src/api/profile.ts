import { apiClient, requireApiConfigured } from './client'
import type { FitnessProfile, ProfileRestriction } from '../types'

export async function getProfile(): Promise<FitnessProfile> {
  requireApiConfigured()
  const { data } = await apiClient.get<FitnessProfile>('/profile')
  return data
}

export async function updateProfile(profile: FitnessProfile): Promise<FitnessProfile> {
  requireApiConfigured()
  const restrictions: ProfileRestriction[] = profile.restrictions.map(({ exerciseId, restrictionText }) => ({
    exerciseId,
    restrictionText,
  }))
  const request: Partial<FitnessProfile> = { ...profile }
  delete request.id
  delete request.userId
  const { data } = await apiClient.put<FitnessProfile>('/profile', { ...request, restrictions })
  return data
}
