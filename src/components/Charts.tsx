import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer,
  Legend, Tooltip, XAxis, YAxis,
} from 'recharts'
import type { ApiBodyWeight, ApiNutritionAnalytics, ApiWorkoutRangeAnalytics, ExerciseAnalytics } from '../types'
import { ChartCard } from './ui'

const axisProps = {
  axisLine: false,
  tickLine: false,
  tick: { fill: '#8c9189', fontSize: 11 },
}

export function StrengthChart({ data }: { data: ExerciseAnalytics['strengthProgression'] }) {
  return (
    <ChartCard title="Estimated 1RM" subtitle="Bench press · kg">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <defs><linearGradient id="strengthFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#426c4e" stopOpacity={0.18} /><stop offset="95%" stopColor="#426c4e" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="date" {...axisProps} />
          <YAxis domain={['dataMin - 5', 'dataMax + 5']} {...axisProps} />
          <Tooltip formatter={(value) => [`${value} kg`, 'Estimated 1RM']} />
          <Area type="monotone" dataKey="e1rm" stroke="#315c43" strokeWidth={2.5} fill="url(#strengthFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function ExerciseVolumeChart({ data }: { data: ExerciseAnalytics['volumeOverTime'] }) {
  return (
    <ChartCard title="Volume over time" subtitle="Training volume · kg">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="label" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} kg`, 'Volume']} />
          <Area type="monotone" dataKey="volume" stroke="#668568" fill="#e4ece1" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function WorkoutVolumeChart({ data }: { data: ApiWorkoutRangeAnalytics['history'] }) {
  return (
    <ChartCard title="Working-set volume" subtitle="Completed workouts · kg">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="periodStart" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} kg`, 'Volume']} />
          <Area type="monotone" dataKey="totalVolume" stroke="#315c43" fill="#e4ece1" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function WorkoutFrequencyChart({ data }: { data: ApiWorkoutRangeAnalytics['history'] }) {
  return (
    <ChartCard title="Workout frequency" subtitle="Completed sessions">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="periodStart" {...axisProps} />
          <YAxis allowDecimals={false} {...axisProps} />
          <Tooltip formatter={(value) => [value, 'Workouts']} />
          <Bar dataKey="workoutCount" fill="#668568" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function NutritionCaloriesChart({ data }: { data: ApiNutritionAnalytics['history'] }) {
  return (
    <ChartCard title="Daily calories" subtitle="Recorded intake · kcal">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="date" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip formatter={(value) => [`${Number(value).toLocaleString()} kcal`, 'Calories']} />
          <Area type="monotone" dataKey="calories" stroke="#668568" fill="#e4ece1" strokeWidth={2} connectNulls={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function NutritionMacrosChart({ data }: { data: ApiNutritionAnalytics['history'] }) {
  return (
    <ChartCard title="Daily macros and fibre" subtitle="Grams · missing days are not zero">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="date" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip formatter={(value, name) => [`${value} g`, name]} />
          <Area type="monotone" dataKey="protein" stroke="#315c43" fill="#dce8da" connectNulls={false} />
          <Area type="monotone" dataKey="carbohydrates" stroke="#9b7a3d" fill="#f3ead4" connectNulls={false} />
          <Area type="monotone" dataKey="fats" stroke="#7585a2" fill="#e1e6ef" connectNulls={false} />
          <Area type="monotone" dataKey="fibre" stroke="#a56c55" fill="#f1e2db" connectNulls={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export function BodyWeightChart({ data }: { data: ApiBodyWeight[] }) {
  const points = data.map((entry) => ({
    date: entry.date,
    kg: entry.unit === 'KG' ? entry.weight : null,
    lb: entry.unit === 'LB' ? entry.weight : null,
  }))
  return (
    <ChartCard title="Body-weight history" subtitle="Recorded check-ins · kg and lb are shown separately">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 12, right: 5, bottom: 0, left: -20 }}>
          <CartesianGrid vertical={false} stroke="#e9eae5" />
          <XAxis dataKey="date" {...axisProps} />
          <YAxis {...axisProps} />
          <Tooltip formatter={(value, name) => [value, name]} />
          <Legend />
          <Area type="monotone" dataKey="kg" name="kg" stroke="#315c43" fill="#e4ece1" strokeWidth={2} connectNulls={false} />
          <Area type="monotone" dataKey="lb" name="lb" stroke="#9b7a3d" fill="#f3ead4" strokeWidth={2} connectNulls={false} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}
