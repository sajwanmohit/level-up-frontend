import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Dumbbell, Flame, Weight } from 'lucide-react'
import { getDailyAnalytics, getWorkoutRangeAnalytics } from '../../api/analytics'
import { getWorkouts } from '../../api/workouts'
import { mapPersonalRecord } from '../../api/mappers'
import { WorkoutFrequencyChart, WorkoutVolumeChart } from '../../components/Charts'
import { Badge, Card, DataTable, DatePicker, EmptyState, ErrorState, LoadingState, PageHeading, Select, StatCard } from '../../components/ui'
import type { ApiDailyAnalytics, ApiWorkoutRangeAnalytics } from '../../types'

function localDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function AnalyticsPage() {
  const [selectedWorkoutId, setSelectedWorkoutId] = useState('')
  const [to, setTo] = useState(() => localDate(new Date()))
  const [from, setFrom] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 29)
    return localDate(date)
  })
  const [interval, setInterval] = useState<ApiWorkoutRangeAnalytics['interval']>('DAILY')
  const workoutsQuery = useQuery({ queryKey: ['workouts'], queryFn: () => getWorkouts() })
  const rangeValid = from !== '' && to !== '' && from <= to
  const rangeQuery = useQuery({
    queryKey: ['workoutRangeAnalytics', from, to, interval],
    queryFn: () => getWorkoutRangeAnalytics({ from, to }, interval),
    enabled: rangeValid,
  })
  const workouts = workoutsQuery.data ?? []
  const completedWorkouts = workouts.filter((workout) => workout.completed)
  const workoutId = completedWorkouts.some((workout) => workout.id === selectedWorkoutId)
    ? selectedWorkoutId
    : completedWorkouts[0]?.id ?? ''
  const analyticsQuery = useQuery({
    queryKey: ['dailyAnalytics', workoutId],
    queryFn: () => getDailyAnalytics(workoutId),
    enabled: Boolean(workoutId),
  })

  if (workoutsQuery.isLoading) return <LoadingState label="Loading completed workouts…" />
  if (workoutsQuery.error) return <ErrorState message="Completed workouts couldn't be loaded." retry={() => { void workoutsQuery.refetch() }} />

  return (
    <div className="page-stack">
      <PageHeading eyebrow="TRAINING INTELLIGENCE" title="Your work, visualized." description="Review training trends and individual completed sessions." />
      <div className="analytics-filters range-filters">
        <label className="filter-label">From <DatePicker aria-label="Analytics start date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="filter-label">To <DatePicker aria-label="Analytics end date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></label>
        <label className="filter-label">Interval <Select aria-label="Workout analytics interval" value={interval} onChange={(event) => setInterval(event.target.value as ApiWorkoutRangeAnalytics['interval'])}>
          <option value="DAILY">Daily</option><option value="WEEKLY">Weekly</option><option value="MONTHLY">Monthly</option>
        </Select></label>
      </div>
      {!rangeValid && <ErrorState message="Choose a valid date range. The end date cannot be before the start date." />}
      {rangeQuery.isLoading && <LoadingState label="Loading workout trends…" />}
      {rangeQuery.error && <ErrorState message="Workout trends couldn't be loaded." retry={() => { void rangeQuery.refetch() }} />}
      {rangeQuery.data && <>
        <div className="stats-grid">
          <StatCard label="Completed workouts" value={String(rangeQuery.data.totalWorkouts)} detail={`${rangeQuery.data.from} to ${rangeQuery.data.to}`} icon={<Dumbbell size={17} />} />
          <StatCard label="Working sets" value={String(rangeQuery.data.totalSets)} detail="Selected range" icon={<ArrowUpRight size={17} />} />
          <StatCard label="Repetitions" value={rangeQuery.data.totalRepetitions.toLocaleString()} detail="Selected range" icon={<Flame size={17} />} />
          <StatCard label="Volume" value={`${rangeQuery.data.totalVolume.toLocaleString()} kg`} detail="Working sets" icon={<Weight size={17} />} />
        </div>
        {rangeQuery.data.history.length ? <div className="chart-grid">
          <WorkoutFrequencyChart data={rangeQuery.data.history} />
          <WorkoutVolumeChart data={rangeQuery.data.history} />
        </div> : <Card><EmptyState title="No workout trend data" description="Completed sessions in this date range will appear here." /></Card>}
      </>}
      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">SESSION DETAIL</p><h2>Analyze a completed workout</h2></div></div>
      {!completedWorkouts.length
        ? <Card><EmptyState title="No completed workouts yet" description="Complete a workout to see its exercise breakdown, working sets, and records." /></Card>
        : <>
          <label className="filter-label"><Dumbbell size={16} /><Select aria-label="Choose a completed workout" value={workoutId} onChange={(event) => setSelectedWorkoutId(event.target.value)}>
            {completedWorkouts.map((workout) => <option value={workout.id} key={workout.id}>{workout.date} · {workout.name}</option>)}
          </Select></label>
          {analyticsQuery.isLoading && <LoadingState label="Preparing your workout analysis…" />}
          {analyticsQuery.error && <ErrorState message="Workout analytics couldn't be loaded." retry={() => { void analyticsQuery.refetch() }} />}
          {analyticsQuery.data && <DailyAnalyticsView analytics={analyticsQuery.data} />}
        </>}
    </div>
  )
}

function DailyAnalyticsView({
  analytics,
}: {
  analytics: ApiDailyAnalytics
}) {
  const records = analytics.prs.map(mapPersonalRecord)

  return (
    <div className="page-stack">
      <div className="stats-grid">
        <StatCard label="Exercises" value={String(analytics.totalExercises)} detail="In this session" icon={<Dumbbell size={17} />} />
        <StatCard label="Working sets" value={String(analytics.totalWorkingSets)} detail={`${analytics.totalWarmupSets} warmup sets excluded`} icon={<ArrowUpRight size={17} />} />
        <StatCard label="Total volume" value={`${analytics.totalVolume.toLocaleString()} kg`} detail={`${analytics.totalReps} working reps`} icon={<Weight size={17} />} />
        <StatCard label="Average RPE" value={analytics.averageRpe === null ? '—' : `${analytics.averageRpe}`} detail={analytics.averageRir === null ? 'No RIR recorded' : `Average RIR ${analytics.averageRir}`} icon={<Flame size={17} />} />
      </div>
      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">SESSION DETAILS</p><h2>Exercise breakdown</h2></div><span className="date-chip">{analytics.date}</span></div>
      <Card className="table-card"><DataTable
        rows={analytics.exercises}
        getRowKey={(row) => row.exerciseId}
        columns={[
          { key: 'exercise', heading: 'EXERCISE', render: (row) => row.exerciseName },
          { key: 'sets', heading: 'SETS', render: (row) => `${row.workingSets} working / ${row.sets} total` },
          { key: 'reps', heading: 'REPS', render: (row) => row.reps },
          { key: 'volume', heading: 'VOLUME', render: (row) => `${row.volume.toLocaleString()} kg` },
          { key: 'rpe', heading: 'AVG. RPE', render: (row) => row.averageRpe ?? '—' },
        ]}
      /></Card>
      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">STRENGTH MILESTONES</p><h2>Estimated one-rep max</h2></div></div>
      {analytics.estimatedOneRepMaxChanges.length ? <div className="pr-list">
        {analytics.estimatedOneRepMaxChanges.map((change) => <Card className="pr-row" key={change.exerciseId}>
          <div className="pr-copy"><strong>{change.exerciseName}</strong><span>Estimated one-rep max</span></div>
          <div className="pr-values"><strong>{change.estimatedOneRepMax.toFixed(2)} kg</strong></div>
        </Card>)}
      </div> : <Card><EmptyState title="No working sets to analyze" description="Working sets are used to calculate estimated one-rep max." /></Card>}
      {records.length > 0 && <div className="records-list">
        {records.map((record) => <Card key={record.id} className="record-card">
          <div className="record-main"><div className="record-top"><Badge tone="green">{record.type}</Badge><span>{new Date(record.date).toLocaleDateString()}</span></div><h3>{record.exercise}</h3></div>
          <div className="record-value"><span>NEW BEST</span><strong>{record.value}</strong></div>
        </Card>)}
      </div>}
    </div>
  )
}
