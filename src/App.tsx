import { lazy, Suspense } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { LoadingState } from './components/ui'

const AnalyticsPage = lazy(() => import('./features/analytics/AnalyticsPage').then((module) => ({ default: module.AnalyticsPage })))
const AuthPage = lazy(() => import('./features/auth/AuthPage').then((module) => ({ default: module.AuthPage })))
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const ExerciseDetailPage = lazy(() => import('./features/exercises/ExercisePages').then((module) => ({ default: module.ExerciseDetailPage })))
const ExercisesPage = lazy(() => import('./features/exercises/ExercisePages').then((module) => ({ default: module.ExercisesPage })))
const PRsPage = lazy(() => import('./features/prs/PRsPage').then((module) => ({ default: module.PRsPage })))
const NewWorkoutPage = lazy(() => import('./features/workouts/WorkoutPages').then((module) => ({ default: module.NewWorkoutPage })))
const WorkoutDetailPage = lazy(() => import('./features/workouts/WorkoutPages').then((module) => ({ default: module.WorkoutDetailPage })))
const WorkoutsPage = lazy(() => import('./features/workouts/WorkoutPages').then((module) => ({ default: module.WorkoutsPage })))
const SchedulePage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.SchedulePage })))
const ProfilePage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.ProfilePage })))
const NutritionPage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.NutritionPage })))
const BodyWeightPage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.BodyWeightPage })))
const ProgrammeHistoryPage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.ProgrammeHistoryPage })))
const ProgressPage = lazy(() => import('./features/product/ProductPages').then((module) => ({ default: module.ProgressPage })))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<LoadingState />}>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route element={<AppShell />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/training" element={<Navigate to="/workouts" replace />} />
              <Route path="/workouts" element={<WorkoutsPage />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/workouts/new" element={<NewWorkoutPage />} />
              <Route path="/workouts/:workoutId" element={<WorkoutDetailPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/exercises" element={<ExercisesPage />} />
              <Route path="/exercises/:exerciseId" element={<ExerciseDetailPage />} />
              <Route path="/prs" element={<PRsPage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/nutrition" element={<NutritionPage />} />
              <Route path="/body-weight" element={<BodyWeightPage />} />
              <Route path="/programmes" element={<ProgrammeHistoryPage />} />
              <Route path="/settings" element={<ProfilePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
