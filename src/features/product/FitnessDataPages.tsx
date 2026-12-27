import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Activity, Apple, Plus, Save, Scale, Trash2 } from 'lucide-react'
import { apiErrorMessage } from '../../api/client'
import { getNutritionAnalytics } from '../../api/analytics'
import { getBodyWeight, saveBodyWeight } from '../../api/bodyWeight'
import { addNutritionMeal, deleteNutritionMeal, getDailyNutrition, isValidNutritionDate } from '../../api/nutrition'
import { getProfile, updateProfile } from '../../api/profile'
import { BodyWeightChart, NutritionCaloriesChart, NutritionMacrosChart } from '../../components/Charts'
import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, LoadingState, PageHeading, Select, StatCard, TextInput } from '../../components/ui'
import type { FitnessProfile, FoodInput } from '../../types'

const weekdays = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']

function isValidIanaTimezone(timezone: string): boolean {
  if (!timezone) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone })
    return true
  } catch (error) {
    if (error instanceof RangeError) return false
    throw error
  }
}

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
  const validTrainingFrequency = Number.isInteger(draft.trainingFrequency)
    && draft.trainingFrequency >= 2
    && draft.trainingFrequency <= 6
  const trainingDaysMatchFrequency = validTrainingFrequency
    && draft.preferredTrainingDays.length === draft.trainingFrequency
  const validTimezone = isValidIanaTimezone(draft.timezone.trim())
  const canSave = trainingDaysMatchFrequency && validTimezone && !saveMutation.isPending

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
        if (!canSave) return
        saveMutation.mutate({
          ...draft,
          timezone: draft.timezone.trim(),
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
          {!validTrainingFrequency && <p className="inline-error" role="alert">Training days per week must be a whole number from 2 to 6.</p>}
          {validTrainingFrequency && !trainingDaysMatchFrequency && <p className="inline-error" role="alert">Choose exactly {draft.trainingFrequency} preferred training days.</p>}
          {!validTimezone && <p className="inline-error" role="alert">Enter a valid IANA timezone, such as Asia/Kolkata.</p>}
          {draft.restrictions.length > 0 && <div className="profile-restrictions"><h2>Saved exercise restrictions</h2>
            {draft.restrictions.map((restriction) => <p key={restriction.id}>
              <Badge>{restriction.exerciseName ?? 'Movement'}</Badge> {restriction.restrictionText}
            </p>)}
          </div>}
          <div className="settings-footer"><p>Other existing profile fields are preserved when you save.</p>
            <Button type="submit" disabled={!canSave}><Save size={16} />{saveMutation.isPending ? 'Saving…' : 'Save profile'}</Button>
          </div>
        </Card>
      </form>
    </div>
  )
}

type FoodDraft = Record<keyof FoodInput, string>

function emptyFood(): FoodDraft {
  return { name: '', servingSize: '', calories: '', protein: '', carbohydrates: '', fat: '', fibre: '' }
}

function dateInTimezone(timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find((value) => value.type === type)?.value
  const year = part('year')
  const month = part('month')
  const day = part('day')
  if (!year || !month || !day) throw new Error('Could not determine today in your profile timezone.')
  return `${year}-${month}-${day}`
}

function validFoodAmount(value: string): boolean {
  if (value === '') return false
  const amount = Number(value)
  return Number.isFinite(amount) && amount >= 0 && amount <= 9_999_999 && Number(amount.toFixed(2)) === amount
}

const nutritionMeasures = [
  { key: 'calories', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fibre', label: 'Fibre', unit: 'g' },
] as const

export function NutritionPage() {
  const queryClient = useQueryClient()
  const profileQuery = useQuery({ queryKey: ['profile'], queryFn: getProfile })
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [mealName, setMealName] = useState('')
  const [foods, setFoods] = useState<FoodDraft[]>([emptyFood()])
  let today = ''
  let invalidTimezone = false
  if (profileQuery.data) {
    try {
      today = dateInTimezone(profileQuery.data.timezone)
    } catch (error) {
      if (!(error instanceof RangeError)) throw error
      invalidTimezone = true
    }
  }
  const date = selectedDate ?? today
  const validDate = isValidNutritionDate(date)
  const dailyQuery = useQuery({
    queryKey: ['dailyNutrition', date],
    queryFn: () => getDailyNutrition(date),
    enabled: Boolean(profileQuery.data && validDate && !invalidTimezone),
  })
  const from = dateBefore(date, 29)
  const analyticsQuery = useQuery({
    queryKey: ['nutritionAnalytics', from, date],
    queryFn: () => getNutritionAnalytics({ from, to: date }),
    enabled: Boolean(profileQuery.data && validDate && !invalidTimezone),
  })
  const refreshNutrition = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['dailyNutrition', date] }),
    queryClient.invalidateQueries({ queryKey: ['nutritionAnalytics'] }),
  ])
  const addMealMutation = useMutation({
    mutationFn: () => addNutritionMeal(date, {
      name: mealName.trim(),
      foods: foods.map((food) => ({
        name: food.name.trim(),
        servingSize: food.servingSize.trim() || null,
        calories: Number(food.calories),
        protein: Number(food.protein),
        carbohydrates: Number(food.carbohydrates),
        fat: Number(food.fat),
        fibre: Number(food.fibre),
      })),
    }),
    onSuccess: async () => {
      setMealName('')
      setFoods([emptyFood()])
      await refreshNutrition()
    },
  })
  const deleteMealMutation = useMutation({
    mutationFn: deleteNutritionMeal,
    onSuccess: refreshNutrition,
  })
  const validMeal = mealName.trim() !== '' && foods.length > 0 && foods.every((food) => (
    food.name.trim() !== ''
    && nutritionMeasures.every(({ key }) => validFoodAmount(food[key]))
  ))

  if (profileQuery.isLoading) return <LoadingState label="Loading your fitness profile…" />
  if (profileQuery.error) return <ErrorState message={apiErrorMessage(profileQuery.error)} retry={() => { void profileQuery.refetch() }} />
  if (invalidTimezone) return <ErrorState message="Your profile timezone is invalid. Update it in your profile settings." />
  if (dailyQuery.error) return <ErrorState message={apiErrorMessage(dailyQuery.error)} retry={() => { void dailyQuery.refetch() }} />
  return (
    <div className="page-stack">
      <PageHeading eyebrow="NUTRITION" title="Daily nutrition" description="Track meals, foods, and daily nutrition totals." action={<Apple size={23} />} />
      <Card className="nutrition-entry">
        <div className="nutrition-entry-heading"><div><h2>Daily totals</h2><p className="muted">Consumed nutrition and goals for this date.</p></div></div>
        <label className="form-field nutrition-date"><span className="field-label">Date</span><DatePicker aria-label="Nutrition date" required value={date} max={today} onChange={(event) => setSelectedDate(event.target.value)} /></label>
        {!validDate && <ErrorState message="Choose a valid date in YYYY-MM-DD format." />}
        {dailyQuery.isLoading && <LoadingState label="Loading this day’s nutrition…" />}
        {validDate && dailyQuery.data && <>
          <div className="stats-grid nutrition-totals">
            {nutritionMeasures.map(({ key, label, unit }) => {
              const consumed = dailyQuery.data.consumed[key]
              const goal = dailyQuery.data.goals[key]
              return <StatCard
                key={key}
                label={label}
                value={consumed === null ? 'Unavailable' : `${consumed.toLocaleString()} ${unit}`}
                detail={goal === null ? 'Goal unavailable' : `Goal: ${goal.toLocaleString()} ${unit}`}
                icon={<Activity size={17} />}
              />
            })}
          </div>
          {!dailyQuery.data.meals.length && <EmptyState title="No meals logged" description="Add a meal and its foods to see nutrition for this day." />}
          {dailyQuery.data.meals.length > 0 && <div className="meal-list">
            {dailyQuery.data.meals.map((meal) => <Card className="meal-card" key={meal.id}>
              <div className="nutrition-entry-heading">
                <h2>{meal.name}</h2>
                <Button type="button" variant="ghost" size="sm" disabled={deleteMealMutation.isPending} onClick={() => deleteMealMutation.mutate(meal.id)}>
                  <Trash2 size={14} /> Remove meal
                </Button>
              </div>
              <ul className="food-list">{meal.foods.map((food) => <li key={food.id}>
                <div className="food-heading"><strong>{food.name}</strong>{food.servingSize && <span className="muted">{food.servingSize}</span>}</div>
                <p className="food-nutrition">
                  {food.calories} kcal · Protein {food.protein} g · Carbs {food.carbohydrates} g · Fat {food.fat} g · Fibre {food.fibre} g
                </p>
              </li>)}</ul>
            </Card>)}
          </div>}
        </>}
        {(addMealMutation.error || deleteMealMutation.error) && <ErrorState message={apiErrorMessage(addMealMutation.error ?? deleteMealMutation.error)} />}
        {validDate && <>
          <form className="add-meal-form" onSubmit={(event) => { event.preventDefault(); addMealMutation.mutate() }}>
            <h2>Add a meal</h2>
            <label className="form-field"><span className="field-label">Meal name</span><TextInput required maxLength={120} value={mealName} onChange={(event) => setMealName(event.target.value)} placeholder="e.g. Breakfast" /></label>
            {foods.map((food, index) => <div className="food-draft" key={index}>
              <div className="food-draft-heading"><h3>Food {index + 1}</h3>
                {foods.length > 1 && <Button type="button" variant="ghost" size="sm" onClick={() => setFoods((current) => current.filter((_, foodIndex) => foodIndex !== index))}>Remove food</Button>}
              </div>
              <div className="nutrition-fields">
                <label className="form-field"><span className="field-label">Food name</span><TextInput required maxLength={160} value={food.name} onChange={(event) => setFoods((current) => current.map((item, foodIndex) => foodIndex === index ? { ...item, name: event.target.value } : item))} /></label>
                <label className="form-field"><span className="field-label">Serving size (optional)</span><TextInput maxLength={120} value={food.servingSize} onChange={(event) => setFoods((current) => current.map((item, foodIndex) => foodIndex === index ? { ...item, servingSize: event.target.value } : item))} /></label>
                {nutritionMeasures.map(({ key, label, unit }) => <label className="form-field" key={key}>
                  <span className="field-label">{label} ({unit})</span>
                  <TextInput aria-label={`${label} for food ${index + 1}`} type="number" min="0" max="9999999" step="0.01" required value={food[key]} onChange={(event) => setFoods((current) => current.map((item, foodIndex) => foodIndex === index ? { ...item, [key]: event.target.value } : item))} />
                </label>)}
              </div>
            </div>)}
            <div className="nutrition-actions">
              <Button type="button" variant="secondary" onClick={() => setFoods((current) => [...current, emptyFood()])}><Plus size={15} /> Add food</Button>
              <Button type="submit" disabled={!validMeal || addMealMutation.isPending || dailyQuery.isLoading}>
                {addMealMutation.isPending ? 'Adding meal…' : 'Add meal'}
              </Button>
            </div>
            {!validMeal && <p className="inline-error" role="alert">Enter a meal name, at least one food name, and valid non-negative nutrition values (up to two decimal places).</p>}
          </form>
        </>}
        {analyticsQuery.isError && <ErrorState message="Nutrition trends couldn't be loaded." retry={() => { void analyticsQuery.refetch() }} />}
        {analyticsQuery.isLoading && <LoadingState label="Loading nutrition trends…" />}
        {analyticsQuery.data && <>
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
          </div> : <EmptyState title="No nutrition history yet" description="Add a meal to start your trend." />}
        </>}
      </Card>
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
