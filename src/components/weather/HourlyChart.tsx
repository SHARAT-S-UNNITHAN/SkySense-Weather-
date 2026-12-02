import { useMemo } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { HourlyForecastPoint, TemperatureUnit, PrecipUnit } from '@/types/weather'
import { formatHour, formatPrecipitation, formatTemperature } from '@/lib/format'

export type HourlyChartTab = 'temperature' | 'precipitation'

interface HourlyChartProps {
  hourly: HourlyForecastPoint[]
  tab: HourlyChartTab
  temperatureUnit: TemperatureUnit
  precipitationUnit: PrecipUnit
}

interface ChartPoint {
  label: string
  time: string
  temperature: number
  feelsLike: number
  precipitationProbability: number
  precipitationAmount: number
}

const tooltipStyle = {
  background: 'var(--popover)',
  border: '1px solid var(--border-strong)',
  borderRadius: '14px',
  boxShadow: '0 20px 55px -22px rgba(0,0,0,0.65)',
  padding: '10px 12px',
  fontSize: '11px',
  color: 'var(--text)',
} as const

const labelStyle = {
  color: 'var(--muted)',
  fontSize: '10px',
  fontWeight: 700,
  marginBottom: '4px',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.1em',
}

export default function HourlyChart({
  hourly,
  tab,
  temperatureUnit,
  precipitationUnit,
}: HourlyChartProps) {
  const chartData = useMemo<ChartPoint[]>(
    () =>
      hourly.map((hour, index) => ({
        label: index === 0 ? 'Now' : formatHour(hour.time, { compact: true }),
        time: hour.time,
        temperature: Math.round(temperatureUnit === 'f' ? hour.temperatureC * 1.8 + 32 : hour.temperatureC),
        feelsLike: Math.round(temperatureUnit === 'f' ? hour.feelsLikeC * 1.8 + 32 : hour.feelsLikeC),
        precipitationProbability: Math.round(hour.precipitationProbability),
        precipitationAmount: hour.precipitationMm,
      })),
    [hourly, temperatureUnit],
  )

  if (tab === 'precipitation') {
    return (
      <div
        className="hourly-chart h-full w-full"
        role="img"
        aria-label={`Hourly precipitation probability for the next 24 hours. ${chartData
          .map((point) => `${point.label}: ${point.precipitationProbability}%`)
          .join(', ')}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 14, right: 2, left: -26, bottom: 0 }}>
            <defs>
              <linearGradient id="rainBar" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#67e8f9" stopOpacity={0.95} />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.35} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6" />
            <XAxis
              dataKey="label"
              interval={3}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 10, fontWeight: 600 }}
              dy={8}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--muted)', fontSize: 9.5, fontWeight: 600 }}
              tickFormatter={(value: number) => `${value}%`}
            />
            <Tooltip
              cursor={{ fill: 'var(--hover)', radius: 6 }}
              contentStyle={tooltipStyle}
              labelStyle={labelStyle}
              itemStyle={{ color: 'var(--text)', fontSize: '11px' }}
              formatter={(value: number | string, _name, item) => {
                const point = item.payload as ChartPoint
                return [
                  `${value}% · ${formatPrecipitation(point.precipitationAmount, precipitationUnit)}`,
                  'Chance of precipitation',
                ]
              }}
            />
            <Bar
              dataKey="precipitationProbability"
              fill="url(#rainBar)"
              radius={[5, 5, 2, 2]}
              maxBarSize={13}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    )
  }

  return (
    <div
      className="hourly-chart h-full w-full"
      role="img"
      aria-label={`Hourly temperature forecast for the next 24 hours. ${chartData
        .map((point) => `${point.label}: ${point.temperature} degrees`)
        .join(', ')}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="tempArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.34} />
              <stop offset="70%" stopColor="var(--chart-line)" stopOpacity={0.05} />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="tempStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="55%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--chart-grid)" strokeDasharray="3 6" />
          <XAxis
            dataKey="label"
            interval={3}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--muted)', fontSize: 10, fontWeight: 600 }}
            dy={8}
          />
          <YAxis
            domain={['dataMin - 2', 'dataMax + 3']}
            axisLine={false}
            tickLine={false}
            width={44}
            tick={{ fill: 'var(--muted)', fontSize: 9.5, fontWeight: 600 }}
            tickFormatter={(value: number) => `${value}°`}
          />
          <Tooltip
            cursor={{ stroke: 'var(--border-strong)', strokeWidth: 1, strokeDasharray: '3 5' }}
            contentStyle={tooltipStyle}
            labelStyle={labelStyle}
            itemStyle={{ color: 'var(--text)', fontSize: '11px' }}
            formatter={(value: number | string, name) => [
              `${value}°${temperatureUnit.toUpperCase()}`,
              name === 'feelsLike' ? 'Feels like' : 'Temperature',
            ]}
          />
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="url(#tempStroke)"
            strokeWidth={3}
            fill="url(#tempArea)"
            dot={false}
            activeDot={{ r: 5, fill: '#7dd3fc', stroke: 'var(--popover)', strokeWidth: 3 }}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="feelsLike"
            stroke="var(--muted)"
            strokeWidth={1.4}
            strokeDasharray="4 6"
            fill="transparent"
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

/** Small helper kept exported for tests/reuse. */
export function buildChartSummary(hourly: HourlyForecastPoint[], unit: TemperatureUnit): string {
  return hourly.map((hour) => `${formatHour(hour.time)} ${formatTemperature(hour.temperatureC, unit)}`).join(' · ')
}
