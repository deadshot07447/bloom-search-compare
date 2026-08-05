import React from 'react'
import { Button } from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'

export default function BenchmarkExport({ benchmarkData }) {
  if (!benchmarkData) return null

  const handleDownloadCsv = () => {
    const rows = [
      ['Bloom Filter Performance Benchmark Report'],
      ['Timestamp', new Date().toISOString()],
      ['Dataset Size', benchmarkData.datasetSize],
      ['Iterations', benchmarkData.iterations],
      ['Existing Ratio (%)', benchmarkData.existingRatio],
      ['Bloom Filter Memory', benchmarkData.memoryUsage],
      [],
      ['Metric', 'Normal Search (MySQL)', 'Bloom Filter Search', 'Unit / Improvement'],
      ['Total Execution Time', benchmarkData.normal.totalMs, benchmarkData.bloom.totalMs, `${benchmarkData.bloom.speedImprovement}% Faster`],
      ['Avg Lookup Latency (ms)', benchmarkData.normal.avgMilliseconds, benchmarkData.bloom.avgMilliseconds, 'ms'],
      ['Avg Lookup Latency (µs)', benchmarkData.normal.avgMicroseconds, benchmarkData.bloom.avgMicroseconds, 'µs'],
      ['Database Queries Executed', benchmarkData.normal.dbCalls, benchmarkData.bloom.dbCalls, `${benchmarkData.bloom.avoidedQueries} queries avoided`],
      ['Bloom Filter Hits', 'N/A', benchmarkData.bloom.bloomHits, 'hits'],
      ['Bloom Filter Misses', 'N/A', benchmarkData.bloom.bloomMisses, 'misses (0 DB hits)'],
      ['False Positives', 'N/A', benchmarkData.bloom.falsePositives, `${benchmarkData.bloom.falsePositiveRate}% rate`],
      ['Speed Improvement', '0%', `${benchmarkData.bloom.speedImprovement}%`, 'percentage'],
    ]

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      rows.map((row) => row.map((val) => `"${val}"`).join(',')).join('\n')

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `bloom_filter_benchmark_${Date.now()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <Button
      variant="outlined"
      color="secondary"
      size="small"
      startIcon={<DownloadIcon />}
      onClick={handleDownloadCsv}
      sx={{ borderRadius: 8 }}
    >
      Export CSV
    </Button>
  )
}
