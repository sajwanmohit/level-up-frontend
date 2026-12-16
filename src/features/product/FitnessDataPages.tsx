import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { Activity, Apple, Copy, Save, Scale } from 'lucide-react'
import { apiErrorMessage, isApiNotFound } from '../../api/client'
import { getNutritionAnalytics } from '../../api/analytics'
import { getBodyWeight, saveBodyWeight } from '../../api/bodyWeight'
import { copyPreviousNutrition, getDailyNutrition, saveDailyNutrition } from '../../api/nutrition'
import { getProfile, updateProfile } from '../../api/profile'
import { BodyWeightChart, NutritionCaloriesChart, NutritionMacrosChart } from '../../components/Charts'
import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, LoadingState, PageHeading, Select, StatCard, TextInput } from '../../components/ui'
import type { FitnessProfile } from '../../types'

const weekdays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

function dateOffset(daysAgo: number) {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return localDate(date)
}

function dateBefore(dateValue: string, days: number) {
  const date = new Date(`${dateValue}T00:00:00`)
  date.setDate(date.getDate() - days)
  return localDate(date)
}

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function ProfilePage() {
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: ['profile'], queryFn: getProfile })
  const [editedProfile, setEditedProfile] = useState<FitnessProfile | null>(null)
  const [equipmentDraft, setEquipmentDraft] = useState<string | null>(null)
  const draft = editedProfile ?? profileQuery.data
  const equipmentText = equipmentDraft ?? draft?.equipment.join(', ') ?? ''

  const saveMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: async (profile) => {
      queryClient.setQueryData(['profile'], profile)
      setEditedProfile(profile)
      setEquipmentDraft(profile.equipment.join(', '))
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  if (profileQuery.isLoading) return <LoadingState label="Loading your fitness profile…" />
  if (profileQuery.error) return <ErrorState message={apiErrorMessage(profileQuery.error)} retry={() => { void profileQuery.refetch() }} />
  if (!draft) return <ErrorState message="The fitness profile response was empty." />

  function update<K extends keyof FitnessProfile>(key: K, value: FitnessProfile[K]) {
    if (!draft) return
    setEditedProfile((current) => ({ ...(current ?? draft), [key]: value }))
  }

  function toggleTrainingDay(day: string) {
    const selected = draft?.preferredTrainingDays ?? []
    update('preferredTrainingDays', selected.includes(day) ? selected.filter((item) => item !== day) : [...selected, day])
  }

  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROFILE AND SETTINGS" title="Fitness profile" description="Your training preferences shape programme recommendations." />
      {saveMutation.error && <ErrorState message={apiErrorMessage(saveMutation.error)} />}
      {saveMutation.isSuccess && <p className="success-message" role="status">Profile saved.</p>}
      <form className="page-stack profile-form" onSubmit={(event) => {
        event.preventDefault()
        saveMutation.mutate({
          ...draft,
          equipment: equipmentText.split(',').map((item) => item.trim()).filter(Boolean),
        })
      }}>
        <Card className="settings-card">
          <div className="form-grid">
            <label className="form-field"><span className="field-label">Primary goal</span><Select value={draft.primaryGoal} onChange={(event) => update('primaryGoal', event.target.value)}>
              {['MUSCLE_BUILDING', 'FAT_LOSS', 'STRENGTH', 'BODY_RECOMPOSITION', 'ENDURANCE', 'GENERAL_FITNESS', 'MUSCLE_MAINTENANCE', 'ATHLETIC_PERFORMANCE'].map((goal) => <option key={goal} value={goal}>{goal.replaceAll('_', ' ')}</option>)}
            </Select></label>
            <label className="form-field"><span className="field-label">Experience level</span><Select value={draft.experienceLevel} onChange={(event) => update('experienceLevel', event.target.value)}>
              {['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map((level) => <option key={level} value={level}>{level.toLowerCase()}</option>)}
            </Select></label>
            <label className="form-field"><span className="field-label">Age</span><TextInput type="number" min="13" max="120" value={draft.ageYears ?? ''} onChange={(event) => update('ageYears', event.target.value ? Number(event.target.value) : null)} /></label>
            <label className="form-field"><span className="field-label">Height (cm)</span><TextInput type="number" min="50" max="300" step="0.01" value={draft.heightCm ?? ''} onChange={(event) => update('heightCm', event.target.value ? Number(event.target.value) : null)} /></label>
            <label className="form-field"><span className="field-label">Training days per week</span><TextInput type="number" min="2" max="6" value={draft.trainingFrequency} onChange={(event) => update('trainingFrequency', Number(event.target.value))} /></label>
            <label className="form-field"><span className="field-label">Workout duration (minutes)</span><TextInput type="number" min="15" max="300" value={draft.workoutDurationMinutes} onChange={(event) => update('workoutDurationMinutes', Number(event.target.value))} /></label>
            <label className="form-field"><span className="field-label">Training environment</span><Select value={draft.gymEnvironment} onChange={(event) => update('gymEnvironment', event.target.value)}>
              <option value="COMMERCIAL_GYM">Commercial gym</option><option value="HOME_GYM">Home gym</option><option value="BODYWEIGHT_ONLY">Bodyweight only</option>
            </Select></label>
            <label className="form-field"><span className="field-label">Timezone</span><TextInput required maxLength={64} value={draft.timezone} onChange={(event) => update('timezone', event.target.value)} /></label>
            <label className="form-field form-field-wide"><span className="field-label">Available equipment (comma separated)</span><TextInput maxLength={2000} value={equipmentText} onChange={(event) => setEquipmentDraft(event.target.value)} /></label>
            <label className="form-field form-field-wide"><span className="field-label">Movement restrictions or injury notes</span><textarea className="field field-textarea" maxLength={2000} value={draft.injuryOrMovementNotes ?? ''} onChange={(event) => update('injuryOrMovementNotes', event.target.value)} /></label>
          </div>
          <div className="profile-days">
            <h2>Preferred training days</h2>
            <div className="weekday-picker">{weekdays.map((day) => <label key={day}>
              <input type="checkbox" checked={draft.preferredTrainingDays.includes(day)} onChange={() => toggleTrainingDay(day)} />
              <span>{day.slice(0, 3)}</span>
            </label>)}</div>
          </div>
          {draft.restrictions.length > 0 && <div className="profile-restrictions"><h2>Saved exercise restrictions</h2>
            {draft.restrictions.map((restriction) => <p key={restriction.id ?? `${restriction.exerciseId}-${restriction.restrictionText}`}>
              <Badge>{restriction.exerciseName ?? 'Movement'}</Badge> {restriction.restrictionText}
            </p>)}
          </div>}
          <div className="settings-footer"><p>Other existing profile fields are preserved when you save.</p>
            <Button type="submit" disabled={saveMutation.isPending || draft.preferredTrainingDays.length === 0}><Save size={16} />{saveMutation.isPending ? 'Saving…' : 'Save profile'}</Button>
          </div>
          {draft.preferredTrainingDays.length === 0 && <p className="inline-error" role="alert">Choose at least one preferred training day.</p>}
        </Card>
      </form>
    </div>
  )
}

const nutritionFields = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
  { key: 'fats', label: 'Fats', unit: 'g' },
  { key: 'fibre', label: 'Fibre', unit: 'g' },
] as const
type NutritionValues = Record<(typeof nutritionFields)[number]['key'], string>
const emptyNutrition: NutritionValues = { calories: '', protein: '', carbohydrates: '', fats: '', fibre: '' }

function nutritionError(error: unknown) {
  if (axios.isAxiosError(error) && error.response?.status === 409) {
    return 'A nutrition record already exists for this date. Reload the day and update the existing record.'
  }
  return apiErrorMessage(error)
}

export function NutritionPage() {
  const queryClient = useQueryClient()
  const [date, setDate] = useState(() => localDate(new Date()))
  const [values, setValues] = useState<{ date: string; data: NutritionValues }>({ date: '', data: emptyNutrition })
  const dailyQuery = useQuery({
    queryKey: ['dailyNutrition', date],
    queryFn: () => getDailyNutrition(date),
    retry: (count, error) => !isApiNotFound(error) && count < 1,
  })
  const from = dateBefore(date, 29)
  const analyticsQuery = useQuery({
    queryKey: ['nutritionAnalytics', from, date],
    queryFn: () => getNutritionAnalytics({ from, to: date }),
  })
  const existing = dailyQuery.data
  const currentValues = values.date === date
    ? values.data
    : existing
      ? {
          calories: String(existing.calories),
          protein: String(existing.protein),
          carbohydrates: String(existing.carbohydrates),
          fats: String(existing.fats),
          fibre: String(existing.fibre),
        }
      : emptyNutrition
  const saveMutation = useMutation({
    mutationFn: () => saveDailyNutrition({
      date,
      calories: Number(currentValues.calories),
      protein: Number(currentValues.protein),
      carbohydrates: Number(currentValues.carbohydrates),
      fats: Number(currentValues.fats),
      fibre: Number(currentValues.fibre),
    }, Boolean(existing)),
    onSuccess: async (entry) => {
      queryClient.setQueryData(['dailyNutrition', date], entry)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['dailyNutrition', date] }),
        queryClient.invalidateQueries({ queryKey: ['nutritionAnalytics'] }),
      ])
    },
  })
  const copyMutation = useMutation({
    mutationFn: () => copyPreviousNutrition(date),
    onSuccess: async (entry) => {
      queryClient.setQueryData(['dailyNutrition', date], entry)
      setValues({ date, data: {
        calories: String(entry.calories),
        protein: String(entry.protein),
        carbohydrates: String(entry.carbohydrates),
        fats: String(entry.fats),
        fibre: String(entry.fibre),
      } })
      await queryClient.invalidateQueries({ queryKey: ['nutritionAnalytics'] })
    },
  })
  const valid = nutritionFields.every(({ key }) => {
    const value = currentValues[key]
    const number = Number(value)
    return value !== '' && Number.isFinite(number) && number >= 0 && number <= 9_999_999 && Number(number.toFixed(2)) === number
  })

  if (dailyQuery.isLoading) return <LoadingState label="Loading this day’s nutrition…" />
  if (dailyQuery.error && !isApiNotFound(dailyQuery.error)) {
    return <ErrorState message={apiErrorMessage(dailyQuery.error)} retry={() => { void dailyQuery.refetch() }} />
  }
  if (analyticsQuery.error) return <ErrorState message="Nutrition trends couldn't be loaded." retry={() => { void analyticsQuery.refetch() }} />

  return (
    <div className="page-stack">
      <PageHeading eyebrow="NUTRITION" title="Daily nutrition" description="Log one daily total. No meal-level tracking." action={<Apple size={23} />} />
      <Card className="nutrition-entry">
        <div className="nutrition-entry-heading"><div><h2>Daily total</h2><p className="muted">Calories, macros, and fibre for one date.</p></div><Badge tone={existing ? 'green' : 'default'}>{existing ? 'Saved' : 'Not logged'}</Badge></div>
        <label className="form-field nutrition-date"><span className="field-label">Date</span><DatePicker aria-label="Nutrition date" value={date} max={localDate(new Date())} onChange={(event) => setDate(event.target.value)} /></label>
        {dailyQuery.error && isApiNotFound(dailyQuery.error) && <p className="muted" role="status">No entry for this date yet. Save to create one.</p>}
        <form onSubmit={(event) => { event.preventDefault(); saveMutation.mutate() }}>
          <div className="nutrition-fields">{nutritionFields.map(({ key, label, unit }) => <label className="form-field" key={key}>
            <span className="field-label">{label} ({unit})</span><TextInput aria-label={label} type="number" min="0" max="9999999" step="0.01" required value={currentValues[key]} onChange={(event) => setValues({ date, data: { ...currentValues, [key]: event.target.value } })} />
          </label>)}</div>
          {(saveMutation.error || copyMutation.error) && <ErrorState message={saveMutation.error ? nutritionError(saveMutation.error) : copyMutation.error && isApiNotFound(copyMutation.error) ? 'No nutrition data exists for the previous day.' : nutritionError(copyMutation.error)} />}
          {saveMutation.isSuccess && <p role="status" className="success-message">Daily nutrition saved.</p>}
          {copyMutation.isSuccess && <p role="status" className="success-message">Previous day copied into {date}.</p>}
          <div className="nutrition-actions">
            <Button type="button" variant="secondary" disabled={copyMutation.isPending || !date} onClick={() => copyMutation.mutate()}><Copy size={15} />{copyMutation.isPending ? 'Copying…' : 'Copy previous day'}</Button>
            <Button type="submit" disabled={!valid || saveMutation.isPending}>{saveMutation.isPending ? 'Saving…' : existing ? 'Update daily total' : 'Save daily total'}</Button>
          </div>
          {!valid && <p className="inline-error" role="alert">Enter non-negative values with up to two decimal places for all fields.</p>}
        </form>
      </Card>
      {analyticsQuery.isLoading ? <LoadingState label="Loading nutrition trends…" /> : analyticsQuery.data && <>
        <div className="section-title-row section-title-spaced"><div><p className="eyebrow">LAST 30 DAYS</p><h2>Nutrition trends</h2></div><span className="date-chip">{analyticsQuery.data.daysLogged} days recorded</span></div>
        <div className="stats-grid nutrition-averages">
          <StatCard label="Avg. calories" value={`${analyticsQuery.data.averageCalories.toLocaleString()} kcal`} detail="Recorded days only" icon={<Apple size={17} />} />
          <StatCard label="Avg. protein" value={`${analyticsQuery.data.averageProtein} g`} detail="Recorded days only" icon={<Activity size={17} />} />
          <StatCard label="Avg. carbohydrates" value={`${analyticsQuery.data.averageCarbohydrates} g`} detail="Recorded days only" icon={<Activity size={17} />} />
          <StatCard label="Avg. fats / fibre" value={`${analyticsQuery.data.averageFats} / ${analyticsQuery.data.averageFibre} g`} detail="Recorded days only" icon={<Activity size={17} />} />
        </div>
        {analyticsQuery.data.history.length ? <div className="chart-grid nutrition-charts">
          <NutritionCaloriesChart data={analyticsQuery.data.history} />
          <NutritionMacrosChart data={analyticsQuery.data.history} />
        </div> : <Card><EmptyState title="No nutrition history yet" description="Save a daily total to start your trend." /></Card>}
      </>}
    </div>
  )
}

export function BodyWeightPage() {
  const queryClient = useQueryClient()
  const [date, setDate] = useState(() => localDate(new Date()))
  const [weight, setWeight] = useState('')
  const [unit, setUnit] = useState<'KG' | 'LB'>('KG')
  const range = { from: dateOffset(89), to: localDate(new Date()) }
  const query = useQuery({ queryKey: ['bodyWeight', range.from, range.to], queryFn: () => getBodyWeight(range) })
  const mutation = useMutation({
    mutationFn: () => saveBodyWeight({ date, weight: Number(weight), unit }),
    onSuccess: async () => {
      setWeight('')
      await queryClient.invalidateQueries({ queryKey: ['bodyWeight'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] })
    },
  })
  const validWeight = weight !== '' && Number.isFinite(Number(weight)) && Number(weight) >= 0.01 && Number(weight) <= 99999 && Number(Number(weight).toFixed(2)) === Number(weight)

  if (query.isLoading) return <LoadingState label="Loading body-weight history…" />
  if (query.error) return <ErrorState message={apiErrorMessage(query.error)} retry={() => { void query.refetch() }} />
  const entries = (query.data ?? []).slice().sort((left, right) => left.date.localeCompare(right.date))

  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROGRESS CHECK-IN" title="Body weight" description="Record check-ins and review your history." action={<Scale size={23} />} />
      <Card className="body-weight-form">
        <form onSubmit={(event) => { event.preventDefault(); mutation.mutate() }}>
          <label className="form-field"><span className="field-label">Date</span><DatePicker aria-label="Body weight date" max={localDate(new Date())} value={date} onChange={(event) => setDate(event.target.value)} /></label>
          <label className="form-field"><span className="field-label">Weight</span><TextInput aria-label="Weight value" type="number" min="0.01" max="99999" step="0.01" required value={weight} onChange={(event) => setWeight(event.target.value)} /></label>
          <label className="form-field"><span className="field-label">Unit</span><Select aria-label="Weight unit" value={unit} onChange={(event) => setUnit(event.target.value as 'KG' | 'LB')}><option value="KG">kg</option><option value="LB">lb</option></Select></label>
          <Button type="submit" disabled={!validWeight || mutation.isPending}>{mutation.isPending ? 'Saving…' : 'Save check-in'}</Button>
        </form>
        {mutation.error && <ErrorState message={apiErrorMessage(mutation.error)} />}
        {mutation.isSuccess && <p role="status" className="success-message">Body weight saved.</p>}
      </Card>
      {entries.length ? <BodyWeightChart data={entries} /> : <Card><EmptyState title="No check-ins in this range" description="Save a body-weight entry to see your progress over time." /></Card>}
      {entries.length > 0 && <Card className="table-card"><div className="table-scroll"><table className="data-table">
        <thead><tr><th>DATE</th><th>WEIGHT</th></tr></thead><tbody>
          {entries.slice().reverse().map((entry) => <tr key={entry.id}><td>{entry.date}</td><td>{entry.weight} {entry.unit.toLowerCase()}</td></tr>)}
        </tbody>
      </table></div></Card>}
    </div>
  )
}
