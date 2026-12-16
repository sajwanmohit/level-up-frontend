import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, BarChart3, Check, Dumbbell, Plus, Scale, Trophy, X } from 'lucide-react'
import { apiErrorMessage, isApiNotFound } from '../../api/client'
import { getScheduleAdherence, getSchedules, completeSchedule, missSchedule, rescheduleSchedule, startSchedule } from '../../api/schedules'
import { activateProgramme, generateProgramme, getActiveProgramme, getProgrammeHistory } from '../../api/programmes'
import { Badge, Button, Card, DatePicker, EmptyState, ErrorState, LoadingState, PageHeading, TextInput } from '../../components/ui'
import type { ApiProgramme, ApiSchedule } from '../../types'

function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function statusTone(status: ApiSchedule['status']) {
  if (status === 'COMPLETED') return 'green'
  if (status === 'MISSED') return 'amber'
  return 'default'
}

export function SchedulePage() {
  const queryClient = useQueryClient()
  const [rescheduleDates, setRescheduleDates] = useState<Record<string, string>>({})
  const schedulesQuery = useQuery({ queryKey: ['schedules'], queryFn: () => getSchedules() })
  const adherenceQuery = useQuery({ queryKey: ['scheduleAdherence'], queryFn: () => getScheduleAdherence() })
  const refresh = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['schedules'] }),
    queryClient.invalidateQueries({ queryKey: ['scheduleAdherence'] }),
  ])
  const startMutation = useMutation({ mutationFn: startSchedule, onSuccess: refresh })
  const rescheduleMutation = useMutation({
    mutationFn: ({ id, date }: { id: string; date: string }) => rescheduleSchedule(id, date),
    onSuccess: refresh,
  })
  const completeMutation = useMutation({ mutationFn: (id: string) => completeSchedule(id), onSuccess: refresh })
  const missMutation = useMutation({ mutationFn: missSchedule, onSuccess: refresh })

  if (schedulesQuery.isLoading || adherenceQuery.isLoading) return <LoadingState label="Loading your weekly schedule…" />
  if (schedulesQuery.error || adherenceQuery.error) return <ErrorState
    message={apiErrorMessage(schedulesQuery.error ?? adherenceQuery.error)}
    retry={() => { void schedulesQuery.refetch(); void adherenceQuery.refetch() }}
  />
  const schedules = schedulesQuery.data ?? []

  return (
    <div className="page-stack">
      <PageHeading eyebrow="TRAINING PLAN" title="Weekly schedule" description="Manage the sessions in your active programme."
        action={<Link to="/programmes"><Button variant="secondary">Programme history</Button></Link>} />
      {startMutation.error && <ErrorState message={apiErrorMessage(startMutation.error)} />}
      {rescheduleMutation.error && <ErrorState message={apiErrorMessage(rescheduleMutation.error)} />}
      {completeMutation.error && <ErrorState message={apiErrorMessage(completeMutation.error)} />}
      {missMutation.error && <ErrorState message={apiErrorMessage(missMutation.error)} />}
      <Card className="adherence-card">
        <div><p className="eyebrow">THIS WEEK</p><h2>{adherenceQuery.data?.adherencePercentage ?? 0}% adherence</h2></div>
        <div className="adherence-metrics">
          <span>{adherenceQuery.data?.completed ?? 0} completed</span><span>{adherenceQuery.data?.scheduled ?? 0} scheduled</span>
          <span>{adherenceQuery.data?.missed ?? 0} missed</span><span>{adherenceQuery.data?.rescheduled ?? 0} rescheduled</span>
        </div>
      </Card>
      {schedules.length ? <div className="schedule-list">
        {schedules.slice().sort((left, right) => (left.rescheduledDate ?? left.originalDate).localeCompare(right.rescheduledDate ?? right.originalDate)).map((schedule) => (
          <Card className="schedule-detail-card" key={schedule.id}>
            <div className="schedule-detail-top">
              <div><p className="eyebrow">{schedule.rescheduledDate ? 'RESCHEDULED' : schedule.originalDate}</p><h2>{schedule.name}</h2><p className="muted">{schedule.notes || 'Programme session'}</p></div>
              <Badge tone={statusTone(schedule.status)}>{schedule.status.replaceAll('_', ' ')}</Badge>
            </div>
            <div className="schedule-actions">
              {schedule.performedWorkoutId && <Link className="text-link" to={`/workouts/${schedule.performedWorkoutId}`}>View workout <ArrowRight size={14} /></Link>}
              {(schedule.status === 'SCHEDULED' || schedule.status === 'RESCHEDULED') && <Button size="sm" disabled={startMutation.isPending} onClick={() => startMutation.mutate(schedule.id)}><Dumbbell size={14} /> Start</Button>}
              {schedule.status === 'IN_PROGRESS' && <Button size="sm" disabled={completeMutation.isPending} onClick={() => completeMutation.mutate(schedule.id)}><Check size={14} /> Complete</Button>}
              {['SCHEDULED', 'RESCHEDULED', 'IN_PROGRESS'].includes(schedule.status) && <Button size="sm" variant="ghost" disabled={missMutation.isPending} onClick={() => missMutation.mutate(schedule.id)}><X size={14} /> Mark missed</Button>}
              {(schedule.status === 'SCHEDULED' || schedule.status === 'RESCHEDULED') && <>
                <DatePicker aria-label={`Reschedule ${schedule.name}`} min={localDate(new Date())} value={rescheduleDates[schedule.id] ?? ''} onChange={(event) => setRescheduleDates((current) => ({ ...current, [schedule.id]: event.target.value }))} />
                <Button size="sm" variant="secondary" disabled={!rescheduleDates[schedule.id] || rescheduleMutation.isPending} onClick={() => rescheduleMutation.mutate({ id: schedule.id, date: rescheduleDates[schedule.id] })}>Reschedule</Button>
              </>}
            </div>
          </Card>
        ))}
      </div> : <Card><EmptyState title="No sessions scheduled" description="Generate or activate a programme to see its schedule." action={<Link to="/programmes"><Button>View programmes</Button></Link>} /></Card>}
    </div>
  )
}

export function ProgressPage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROGRESS" title="Strength and consistency" description="Understand your progress with backend-powered history and trends." />
      <div className="feature-grid">
        <Link to="/analytics" className="feature-link"><Card className="feature-card"><div className="feature-icon"><Dumbbell size={20} /></div><div><p className="eyebrow">WORKOUT TRENDS</p><h2>Training analytics</h2><p>Workout frequency, working sets, repetitions, and volume by date range.</p></div><ArrowRight size={17} /></Card></Link>
        <Link to="/exercises" className="feature-link"><Card className="feature-card"><div className="feature-icon"><Dumbbell size={20} /></div><div><p className="eyebrow">EXERCISE LEVEL</p><h2>Exercise progression</h2><p>Backend-provided strength, volume, history, and personal records by movement.</p></div><ArrowRight size={17} /></Card></Link>
        <Link to="/prs" className="feature-link"><Card className="feature-card"><div className="feature-icon"><Trophy size={20} /></div><div><p className="eyebrow">MILESTONES</p><h2>Personal records</h2><p>Maximum weight, reps, estimated one-rep max, and volume records.</p></div><ArrowRight size={17} /></Card></Link>
        <Link to="/body-weight" className="feature-link"><Card className="feature-card"><div className="feature-icon"><Scale size={20} /></div><div><p className="eyebrow">OPTIONAL CHECK-IN</p><h2>Body weight</h2><p>Record body weight and review your saved check-in history.</p></div><ArrowRight size={17} /></Card></Link>
      </div>
      <Link to="/nutrition" className="feature-link"><Card className="feature-card"><div className="feature-icon"><BarChart3 size={20} /></div><div><p className="eyebrow">DAILY AGGREGATE</p><h2>Nutrition trends</h2><p>Review recorded calories, macros, and fibre without filling missing dates with zeroes.</p></div><ArrowRight size={17} /></Card></Link>
    </div>
  )
}

function ProgrammeCard({ programme, onActivate, pending }: {
  programme: ApiProgramme
  onActivate?: () => void
  pending?: boolean
}) {
  return <Card className="programme-card">
    <div className="programme-heading"><div><p className="eyebrow">VERSION {programme.version} · {programme.durationWeeks} WEEKS</p><h2>{programme.name}</h2><p className="muted">{programme.startDate} – {programme.endDate}</p></div><Badge tone={programme.status === 'ACTIVE' ? 'green' : 'default'}>{programme.status}</Badge></div>
    {programme.changeRationale && <p className="programme-rationale">{programme.changeRationale}</p>}
    <div className="programme-weeks">{programme.weeks.slice(0, 3).map((week) => <details key={week.id}>
      <summary>Week {week.weekNumber}{week.phase ? ` · ${week.phase}` : ''} <span>{week.days.length} sessions</span></summary>
      <div className="programme-days">{week.days.map((day) => <section key={day.id}>
        <h3>{day.dayOfWeek} · {day.name}</h3>
        {day.exercises.map((exercise) => <p key={exercise.id}>{exercise.exerciseName} — {exercise.targetSets} × {exercise.targetRepsMin}–{exercise.targetRepsMax}</p>)}
      </section>)}</div>
    </details>)}</div>
    {onActivate && programme.status !== 'ACTIVE' && <Button size="sm" variant="secondary" disabled={pending} onClick={onActivate}>{pending ? 'Activating…' : 'Activate programme'}</Button>}
  </Card>
}

export function ProgrammeHistoryPage() {
  const queryClient = useQueryClient()
  const historyQuery = useQuery({ queryKey: ['programmeHistory'], queryFn: getProgrammeHistory })
  const activeQuery = useQuery({
    queryKey: ['activeProgramme'],
    queryFn: getActiveProgramme,
    retry: false,
  })
  const [durationWeeks, setDurationWeeks] = useState('8')
  const [startDate, setStartDate] = useState(() => localDate(new Date()))
  const [name, setName] = useState('')
  const refresh = async () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ['programmeHistory'] }),
    queryClient.invalidateQueries({ queryKey: ['activeProgramme'] }),
    queryClient.invalidateQueries({ queryKey: ['schedules'] }),
  ])
  const generateMutation = useMutation({
    mutationFn: () => generateProgramme({ durationWeeks: Number(durationWeeks), startDate, ...(name.trim() ? { name: name.trim() } : {}) }),
    onSuccess: refresh,
  })
  const activateMutation = useMutation({ mutationFn: activateProgramme, onSuccess: refresh })
  const history = historyQuery.data ?? []
  const active = activeQuery.data
  const activeNotFound = activeQuery.error ? isApiNotFound(activeQuery.error) : false

  if (historyQuery.isLoading || (activeQuery.isLoading && !activeQuery.error)) return <LoadingState label="Loading programme history…" />
  if (historyQuery.error) return <ErrorState message={apiErrorMessage(historyQuery.error)} retry={() => { void historyQuery.refetch() }} />
  if (activeQuery.error && !activeNotFound) return <ErrorState message={apiErrorMessage(activeQuery.error)} retry={() => { void activeQuery.refetch() }} />

  return (
    <div className="page-stack">
      <PageHeading eyebrow="TRAINING PROGRAMMES" title="Programme history" description="Generate a plan from your profile, review its schedule, and activate it when ready." />
      {generateMutation.error && <ErrorState message={apiErrorMessage(generateMutation.error)} />}
      {activateMutation.error && <ErrorState message={apiErrorMessage(activateMutation.error)} />}
      <Card className="programme-generate">
        <div><p className="eyebrow">NEW PROGRAMME</p><h2>Generate a training plan</h2><p className="muted">The backend uses your saved profile and preferences.</p></div>
        <form onSubmit={(event) => { event.preventDefault(); generateMutation.mutate() }}>
          <label className="form-field"><span className="field-label">Programme name (optional)</span><TextInput maxLength={160} value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Strength block" /></label>
          <label className="form-field"><span className="field-label">Duration</span><select className="field" value={durationWeeks} onChange={(event) => setDurationWeeks(event.target.value)}>{Array.from({ length: 5 }, (_, index) => index + 8).map((week) => <option value={week} key={week}>{week} weeks</option>)}</select></label>
          <label className="form-field"><span className="field-label">Start date</span><DatePicker value={startDate} min={localDate(new Date())} onChange={(event) => setStartDate(event.target.value)} /></label>
          <Button type="submit" disabled={!startDate || generateMutation.isPending}><Plus size={15} />{generateMutation.isPending ? 'Generating…' : 'Generate programme'}</Button>
        </form>
        {generateMutation.isSuccess && <p className="success-message" role="status">Programme generated. Review it below and activate when ready.</p>}
      </Card>
      {active && <><div className="section-title-row"><div><p className="eyebrow">CURRENT</p><h2>Active programme</h2></div><Link className="text-link" to="/schedule">View schedule <ArrowRight size={14} /></Link></div><ProgrammeCard programme={active} /></>}
      <div className="section-title-row section-title-spaced"><div><p className="eyebrow">ARCHIVE</p><h2>Past and draft programmes</h2></div></div>
      {history.filter((programme) => programme.id !== active?.id).length
        ? <div className="programme-list">{history.filter((programme) => programme.id !== active?.id).map((programme) => <ProgrammeCard key={programme.id} programme={programme} onActivate={() => activateMutation.mutate(programme.id)} pending={activateMutation.isPending} />)}</div>
        : <Card><EmptyState title="No programme history" description="Generate a programme above to get started." /></Card>}
    </div>
  )
}
