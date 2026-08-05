import React from 'react'
import {
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Button,
  Grid,
  Chip,
  Tooltip,
  useTheme,
} from '@mui/material'
import BlurOnIcon from '@mui/icons-material/BlurOn'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import SyncIcon from '@mui/icons-material/Sync'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'

export default function BloomVisualizer({
  stats,
  onReset,
  onReload,
  isReloading,
}) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const occupancy = stats ? stats.occupancyRatio : 0
  const bitsSet = stats ? stats.bitsSet : 0
  const totalBits = stats ? stats.bitSize : 10_000_000
  const fppPercent = stats ? (stats.falsePositiveRate * 100).toFixed(4) : '0.0000'

  // Health color based on occupancy
  const getStatusColor = (ratio) => {
    if (ratio < 50) return theme.palette.success.main
    if (ratio < 75) return theme.palette.warning.main
    return theme.palette.error.main
  }

  const getStatusText = (ratio) => {
    if (ratio === 0) return 'Empty (0% Set)'
    if (ratio < 40) return 'Optimal Capacity'
    if (ratio < 60) return 'Healthy Load'
    if (ratio < 80) return 'High Density'
    return 'Filter Saturated'
  }

  return (
    <Card
      className="glass-card"
      sx={{
        backgroundColor: isDark ? 'rgba(17, 24, 39, 0.75)' : 'rgba(255, 255, 255, 0.9)',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.06)',
      }}
    >
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #a855f7 0%, #6366f1 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BlurOnIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                Bloom Filter In-Memory Bit Array State
              </Typography>
              <Typography variant="caption" color="text.secondary">
                MurmurHash3 (k=7) over BitSet (m={totalBits.toLocaleString()} bits)
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={getStatusText(occupancy)}
              size="small"
              sx={{
                fontWeight: 700,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)',
                color: getStatusColor(occupancy),
                border: `1px solid ${getStatusColor(occupancy)}`,
              }}
            />
            <Button
              size="small"
              variant="outlined"
              color="primary"
              startIcon={<SyncIcon />}
              onClick={onReload}
              disabled={isReloading}
              sx={{ borderRadius: 8 }}
            >
              {isReloading ? 'Reloading...' : 'Reload DB'}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<RestartAltIcon />}
              onClick={onReset}
              sx={{ borderRadius: 8 }}
            >
              Reset
            </Button>
          </Box>
        </Box>

        {/* Occupancy Progress Bar */}
        <Box sx={{ mb: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              Bit Array Occupancy
            </Typography>
            <Typography variant="body2" className="metric-value" sx={{ fontWeight: 700, color: getStatusColor(occupancy) }}>
              {occupancy.toFixed(2)}% ({bitsSet.toLocaleString()} / {totalBits.toLocaleString()} bits set)
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={Math.min(occupancy, 100)}
            sx={{
              height: 12,
              borderRadius: 6,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)',
              '& .MuiLinearProgress-bar': {
                borderRadius: 6,
                background:
                  occupancy < 50
                    ? 'linear-gradient(90deg, #34d399 0%, #38bdf8 100%)'
                    : occupancy < 75
                    ? 'linear-gradient(90deg, #38bdf8 0%, #fbbf24 100%)'
                    : 'linear-gradient(90deg, #fbbf24 0%, #ef4444 100%)',
              },
            }}
          />
        </Box>

        {/* Breakdown details */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.04)',
              }}
            >
              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                Current FPP (Empirical)
                <Tooltip title="Estimated false positive probability based on (bitsSet / bitSize)^k">
                  <InfoOutlinedIcon sx={{ fontSize: 13, cursor: 'help' }} />
                </Tooltip>
              </Typography>
              <Typography variant="body1" className="metric-value" sx={{ fontWeight: 700, color: '#fbbf24' }}>
                {fppPercent}%
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.04)',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Indexed In-Memory Elements
              </Typography>
              <Typography variant="body1" className="metric-value" sx={{ fontWeight: 700, color: '#818cf8' }}>
                {stats ? stats.itemCount.toLocaleString() : '0'} emails
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.04)',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Filter Memory Footprint
              </Typography>
              <Typography variant="body1" className="metric-value" sx={{ fontWeight: 700, color: '#34d399' }}>
                {stats ? stats.memoryUsage : '1.19 MB'} ({stats ? stats.memoryBytes.toLocaleString() : '0'} bytes)
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}
