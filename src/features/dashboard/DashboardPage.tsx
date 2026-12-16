import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock3, Dumbbell, Flame, Plus, Trophy, Weight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getDashboardAnalytics, getDailyAnalytics } from '../../api/analytics'
import { getPRs } from '../../api/prs'
import { getWorkout, getWorkouts } from '../../api/workouts'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, PageHeading, StatCard } from '../../components/ui'
import { WorkoutVolumeChart } from '../../components/Charts'

export function DashboardPage() {
  const workoutQuery = useQuery({ queryKey: ['workouts'], queryFn: () => getWorkouts() })
  const analyticsQuery = useQuery({ queryKey: ['dashboardAnalytics'], queryFn: getDashboardAnalytics })
  const prsQuery = useQuery({ queryKey: ['prs'], queryFn: getPRs })

  const workouts = workoutQuery.data ?? []
  const today = workouts.find((workout) => {
    const date = workout.date.length === 10 ? new Date(`${workout.date}T00:00:00`) : new Date(workout.date)
    return date.toDateString() === new Date().toDateString()
  })
  const upcoming = workouts
    .filter((workout) => !workout.completed)
    .map((workout) => ({
      workout,
      date: workout.date.length === 10 ? new Date(`${workout.date}T00:00:00`) : new Date(workout.date),
    }))
    .filter(({ date }) => Number.isFinite(date.getTime()) && date >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((left, right) => left.date.getTime() - right.date.getTime())[0]
  const todayDetailQuery = useQuery({
    queryKey: ['workout', today?.id],
    queryFn: () => today ? getWorkout(today.id) : Promise.resolve(null),
    enabled: Boolean(today),
  })
  const todayAnalyticsQuery = useQuery({
    queryKey: ['dailyAnalytics', today?.id],
    queryFn: () => today ? getDailyAnalytics(today.id) : Promise.resolve(null),
    enabled: Boolean(today?.completed),
  })

  if (workoutQuery.isLoading || analyticsQuery.isLoading || prsQuery.isLoading || todayDetailQuery.isLoading || todayAnalyticsQuery.isLoading) return <LoadingState />
  if (workoutQuery.error || analyticsQuery.error || prsQuery.error || todayDetailQuery.error || todayAnalyticsQuery.error) {
    return <ErrorState message="We couldn't load your dashboard. Check your connection and try again." retry={() => { void workoutQuery.refetch(); void analyticsQuery.refetch(); void prsQuery.refetch(); void todayDetailQuery.refetch(); void todayAnalyticsQuery.refetch() }} />
  }

  const todayView = todayDetailQuery.data ?? today
  const analytics = analyticsQuery.data
  const prs = prsQuery.data ?? []

  return (
    <div className="page-stack">
      <PageHeading eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()} title="Good morning, athlete." description="Your training, at a glance."
        action={<Link to="/workouts/new"><Button><Plus size={17} /> Start workout</Button></Link>} />
      <div className="section-title-row"><div><p className="eyebrow">TODAY</p><h2>Today's workout</h2></div><Link className="text-link" to="/workouts">Workout history <ArrowRight size={15} /></Link></div>
      {today ? (
        <Card className="today-card">
          <div className="today-topline"><Badge tone={today.completed ? 'green' : 'amber'}>{today.completed ? 'Completed' : 'In progress'}</Badge><span className="muted">{today.completed ? 'Nice work today' : 'Ready when you are'}</span></div>
          <div className="today-main">
            <div><h3>{today.name}</h3><p className="muted">{todayView?.exercises.length ? todayView.exercises.map((item) => item.exercise.name).join(' · ') : 'Open workout to review session details'}</p></div>
            <Link to={`/workouts/${today.id}`} className="icon-button" aria-label="Open workout"><ArrowRight size={19} /></Link>
          </div>
          <div className="today-metrics">
            <div><Dumbbell size={16} /><span>{todayAnalyticsQuery.data ? todayAnalyticsQuery.data.totalWorkingSets + todayAnalyticsQuery.data.totalWarmupSets : (todayView ?? today).exercises.reduce((sum, entry) => sum + entry.sets.length, 0)} sets</span></div>
            <div><Weight size={16} /><span>{todayAnalyticsQuery.data ? `${todayAnalyticsQuery.data.totalVolume.toLocaleString()} kg` : '—'} volume</span></div>
            <div><Trophy size={16} /><span>{prs.filter((pr) => new Date(pr.date).toDateString() === new Date().toDateString()).length} PRs</span></div>
            <div><Clock3 size={16} /><span>{(todayView ?? today).durationMinutes} min</span></div>
          </div>
        </Card>
      ) : (
        <Card><EmptyState title="No workout logged today" description="Start a session and make today count." action={<Link to="/workouts/new"><Button><Plus size={16} /> Start workout</Button></Link>} /></Card>
      )}
      {upcoming && upcoming.workout.id !== today?.id && (
        <Card className="next-workout-card">
          <div>
            <p className="eyebrow">NEXT SCHEDULED RECORD</p>
            <h3>{upcoming.workout.name}</h3>
            <p className="muted">{upcoming.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          </div>
          <Link to={`/workouts/${upcoming.workout.id}`} className="icon-button" aria-label="Open next workout"><ArrowRight size={19} /></Link>
        </Card>
      )}

      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">YOUR TRAINING</p><h2>All time</h2></div><span className="date-chip"><CalendarDays size={15} /> Overall totals</span></div>
      {analytics && <>
        <div className="stats-grid">
          <StatCard label="Total workouts" value={String(analytics.totalWorkouts)} detail={`${analytics.completedWorkouts} completed`} icon={<Dumbbell size={17} />} />
          <StatCard label="This week" value={String(analytics.weeklyWorkoutFrequency)} detail="Completed workouts" icon={<CalendarDays size={17} />} />
          <StatCard label="Training volume" value={`${analytics.totalVolume.toLocaleString()} kg`} detail="Working sets · all time" icon={<Weight size={17} />} />
          <StatCard label="Exercises" value={String(analytics.exerciseCount)} detail="Distinct movements" icon={<Flame size={17} />} />
        </div>
        <div className="chart-grid dashboard-charts"><WorkoutVolumeChart data={analytics.recentVolumeTrend} /></div>
        <div className="stats-grid">
          <StatCard label="Personal records" value={String(analytics.totalPrs)} detail="All time" icon={<Trophy size={17} />} />
          <StatCard label="Latest body weight" value={analytics.latestBodyWeight ? `${analytics.latestBodyWeight.weight} ${analytics.latestBodyWeight.unit.toLowerCase()}` : '—'} detail={analytics.latestBodyWeight?.date ?? 'No check-in yet'} icon={<Weight size={17} />} />
        </div>
        <Card className="dashboard-nutrition">
          <div><p className="eyebrow">TODAY’S NUTRITION</p><h3>{analytics.currentNutrition ? `${analytics.currentNutrition.calories.toLocaleString()} kcal` : 'No nutrition logged today'}</h3></div>
          {analytics.currentNutrition
            ? <p>{analytics.currentNutrition.protein} g protein · {analytics.currentNutrition.carbohydrates} g carbs · {analytics.currentNutrition.fats} g fats · {analytics.currentNutrition.fibre} g fibre</p>
            : <Link className="text-link" to="/nutrition">Log daily nutrition <ArrowRight size={15} /></Link>}
        </Card>
      </>}

      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">DAILY BREAKDOWN</p><h2>Analyze a completed workout</h2></div><Link className="text-link" to="/analytics">View analytics <ArrowRight size={15} /></Link></div>

      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">MILESTONES</p><h2>Recent PRs</h2></div><Link className="text-link" to="/prs">View all <ArrowRight size={15} /></Link></div>
      {analytics?.recentPersonalRecords.length ? <div className="pr-list">
        {analytics.recentPersonalRecords.slice(0, 3).map((pr) => (
          <Card key={pr.id} className="pr-row">
            <div className="pr-symbol"><Trophy size={18} /></div>
            <div className="pr-copy"><strong>{pr.exerciseName}</strong><span>{pr.type.replaceAll('_', ' ')} · {new Date(pr.achievedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div>
            <div className="pr-values"><strong>{pr.value}{pr.type === 'MAX_REPS' ? ' reps' : pr.type === 'VOLUME' ? ' kg-reps' : ' kg'}</strong></div>
          </Card>
        ))}
      </div> : <Card><EmptyState title="No PRs yet" description="Complete your first workout to start tracking progression." /></Card>}
    </div>
  )
}
