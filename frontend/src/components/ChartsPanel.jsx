import React from 'react'
import { Card, CardContent, Typography, Box, Grid, useTheme } from '@mui/material'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Legend,
} from 'recharts'

export default function ChartsPanel({ benchmarkData }) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  if (!benchmarkData) return null

  const timeData = [
    {
      name: 'Total Time (ms)',
      'Normal (MySQL)': benchmarkData.normal.totalMs,
      'Bloom Search': benchmarkData.bloom.totalMs,
    },
    {
      name: 'Avg Latency (µs)',
      'Normal (MySQL)': benchmarkData.normal.avgMicroseconds,
      'Bloom Search': benchmarkData.bloom.avgMicroseconds,
    },
  ]

  const dbCallsData = [
    {
      name: 'Queries Executed',
      'Normal (100% DB)': benchmarkData.normal.dbCalls,
      'Bloom Search': benchmarkData.bloom.dbCalls,
      'Avoided DB Queries': benchmarkData.bloom.avoidedQueries,
    },
  ]

  const customTooltipStyle = {
    backgroundColor: isDark ? '#1e293b' : '#ffffff',
    borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    borderRadius: '6px',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '0.85rem',
  }

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Visual Comparison
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Side-by-side graphical comparison of query execution times and database load reduction
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {/* Execution Time */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              ⏱️ Execution Time (Lower is Better)
            </Typography>
            <Box sx={{ height: 230 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                  <XAxis dataKey="name" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip contentStyle={customTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                  <Bar dataKey="Normal (MySQL)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Bloom Search" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Grid>

          {/* Database Calls */}
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
              🛡️ Database Query Traffic
            </Typography>
            <Box sx={{ height: 230 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dbCallsData} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                  <XAxis dataKey="name" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <YAxis stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={12} />
                  <RechartsTooltip contentStyle={customTooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '0.8rem' }} />
                  <Bar dataKey="Normal (100% DB)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Bloom Search" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Avoided DB Queries" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
