import React, { useState, useEffect, useMemo } from 'react'
import {
  ThemeProvider,
  CssBaseline,
  Box,
  Container,
  Snackbar,
  Alert,
  Typography,
  Paper,
} from '@mui/material'
import { getCustomTheme } from './theme'
import Header from './components/Header'
import StatsCards from './components/StatsCards'
import SearchPanel from './components/SearchPanel'
import BenchmarkPanel from './components/BenchmarkPanel'
import ChartsPanel from './components/ChartsPanel'
import DatasetGenerator from './components/DatasetGenerator'
import { bloomApi } from './services/api'

export default function App() {
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('bloom_theme_mode') || 'light'
  })

  const theme = useMemo(() => getCustomTheme(mode), [mode])

  const toggleColorMode = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      localStorage.setItem('bloom_theme_mode', next)
      return next
    })
  }

  const [stats, setStats] = useState(null)
  const [loadingStats, setLoadingStats] = useState(true)
  const [isReloading, setIsReloading] = useState(false)
  const [benchmarkData, setBenchmarkData] = useState(null)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'info' })

  const showToast = (message, severity = 'info') => {
    setToast({ open: true, message, severity })
  }

  const handleCloseToast = () => {
    setToast((prev) => ({ ...prev, open: false }))
  }

  const fetchStats = async () => {
    try {
      setLoadingStats(true)
      const data = await bloomApi.getStats()
      setStats(data)
    } catch (err) {
      console.error('Failed to fetch stats:', err)
    } finally {
      setLoadingStats(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 15000)
    return () => clearInterval(interval)
  }, [])

  const handleReloadBloom = async () => {
    try {
      setIsReloading(true)
      const updatedStats = await bloomApi.reload()
      setStats(updatedStats)
      showToast('Bloom Filter synchronized with MySQL.', 'success')
    } catch (err) {
      console.error('Failed to reload Bloom Filter:', err)
      showToast('Failed to sync Bloom Filter.', 'error')
    } finally {
      setIsReloading(false)
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'background.default' }}>
        {/* Navigation Bar */}
        <Header
          mode={mode}
          toggleColorMode={toggleColorMode}
          onReloadBloom={handleReloadBloom}
          isReloading={isReloading}
          stats={stats}
        />

        {/* Main Content */}
        <Container maxWidth="lg" sx={{ py: 3, flex: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Quick Demo Concept Banner */}
            <Paper
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                backgroundColor: mode === 'dark' ? 'rgba(37, 99, 235, 0.08)' : 'rgba(37, 99, 235, 0.04)',
                border: mode === 'dark' ? '1px solid rgba(37, 99, 235, 0.2)' : '1px solid rgba(37, 99, 235, 0.15)',
              }}
            >
              <Typography variant="body2" sx={{ color: 'text.primary', lineHeight: 1.6 }}>
                💡 <strong>How This Demo Works:</strong> Normal Search always performs a MySQL query (<strong>~5–15 ms</strong>).
                The Bloom Filter tests 7 hash bits in RAM (<strong>~0.02 ms</strong>). When an email does not exist, the Bloom Filter
                returns <em>False</em> immediately and <strong>completely bypasses the MySQL database (0 DB calls)</strong>.
              </Typography>
            </Paper>

            {/* 1. Key Statistics */}
            <StatsCards stats={stats} loading={loadingStats} />

            {/* 2. Interactive Single Search Simulator */}
            <SearchPanel onSearchCompleted={fetchStats} />

            {/* 3. High-Volume Search Benchmark Engine */}
            <BenchmarkPanel
              onBenchmarkCompleted={fetchStats}
              benchmarkData={benchmarkData}
              setBenchmarkData={setBenchmarkData}
            />

            {/* 4. Visual Comparison Charts */}
            <ChartsPanel benchmarkData={benchmarkData} />

            {/* 5. Dataset Seeder */}
            <DatasetGenerator
              onDatasetUpdated={fetchStats}
              currentCount={stats?.datasetSize || 0}
            />
          </Box>
        </Container>

        {/* Clean Footer */}
        <Box
          component="footer"
          sx={{
            py: 2.5,
            textAlign: 'center',
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor: 'background.paper',
            mt: 4,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Bloom Filter Email Lookup Simulator • Java 17/22, Spring Boot 3, MySQL 8, React & Material UI
          </Typography>
        </Box>

        {/* Notification Toast */}
        <Snackbar
          open={toast.open}
          autoHideDuration={3500}
          onClose={handleCloseToast}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={handleCloseToast} severity={toast.severity} sx={{ width: '100%' }}>
            {toast.message}
          </Alert>
        </Snackbar>
      </Box>
    </ThemeProvider>
  )
}
