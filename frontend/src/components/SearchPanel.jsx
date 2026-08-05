import React, { useState } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  Chip,
  InputAdornment,
  Divider,
  useTheme,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import FlashOnIcon from '@mui/icons-material/FlashOn'
import StorageIcon from '@mui/icons-material/Storage'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'
import { searchApi, datasetApi } from '../services/api'

export default function SearchPanel({ onSearchCompleted }) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const [inputEmail, setInputEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sampleLoading, setSampleLoading] = useState(false)
  const [normalResult, setNormalResult] = useState(null)
  const [bloomResult, setBloomResult] = useState(null)

  // Normalize input to ensure @gmail.com
  const getFullEmail = (val) => {
    const trimmed = (val || '').trim()
    if (!trimmed) return ''
    if (trimmed.includes('@')) return trimmed
    return `${trimmed}@gmail.com`
  }

  const handleSearch = async (emailToSearch) => {
    const target = emailToSearch || getFullEmail(inputEmail)
    if (!target) return

    setLoading(true)
    try {
      const [normalRes, bloomRes] = await Promise.all([
        searchApi.normalSearch(target),
        searchApi.bloomSearch(target),
      ])
      setNormalResult(normalRes)
      setBloomResult(bloomRes)
      if (onSearchCompleted) onSearchCompleted()
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  // Quick Demo: Load a guaranteed existing email from MySQL
  const handleLoadSampleExisting = async () => {
    setSampleLoading(true)
    try {
      const samples = await datasetApi.getSampleEmails(5)
      if (samples && samples.length > 0) {
        const email = samples[Math.floor(Math.random() * samples.length)]
        setInputEmail(email)
        handleSearch(email)
      }
    } catch (err) {
      console.error('Failed to load sample email:', err)
    } finally {
      setSampleLoading(false)
    }
  }

  // Quick Demo: Try an unregistered email
  const handleLoadSampleUnregistered = () => {
    const randomSuffix = Math.floor(Math.random() * 900000) + 100000
    const email = `unregistered.demo${randomSuffix}@gmail.com`
    setInputEmail(email)
    handleSearch(email)
  }

  const speedupFactor =
    normalResult && bloomResult && bloomResult.executionTime > 0
      ? (normalResult.executionTime / bloomResult.executionTime).toFixed(1)
      : null

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Section Header */}
        <Box sx={{ mb: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Live Email Lookup Simulator
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Test single lookups and compare how Normal Search queries MySQL while Bloom Filter evaluates in RAM
          </Typography>
        </Box>

        {/* Input Bar & Quick Demo Buttons */}
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} md={7}>
              <TextField
                fullWidth
                size="medium"
                placeholder="Enter username (e.g. alex.smith or john.doe@gmail.com)"
                value={inputEmail}
                onChange={(e) => setInputEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSearch()
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon color="action" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12} md={5}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  color="primary"
                  size="large"
                  onClick={() => handleSearch()}
                  disabled={loading || !inputEmail.trim()}
                  sx={{ flex: 1, py: 1.2 }}
                >
                  {loading ? 'Searching...' : 'Compare Lookups'}
                </Button>
              </Box>
            </Grid>
          </Grid>

          {/* Quick Demo Helper Pills */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Demo shortcuts:
            </Typography>
            <Chip
              icon={<AutoAwesomeIcon fontSize="small" />}
              label="Try Existing Gmail (In DB)"
              size="small"
              onClick={handleLoadSampleExisting}
              disabled={sampleLoading}
              clickable
              color="primary"
              variant="outlined"
            />
            <Chip
              icon={<FlashOnIcon fontSize="small" />}
              label="Try Unregistered Gmail (Not in DB)"
              size="small"
              onClick={handleLoadSampleUnregistered}
              clickable
              color="secondary"
              variant="outlined"
            />
          </Box>
        </Box>

        {/* Side-by-Side Results Display */}
        {(normalResult || bloomResult) && (
          <Box sx={{ mt: 3 }}>
            <Grid container spacing={2}>
              {/* Normal Search Card */}
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: `1px solid ${theme.palette.divider}`,
                    backgroundColor: isDark ? 'rgba(0, 0, 0, 0.2)' : '#f8fafc',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <StorageIcon color="action" fontSize="small" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        Strategy 1: Normal Search
                      </Typography>
                    </Box>
                    <Chip label="100% Database" size="small" variant="outlined" />
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Email Status:
                      </Typography>
                      {normalResult.exists ? (
                        <Chip
                          icon={<CheckCircleIcon />}
                          label="Registered (Found in MySQL)"
                          size="small"
                          color="success"
                        />
                      ) : (
                        <Chip
                          icon={<CancelIcon />}
                          label="Not Found in MySQL"
                          size="small"
                          color="default"
                        />
                      )}
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Execution Latency:
                      </Typography>
                      <Typography variant="body2" className="metric-value" sx={{ fontWeight: 700 }}>
                        {normalResult.executionTime} ms
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Database Queries:
                      </Typography>
                      <Typography variant="body2" className="metric-value" sx={{ fontWeight: 700, color: '#f59e0b' }}>
                        1 MySQL Query
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>

              {/* Bloom Filter Search Card */}
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    border: '1px solid #34d399',
                    backgroundColor: isDark ? 'rgba(5, 150, 105, 0.08)' : 'rgba(5, 150, 105, 0.04)',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <FlashOnIcon sx={{ color: '#059669' }} fontSize="small" />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isDark ? '#34d399' : '#059669' }}>
                        Strategy 2: Bloom Filter Search
                      </Typography>
                    </Box>
                    <Chip
                      label={bloomResult.databaseCalls === 0 ? '⚡ 0 DB Calls (RAM Path)' : 'Verified with MySQL'}
                      size="small"
                      color="secondary"
                    />
                  </Box>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Bloom Evaluation:
                      </Typography>
                      <Chip
                        label={bloomResult.bloomResult}
                        size="small"
                        color={bloomResult.exists ? 'success' : 'info'}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Execution Latency:
                      </Typography>
                      <Typography
                        variant="body2"
                        className="metric-value"
                        sx={{ fontWeight: 700, color: isDark ? '#34d399' : '#059669' }}
                      >
                        {bloomResult.executionTime} ms
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        Database Queries:
                      </Typography>
                      <Typography
                        variant="body2"
                        className="metric-value"
                        sx={{ fontWeight: 700, color: bloomResult.databaseCalls === 0 ? '#10b981' : '#f59e0b' }}
                      >
                        {bloomResult.databaseCalls} MySQL Query {bloomResult.databaseCalls === 0 ? '(Saved!)' : ''}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            </Grid>

            {/* Bottom Demo Takeaway Message */}
            {speedupFactor && (
              <Box
                sx={{
                  mt: 2,
                  p: 1.5,
                  borderRadius: 2,
                  backgroundColor: isDark ? 'rgba(37, 99, 235, 0.1)' : 'rgba(37, 99, 235, 0.06)',
                  border: isDark ? '1px solid rgba(37, 99, 235, 0.2)' : '1px solid rgba(37, 99, 235, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  💡 {bloomResult.databaseCalls === 0
                    ? `Bloom Filter detected this Gmail is nonexistent in RAM (0.02ms) and completely prevented a MySQL disk query.`
                    : `Bloom Filter confirmed probable presence and safely verified the record with MySQL.`}
                </Typography>
                <Chip
                  label={`${speedupFactor}x Speed Advantage`}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 700 }}
                />
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
