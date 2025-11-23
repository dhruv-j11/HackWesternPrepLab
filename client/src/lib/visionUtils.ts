// Vision utilities for image processing

export function imageDataToCanvas(imageData: ImageData, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  canvas.width = imageData.width
  canvas.height = imageData.height
  ctx.putImageData(imageData, 0, 0)
  return canvas
}

export function canvasToImageData(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get 2d context')
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

export function videoToImageData(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get 2d context')
  canvas.width = video.videoWidth || video.width
  canvas.height = video.videoHeight || video.height
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

