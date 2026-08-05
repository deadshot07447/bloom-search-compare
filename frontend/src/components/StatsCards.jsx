import React from 'react'
import { Grid, Card, CardContent, Typography, Box, Skeleton, useTheme } from '@mui/material'
import StorageIcon from '@mui/icons-material/Storage'
import MemoryIcon from '@mui/icons-material/Memory'
import TagIcon from '@mui/icons-material/Tag'
import ShieldIcon from '@mui/icons-material/Shield'

export default function StatsCards({ stats, loading }) {
  const theme = useTheme()

  const cards = [
    {
      title: 'Gmail Records in MySQL',
      value: stats ? stats.datasetSize.toLocaleString() : '0',
      subtitle: 'Indexed in emails table',
      icon: <StorageIcon sx={{ color: '#2563eb' }} />,
      bg: theme.palette.mode === 'dark' ? 'rgba(37, 99, 235, 0.1)' : 'rgba(37, 99, 235, 0.08)',
    },
    {
      title: 'Bloom Filter Memory',
      value: stats ? stats.memoryUsage : '1.19 MB',
      subtitle: `${stats ? Number(stats.capacityBits).toLocaleString() : '10,000,000'} bits in RAM`,
      icon: <MemoryIcon sx={{ color: '#059669' }} />,
      bg: theme.palette.mode === 'dark' ? 'rgba(5, 150, 105, 0.1)' : 'rgba(5, 150, 105, 0.08)',
    },
    {
      title: 'Hash Functions',
      value: stats ? `k = ${stats.hashFunctions}` : 'k = 7',
      subtitle: 'MurmurHash3 (128-bit)',
      icon: <TagIcon sx={{ color: '#d97706' }} />,
      bg: theme.palette.mode === 'dark' ? 'rgba(217, 119, 6, 0.1)' : 'rgba(217, 119, 6, 0.08)',
    },
    {
      title: 'False Positive Rate',
      value: stats ? `${(stats.falsePositiveProbability * 100).toFixed(2)}%` : '< 1.0%',
      subtitle: `${stats ? Number(stats.bitsSet).toLocaleString() : '0'} bits active (${stats ? (stats.occupancyRatio * 100).toFixed(1) : '0'}% occupancy)`,
      icon: <ShieldIcon sx={{ color: '#7c3aed' }} />,
      bg: theme.palette.mode === 'dark' ? 'rgba(124, 58, 237, 0.1)' : 'rgba(124, 58, 237, 0.08)',
    },
  ]

  return (
    <Grid container spacing={2}>
      {cards.map((card, idx) => (
        <Grid item xs={12} sm={6} md={3} key={idx}>
          <Card>
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {card.title}
                </Typography>
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: 1.5,
                    backgroundColor: card.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {card.icon}
                </Box>
              </Box>

              {loading && !stats ? (
                <Skeleton width="60%" height={36} />
              ) : (
                <Typography variant="h5" className="metric-value" sx={{ fontWeight: 700, mb: 0.5 }}>
                  {card.value}
                </Typography>
              )}

              <Typography variant="caption" color="text.secondary">
                {card.subtitle}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}
