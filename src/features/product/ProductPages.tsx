import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, Dumbbell, Scale, Trophy } from 'lucide-react'
import { getWorkouts } from '../../api/workouts'
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, PageHeading } from '../../components/ui'

function BackendDependency({ title, description, dependencies }: {
  title: string
  description: string
  dependencies: string[]
}) {
  return (
    <Card className="dependency-card">
      <div className="dependency-icon">API</div>
      <div>
        <p className="eyebrow">BACKEND DEPENDENCY</p>
        <h2>{title}</h2>
        <p>{description}</p>
        <ul>{dependencies.map((dependency) => <li key={dependency}>{dependency}</li>)}</ul>
      </div>
    </Card>
  )
}

export function SchedulePage() {
  const query = useQuery({ queryKey: ['workouts'], queryFn: () => getWorkouts() })
  if (query.isLoading) return <LoadingState label="Loading your workout schedule…" />
  if (query.error) return <ErrorState message="The workout schedule couldn't be loaded." retry={() => { void query.refetch() }} />
  const workouts = query.data ?? []

  return (
    <div className="page-stack">
      <PageHeading eyebrow="TRAINING PLAN" title="Weekly schedule" description="Scheduled training records supplied by the backend."
        action={<Link to="/workouts/new"><Button><Dumbbell size={16} /> Start workout</Button></Link>} />
      <Card className="info-banner">
        <CalendarDays size={18} />
        <p>Scheduling and status transitions are backend-owned. This view does not calculate missed sessions or adherence.</p>
      </Card>
      {workouts.length ? <div className="schedule-list">
        {workouts.slice().sort((a, b) => a.date.localeCompare(b.date)).map((workout) => (
          <Link key={workout.id} to={`/workouts/${workout.id}`} className="schedule-row-link">
            <Card className="schedule-row">
              <div className="schedule-date">
                <strong>{new Date(`${workout.date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { day: '2-digit' })}</strong>
                <span>{new Date(`${workout.date.slice(0, 10)}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })}</span>
              </div>
              <div className="schedule-copy">
                <h3>{workout.name}</h3>
                <p>{workout.exercises.length ? `${workout.exercises.length} exercises` : 'Open session details'}</p>
              </div>
              <Badge tone={workout.completed ? 'green' : 'amber'}>{workout.completed ? 'Completed' : 'Not completed'}</Badge>
              <ArrowRight size={16} className="muted-icon" />
            </Card>
          </Link>
        ))}
      </div> : <Card><EmptyState title="No scheduled workouts returned" description="The backend has not returned any training records." action={<Link to="/workouts/new"><Button>Start workout</Button></Link>} /></Card>}
    </div>
  )
}

export function ProgressPage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROGRESS" title="Strength and consistency" description="Use the connected analytics surfaces to review training progress." />
      <div className="feature-grid">
        <Link to="/analytics" className="feature-link">
          <Card className="feature-card"><div className="feature-icon"><Dumbbell size={20} /></div><div><p className="eyebrow">WORKOUT ANALYSIS</p><h2>Daily analytics</h2><p>Volume, reps, RPE, RIR, and estimated 1RM for completed sessions.</p></div><ArrowRight size={17} /></Card>
        </Link>
        <Link to="/exercises" className="feature-link">
          <Card className="feature-card"><div className="feature-icon"><Dumbbell size={20} /></div><div><p className="eyebrow">EXERCISE LEVEL</p><h2>Exercise progression</h2><p>Strength, volume, history, and personal records by movement.</p></div><ArrowRight size={17} /></Card>
        </Link>
        <Link to="/prs" className="feature-link">
          <Card className="feature-card"><div className="feature-icon"><Trophy size={20} /></div><div><p className="eyebrow">MILESTONES</p><h2>Personal records</h2><p>Backend-issued weight, rep, estimated 1RM, and volume records.</p></div><ArrowRight size={17} /></Card>
        </Link>
        <Link to="/body-weight" className="feature-link">
          <Card className="feature-card"><div className="feature-icon"><Scale size={20} /></div><div><p className="eyebrow">OPTIONAL CHECK-IN</p><h2>Body weight</h2><p>Weekly weight entries and trend data when the API is available.</p></div><ArrowRight size={17} /></Card>
        </Link>
      </div>
    </div>
  )
}

export function ProfilePage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROFILE AND SETTINGS" title="Fitness profile" description="Training preferences and programme settings." />
      <BackendDependency
        title="Fitness profile API required"
        description="This frontend intentionally does not store profile decisions locally or regenerate programmes without backend confirmation."
        dependencies={[
          'GET and PUT fitness-profile endpoints',
          'Primary and secondary goals',
          'Training frequency, days, duration, environment, equipment, priorities, experience, restrictions',
          'Confirmed programme-change proposal and apply endpoints',
        ]}
      />
    </div>
  )
}

export function NutritionPage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="OPTIONAL" title="Daily nutrition" description="Track totals without making nutrition part of your training programme." />
      <BackendDependency
        title="Nutrition API required"
        description="Nutrition is optional and no demo totals are shown."
        dependencies={[
          'Daily calories, protein, carbohydrates, fats, and optional fibre totals',
          'Copy-previous-day operation',
          'Historical and average trend endpoints',
          'Missing records must remain missing rather than be represented as zero',
        ]}
      />
    </div>
  )
}

export function BodyWeightPage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="OPTIONAL" title="Body weight" description="A weekly-oriented record of body weight trends." />
      <BackendDependency
        title="Body-weight API required"
        description="No synthetic entries or trend calculations are used."
        dependencies={[
          'Create and list weekly weight entries',
          'Backend-provided historical trend data',
          'No waist, chest, arm, or thigh measurements',
        ]}
      />
    </div>
  )
}

export function ProgrammeHistoryPage() {
  return (
    <div className="page-stack">
      <PageHeading eyebrow="PROGRAMMES" title="Programme history" description="Review programme changes without hiding workout history." />
      <BackendDependency
        title="Programme history API required"
        description="The frontend cannot reconstruct programme state or delete historical workouts."
        dependencies={[
          'Programme name, goal, frequency, start/end date, and status',
          'Replacement reason and current-proposal explanation',
          'Confirmation endpoint before applying significant changes',
        ]}
      />
    </div>
  )
}
