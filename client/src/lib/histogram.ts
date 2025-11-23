export function computeHistogram(imageData: ImageData) {
  const data = imageData.data
  const length = data.length
  const histogram = new Array(256).fill(0)
  let sum = 0
  let pixelCount = 0

  // Compute grayscale histogram
  for (let i = 0; i < length; i += 4) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    // Convert to grayscale using luminance formula
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
    histogram[gray]++
    sum += gray
    pixelCount++
  }

  // Calculate mean
  const mean = sum / pixelCount

  // Calculate standard deviation
  let variance = 0
  for (let i = 0; i < histogram.length; i++) {
    variance += histogram[i] * Math.pow(i - mean, 2)
  }
  const stdDev = Math.sqrt(variance / pixelCount)

  return {
    histogram,
    mean,
    stdDev,
    min: histogram.findIndex(val => val > 0),
    max: histogram.length - 1 - [...histogram].reverse().findIndex(val => val > 0)
  }
}

