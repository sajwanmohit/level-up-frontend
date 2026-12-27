export type SetEntry = {
  id: string
  number: number
  weight: number
  reps: number
  rpe: number | null
  rir: number | null
  warmup: boolean
  failure: boolean
}

export type Exercise = {
  id: string
  name: string
  muscleGroup: string
  equipment: string
  category: 'Compound' | 'Isolation'
  latestPerformance: string
  bestE1rm: number
  description?: string | null
  movementType?: string | null
}

export type WorkoutExercise = {
  exercise: Exercise
  sets: SetEntry[]
  sessionId?: string
  order?: number
}

export type Workout = {
  id: string
  name: string
  date: string
  durationMinutes: number
  exercises: WorkoutExercise[]
  completed: boolean
  personalRecords?: PersonalRecord[]
  userId?: string
  startedAt?: string | null
  completedAt?: string | null
  notes?: string | null
}

export type PersonalRecord = {
  id: string
  exercise: string
  type: 'Weight PR' | 'Rep PR' | 'Estimated 1RM PR' | 'Volume PR'
  value: string
  date: string
}

export type ApiExercise = {
  id: string
  name: string
  description: string | null
  muscleGroup: string | null
  equipment: string | null
  movementType: string | null
  compound: boolean
}

export type ApiSet = {
  id: string
  exerciseSessionId: string
  setNumber: number
  weight: number
  reps: number
  rpe: number | null
  rir: number | null
  warmup: boolean
  failure: boolean
  prs: ApiPersonalRecord[]
}

export type ApiWorkout = {
  id: string
  userId: string
  workoutDate: string
  startedAt: string | null
  completedAt: string | null
  name: string | null
  notes: string | null
}

export type CreateWorkoutRequest = {
  userId: string
  workoutDate: string
  startedAt?: string | null
  completedAt?: string | null
  name?: string | null
  notes?: string | null
}

export type CreateExerciseRequest = {
  name: string
  description?: string
  muscleGroup?: string
  equipment?: string
  movementType?: string
  compound: boolean
}

export type CreateExerciseSessionRequest = {
  exerciseId: string
  exerciseOrder: number
  notes?: string
}

export type SetRequest = {
  setNumber: number
  weight: number
  reps: number
  rpe?: number
  rir?: number
  warmup?: boolean
  failure?: boolean
}

export type ApiWorkoutDetail = {
  workout: ApiWorkout
  exercises: {
    id: string
    exerciseId: string
    exerciseName: string
    exerciseOrder: number
    notes: string | null
    sets: ApiSet[]
  }[]
}

export type ApiPersonalRecord = {
  id: string
  userId: string
  exerciseId: string
  exerciseName: string
  workoutSetId: string
  type: 'MAX_WEIGHT' | 'MAX_REPS' | 'ESTIMATED_ONE_REP_MAX' | 'VOLUME'
  value: number
  achievedAt: string
}

export type ApiNutritionEntry = {
  id: string
  date: string
  calories: number
  protein: number
  carbohydrates: number
  fats: number
  fibre: number
}

export type ApiDashboardAnalytics = {
  totalWorkouts: number
  totalPrs: number
  totalVolume: number
  exerciseCount: number
  asOf: string
  completedWorkouts: number
  weeklyWorkoutFrequency: number
  latestBodyWeight: ApiBodyWeight | null
  currentNutrition: ApiNutritionEntry | null
  recentPersonalRecords: ApiPersonalRecord[]
  recentVolumeTrend: ApiWorkoutPoint[]
}

export type ApiWorkoutPoint = {
  periodStart: string
  workoutCount: number
  totalSets: number
  totalRepetitions: number
  totalVolume: number
}

export type ApiWorkoutRangeAnalytics = {
  from: string
  to: string
  interval: 'DAILY' | 'WEEKLY' | 'MONTHLY'
  totalWorkouts: number
  totalSets: number
  totalRepetitions: number
  totalVolume: number
  history: ApiWorkoutPoint[]
}

export type NutritionTotals = {
  calories: number | null
  protein: number | null
  carbohydrates: number | null
  fat: number | null
  fibre: number | null
}

export type FoodEntry = {
  id: string
  name: string
  servingSize: string | null
  calories: number
  protein: number
  carbohydrates: number
  fat: number
  fibre: number
}

export type Meal = {
  id: string
  name: string
  foods: FoodEntry[]
}

export type DailyNutrition = {
  date: string
  consumed: NutritionTotals
  goals: NutritionTotals
  meals: Meal[]
}

export type FoodInput = Omit<FoodEntry, 'id'>

export type AddMealInput = {
  name: string
  foods: FoodInput[]
}

export type ApiNutritionPoint = {
  date: string
  calories: number | null
  protein: number | null
  carbohydrates: number | null
  fats: number | null
  fibre: number | null
}

export type ApiNutritionAnalytics = {
  from: string
  to: string
  daysLogged: number
  averageCalories: number
  averageProtein: number
  averageCarbohydrates: number
  averageFats: number
  averageFibre: number
  history: ApiNutritionPoint[]
}

export type ApiBodyWeight = {
  id: string
  date: string
  weight: number
  unit: 'KG' | 'LB'
}

export type ProfileRestriction = {
  id?: string
  exerciseId: string | null
  exerciseName?: string | null
  restrictionText: string | null
}

export type FitnessProfile = {
  id: string
  userId: string
  primaryGoal: string
  experienceLevel: string
  ageYears: number | null
  heightCm: number | null
  yearsTraining: number | null
  monthsTraining: number
  trainingFrequency: number
  currentTrainingFrequency: number | null
  workoutDurationMinutes: number
  gymEnvironment: string
  timezone: string
  squatFamiliarity: string | null
  benchPressFamiliarity: string | null
  deadliftFamiliarity: string | null
  overheadPressFamiliarity: string | null
  currentProgrammeStatus: string | null
  injuryOrMovementNotes: string | null
  preferredTrainingDays: string[]
  equipment: string[]
  secondaryGoals: { goal: string; priority: number; primary: boolean }[]
  musclePriorities: { muscleGroup: string; priority: number }[]
  restrictions: ProfileRestriction[]
}

export type ApiSchedule = {
  id: string
  programmeDayId: string
  performedWorkoutId: string | null
  originalDate: string
  rescheduledDate: string | null
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'RESCHEDULED' | 'MISSED'
  timezone: string
  weekStart: string
  name: string
  notes: string | null
}

export type ApiScheduleAdherence = {
  weekStart: string
  scheduled: number
  completed: number
  missed: number
  rescheduled: number
  adherencePercentage: number
}

export type ApiProgramme = {
  id: string
  name: string
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'REPLACED'
  version: number
  startDate: string
  endDate: string
  durationWeeks: number
  generationInputs: string | null
  changeRationale: string | null
  weeks: {
    id: string
    weekNumber: number
    phase: string | null
    days: {
      id: string
      dayOfWeek: string
      name: string
      notes: string | null
      exercises: {
        id: string
        exerciseId: string
        exerciseName: string
        exerciseOrder: number
        targetSets: number
        targetRepsMin: number
        targetRepsMax: number
        restSeconds: number
        targetRpe: number | null
        targetRir: number | null
        progressionTarget: string | null
      }[]
    }[]
  }[]
}

export type ApiDailyAnalytics = {
  workoutId: string
  date: string
  totalExercises: number
  totalWorkingSets: number
  totalReps: number
  totalVolume: number
  totalWarmupSets: number
  averageRpe: number | null
  averageRir: number | null
  exercises: {
    exerciseId: string
    exerciseName: string
    sets: number
    workingSets: number
    reps: number
    volume: number
    averageRpe: number | null
  }[]
  prs: ApiPersonalRecord[]
  estimatedOneRepMaxChanges: {
    exerciseId: string
    exerciseName: string
    estimatedOneRepMax: number
  }[]
}

export type ApiExerciseAnalytics = {
  exercise: ApiExercise
  summary: {
    sessions: number
    totalSets: number
    totalVolume: number
    bestWeight: number
    bestReps: number | null
    bestEstimatedOneRepMax: number
    latestEstimatedOneRepMax: number
    prCount: number
  }
  history: {
    date: string
    estimatedOneRepMax: number
    volume: number
  }[]
}

export type StrengthPoint = { date: string; e1rm: number }

export type ExerciseAnalytics = {
  sessions: number
  totalSets: number
  totalVolume: number
  bestWeight: number
  bestReps: number | null
  bestE1rm: number
  latestE1rm?: number
  prCount: number
  strengthProgression: StrengthPoint[]
  volumeOverTime: { label: string; volume: number }[]
}
