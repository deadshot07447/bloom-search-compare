import React, { useState } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Box,
  Slider,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme,
} from '@mui/material'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import AssessmentIcon from '@mui/icons-material/Assessment'
import BenchmarkExport from './BenchmarkExport'
import { benchmarkApi } from '../services/api'

export default function BenchmarkPanel({ onBenchmarkCompleted, benchmarkData, setBenchmarkData }) {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  const [iterations, setIterations] = useState(10000)
  const [existingRatio, setExistingRatio] = useState(20)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  const handleRunBenchmark = async () => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const data = await benchmarkApi.runBenchmark(iterations, existingRatio)
      setBenchmarkData(data)
      if (onBenchmarkCompleted) onBenchmarkCompleted(data)
    } catch (err) {
      console.error('Benchmark execution failed:', err)
      setErrorMsg(err.response?.data?.message || 'Benchmark execution failed. Ensure backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const marks = [
    { value: 0, label: '0% (All Misses)' },
    { value: 20, label: '20% Existing' },
    { value: 50, label: '50%' },
    { value: 80, label: '80%' },
    { value: 100, label: '100% Hits' },
  ]

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1.5,
            mb: 2.5,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              High-Volume Search Benchmark
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Simulate thousands of lookups with realistic existing vs unregistered Gmail query ratios
            </Typography>
          </Box>

          {benchmarkData && <BenchmarkExport benchmarkData={benchmarkData} />}
        </Box>

        {/* Controls Grid */}
        <Grid container spacing={2.5} alignItems="center" sx={{ mb: 3 }}>
          <Grid item xs={12} sm={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Iterations</InputLabel>
              <Select
                value={iterations}
                label="Iterations"
                onChange={(e) => setIterations(Number(e.target.value))}
                disabled={loading}
              >
                <MenuItem value={1000}>1,000 Lookups</MenuItem>
                <MenuItem value={5000}>5,000 Lookups</MenuItem>
                <MenuItem value={10000}>10,000 Lookups</MenuItem>
                <MenuItem value={25000}>25,000 Lookups</MenuItem>
                <MenuItem value={50000}>50,000 Lookups</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, display: 'block', mb: 0.5 }}>
              Existing Query Ratio: <strong>{existingRatio}%</strong> ({Math.round(iterations * existingRatio / 100).toLocaleString()} existing / {Math.round(iterations * (100 - existingRatio) / 100).toLocaleString()} unregistered)
            </Typography>
            <Slider
              value={existingRatio}
              onChange={(e, val) => setExistingRatio(val)}
              min={0}
              max={100}
              step={5}
              marks={marks}
              valueLabelDisplay="auto"
              disabled={loading}
            />
          </Grid>

          <Grid item xs={12} sm={3}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              size="large"
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <PlayArrowIcon />}
              onClick={handleRunBenchmark}
              disabled={loading}
              sx={{ py: 1.1 }}
            >
              {loading ? 'Simulating...' : 'Run Benchmark'}
            </Button>
          </Grid>
        </Grid>

        {errorMsg && (
          <Box sx={{ mb: 2 }}>
            <Typography color="error" variant="body2">{errorMsg}</Typography>
          </Box>
        )}

        {/* Clean Results Table */}
        {benchmarkData && (
          <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Metric</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>Normal Search (MySQL)</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#2563eb' }}>Bloom Filter Search</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, color: '#059669' }}>Advantage / Savings</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow hover>
                  <TableCell sx={{ fontWeight: 500 }}>Total Execution Time</TableCell>
                  <TableCell align="right" className="metric-value" sx={{ color: '#ef4444' }}>
                    {benchmarkData.normal.totalMs.toLocaleString()} ms
                  </TableCell>
                  <TableCell align="right" className="metric-value" sx={{ color: '#059669', fontWeight: 700 }}>
                    {benchmarkData.bloom.totalMs.toLocaleString()} ms
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${benchmarkData.bloom.speedImprovement}% Faster`}
                      color="success"
                      size="small"
                    />
                  </TableCell>
                </TableRow>

                <TableRow hover>
                  <TableCell sx={{ fontWeight: 500 }}>Average Query Latency</TableCell>
                  <TableCell align="right" className="metric-value">
                    {benchmarkData.normal.avgMicroseconds} µs ({benchmarkData.normal.avgMilliseconds} ms)
                  </TableCell>
                  <TableCell align="right" className="metric-value" sx={{ color: '#2563eb', fontWeight: 700 }}>
                    {benchmarkData.bloom.avgMicroseconds} µs ({benchmarkData.bloom.avgMilliseconds} ms)
                  </TableCell>
                  <TableCell align="right" className="metric-value" sx={{ color: '#059669' }}>
                    {(benchmarkData.normal.avgMicroseconds - benchmarkData.bloom.avgMicroseconds).toFixed(1)} µs saved/op
                  </TableCell>
                </TableRow>

                <TableRow hover>
                  <TableCell sx={{ fontWeight: 500 }}>Database Queries Made</TableCell>
                  <TableCell align="right" className="metric-value">
                    {benchmarkData.normal.dbCalls.toLocaleString()} (100%)
                  </TableCell>
                  <TableCell align="right" className="metric-value">
                    {benchmarkData.bloom.dbCalls.toLocaleString()} ({((benchmarkData.bloom.dbCalls / benchmarkData.iterations) * 100).toFixed(1)}%)
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={`${benchmarkData.bloom.avoidedQueries.toLocaleString()} Queries Avoided`}
                      color="primary"
                      size="small"
                    />
                  </TableCell>
                </TableRow>

                <TableRow hover>
                  <TableCell sx={{ fontWeight: 500 }}>False Positives Observed</TableCell>
                  <TableCell align="right" color="text.secondary">0 (N/A)</TableCell>
                  <TableCell align="right" className="metric-value">
                    {benchmarkData.bloom.falsePositives} ({benchmarkData.bloom.falsePositiveRate}%)
                  </TableCell>
                  <TableCell align="right">
                    <Chip
                      label={benchmarkData.bloom.falsePositives === 0 ? '0 False Positives' : `${benchmarkData.bloom.falsePositives} safe DB fallbacks`}
                      size="small"
                      color={benchmarkData.bloom.falsePositives === 0 ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  )
}
