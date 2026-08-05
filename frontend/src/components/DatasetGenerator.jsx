import React, { useState } from 'react'
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  LinearProgress,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { datasetApi } from '../services/api'

export default function DatasetGenerator({ onDatasetUpdated, currentCount }) {
  const [generating, setGenerating] = useState(false)
  const [activeLabel, setActiveLabel] = useState(null)
  const [statusMessage, setStatusMessage] = useState(null)
  const [errorMessage, setErrorMessage] = useState(null)
  const [openClearDialog, setOpenClearDialog] = useState(false)

  const presets = [
    { label: '+10K Gmails', count: 10000 },
    { label: '+50K Gmails', count: 50000 },
    { label: '+100K Gmails', count: 100000 },
    { label: '+500K Gmails', count: 500000 },
    { label: '+1M Gmails', count: 1000000 },
  ]

  const handleGenerate = async (count, label) => {
    setGenerating(true)
    setActiveLabel(label)
    setStatusMessage(null)
    setErrorMessage(null)
    try {
      const res = await datasetApi.generate(count)
      setStatusMessage(res.message)
      if (onDatasetUpdated) onDatasetUpdated()
    } catch (err) {
      console.error('Generation failed:', err)
      setErrorMessage(err.response?.data?.message || 'Failed to generate dataset.')
    } finally {
      setGenerating(false)
      setActiveLabel(null)
    }
  }

  const handleClearDataset = async () => {
    setOpenClearDialog(false)
    setGenerating(true)
    setStatusMessage(null)
    setErrorMessage(null)
    try {
      const res = await datasetApi.clear()
      setStatusMessage(res.message)
      if (onDatasetUpdated) onDatasetUpdated()
    } catch (err) {
      console.error('Clear failed:', err)
      setErrorMessage('Failed to clear dataset.')
    } finally {
      setGenerating(false)
    }
  }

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
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Dataset Manager
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Seed unique @gmail.com addresses into MySQL and synchronize the Bloom Filter
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={`Database Count: ${Number(currentCount || 0).toLocaleString()} @gmail.com`}
              color="primary"
              variant="outlined"
              size="small"
            />
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setOpenClearDialog(true)}
              disabled={generating || !currentCount}
            >
              Clear Database
            </Button>
          </Box>
        </Box>

        {/* Preset Buttons Grid */}
        <Grid container spacing={1.5}>
          {presets.map((preset, idx) => (
            <Grid item xs={6} sm={4} md={2.4} key={idx}>
              <Button
                fullWidth
                variant="outlined"
                color="inherit"
                size="medium"
                startIcon={<AddIcon />}
                onClick={() => handleGenerate(preset.count, preset.label)}
                disabled={generating}
                sx={{ py: 1, fontWeight: 600 }}
              >
                {preset.label}
              </Button>
            </Grid>
          ))}
        </Grid>

        {generating && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Inserting & indexing {activeLabel}...
            </Typography>
            <LinearProgress sx={{ height: 6, borderRadius: 3 }} />
          </Box>
        )}

        {statusMessage && (
          <Alert severity="success" onClose={() => setStatusMessage(null)} sx={{ mt: 2 }}>
            {statusMessage}
          </Alert>
        )}

        {errorMessage && (
          <Alert severity="error" onClose={() => setErrorMessage(null)} sx={{ mt: 2 }}>
            {errorMessage}
          </Alert>
        )}

        {/* Confirmation Modal */}
        <Dialog open={openClearDialog} onClose={() => setOpenClearDialog(false)}>
          <DialogTitle sx={{ fontWeight: 700 }}>Clear All Email Records?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              This will truncate the MySQL <code>emails</code> table and reset the Bloom Filter bit array.
            </DialogContentText>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setOpenClearDialog(false)} color="inherit">
              Cancel
            </Button>
            <Button onClick={handleClearDataset} color="error" variant="contained">
              Yes, Clear All
            </Button>
          </DialogActions>
        </Dialog>
      </CardContent>
    </Card>
  )
}
