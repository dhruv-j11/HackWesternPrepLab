#!/usr/bin/env node
/**
 * Test noise classification endpoint
 * Usage: node tests/noise_test.js [audio_file.wav]
 */

const fs = require('fs')
const path = require('path')

const API_URL = process.env.VITE_API_URL || 'http://localhost:8787'

async function testNoiseClassification(audioFile) {
  if (!audioFile) {
    console.error('Usage: node tests/noise_test.js [audio_file.wav]')
    console.error('Or provide audio file path as argument')
    process.exit(1)
  }

  if (!fs.existsSync(audioFile)) {
    console.error(`Audio file not found: ${audioFile}`)
    process.exit(1)
  }

  const formData = new FormData()
  const audioBlob = fs.readFileSync(audioFile)
  const file = new File([audioBlob], path.basename(audioFile), { type: 'audio/wav' })
  formData.append('audio', file)

  try {
    const response = await fetch(`${API_URL}/api/classify-noise`, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`)
    }

    const result = await response.json()
    console.log('Noise Classification Result:')
    console.log(JSON.stringify(result, null, 2))
  } catch (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }
}

// For Node.js, we need to use form-data package or create FormData manually
// This is a simplified version - in production, use form-data package
if (require.main === module) {
  const audioFile = process.argv[2]
  testNoiseClassification(audioFile)
}

module.exports = { testNoiseClassification }

