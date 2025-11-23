// Cloudflare Worker main entry point

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname
    const method = request.method

    // CORS headers
    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }

    if (method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders })
    }

    try {
      // Route handling
      if (path === '/api/session/start' && method === 'POST') {
        return handleSessionStart(request, env, corsHeaders)
      }

      if (path === '/api/classify-noise' && method === 'POST') {
        return handleClassifyNoise(request, env, corsHeaders)
      }

      if (path === '/api/request-tts' && method === 'POST') {
        return handleRequestTTS(request, env, corsHeaders)
      }

      if (path === '/api/send-report' && method === 'POST') {
        return handleSendReport(request, env, corsHeaders)
      }

      if (path === '/api/session/finish' && method === 'POST') {
        return handleSessionFinish(request, env, corsHeaders)
      }

      return new Response('Not Found', { status: 404, headers: corsHeaders })
    } catch (error) {
      console.error('Worker error:', error)
      return new Response(
        JSON.stringify({ error: error.message }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
  },
}

async function handleSessionStart(request, env, corsHeaders) {
  const body = await request.json()
  const { preset, userEmail, meta } = body

  // Generate session ID
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

  // Store session metadata
  const sessionData = {
    sessionId,
    preset: preset || 'behavioral',
    userEmail,
    meta: meta || {},
    createdAt: new Date().toISOString(),
    status: 'active'
  }

  // Store in KV (if available)
  if (env.KV_STORE) {
    await env.KV_STORE.put(`session:${sessionId}`, JSON.stringify(sessionData), {
      expirationTtl: 7 * 24 * 60 * 60 // 7 days
    })
  }

  return new Response(
    JSON.stringify({
      sessionId,
      warmupUrls: [], // Will be populated with TTS URLs
      preset
    }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function handleClassifyNoise(request, env, corsHeaders) {
  const formData = await request.formData()
  const audioFile = formData.get('audio')

  if (!audioFile) {
    return new Response(
      JSON.stringify({ error: 'No audio file provided' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Simplified noise classification
  // In production, you'd use a proper ML model or external service
  const classification = classifyNoiseSimple(audioFile)

  return new Response(
    JSON.stringify(classification),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

function classifyNoiseSimple(audioFile) {
  // Placeholder - in real implementation, analyze audio frequency data
  // For now, return a simple classification
  const labels = ['quiet', 'fan', 'traffic', 'music', 'speech', 'echo']
  const randomLabel = labels[Math.floor(Math.random() * labels.length)]
  
  return {
    label: randomLabel,
    confidence: 0.6 + Math.random() * 0.3
  }
}

// Removed handleUploadPractice - practice/transcript features removed per refactor requirements

async function handleRequestTTS(request, env, corsHeaders) {
  const body = await request.json()
  const { text, voice = 'default', style = 'default' } = body

  if (!text) {
    return new Response(
      JSON.stringify({ error: 'No text provided' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Generate cache key (SHA256 hash of text+voice+style)
  const cacheKey = await generateCacheKey(text, voice, style)
  
  // Check R2 cache first
  if (env.R2_BUCKET) {
    try {
      const cached = await env.R2_BUCKET.get(`tts/${cacheKey}.mp3`)
      if (cached) {
        // Return cached URL
        return new Response(
          JSON.stringify({ url: `/audio/tts/${cacheKey}.mp3`, cached: true }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        )
      }
    } catch (error) {
      console.warn('R2 cache check failed:', error)
    }
  }

  // Not in cache, request from ElevenLabs
  const ttsResult = await requestElevenLabsTTS(text, voice, style, cacheKey, env)

  if (!ttsResult || !ttsResult.url) {
    // Fallback - return null so client uses browser TTS
    return new Response(
      JSON.stringify({ url: null, fallback: true }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }

  return new Response(
    JSON.stringify({ url: ttsResult.url, cached: false }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function generateCacheKey(text, voice, style) {
  // Generate SHA256 hash of text+voice+style for cache key
  const data = `${text}|${voice}|${style}`
  const encoder = new TextEncoder()
  const dataBuffer = encoder.encode(data)
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

async function requestElevenLabsTTS(text, voice, style, cacheKey, env) {
  const ELEVENLABS_KEY = env.ELEVENLABS_KEY
  const VOICE_ID = env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM' // Default voice

  if (!ELEVENLABS_KEY) {
    // Fallback: return null, client will use Web Speech API
    return null
  }

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
      method: 'POST',
      headers: {
        'xi-api-key': ELEVENLABS_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75
        }
      })
    })

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.status}`)
    }

    const audioBlob = await response.arrayBuffer()

    // Store in R2 with cache key
    if (env.R2_BUCKET && cacheKey) {
      await env.R2_BUCKET.put(`tts/${cacheKey}.mp3`, audioBlob)
      // In production, return CDN URL
      return { url: `/audio/tts/${cacheKey}.mp3` }
    }

    // Fallback: return data URL (not ideal for large files)
    return { url: `data:audio/mpeg;base64,${btoa(String.fromCharCode(...new Uint8Array(audioBlob)))}` }
  } catch (error) {
    console.error('ElevenLabs TTS error:', error)
    return null
  }
}

async function handleSessionFinish(request, env, corsHeaders) {
  const body = await request.json()
  const { sessionId, storeReport, email } = body

  if (!sessionId) {
    return new Response(
      JSON.stringify({ error: 'Session ID required' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Generate report
  const report = await generateReport(sessionId, env)

  // Send email if requested
  if (email && env.SENDGRID_KEY && storeReport) {
    await sendReportEmail(email, report, env)
  }

  return new Response(
    JSON.stringify({ ok: true, reportUrl: report.url }),
    {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    }
  )
}

async function generateReport(sessionId, env) {
  // Fetch session data from KV
  let sessionData = null
  if (env.KV_STORE) {
    const data = await env.KV_STORE.get(`session:${sessionId}`)
    if (data) {
      sessionData = JSON.parse(data)
    }
  }

  // Generate HTML report (simplified)
  const reportHtml = `
    <!DOCTYPE html>
    <html>
    <head><title>Pre-Interview Report</title></head>
    <body>
      <h1>Pre-Interview Report</h1>
      <p>Session ID: ${sessionId}</p>
      <p>Generated: ${new Date().toISOString()}</p>
    </body>
    </html>
  `

  // Store report in R2
  let reportUrl = null
  if (env.R2_BUCKET) {
    const reportKey = `reports/${sessionId}.html`
    await env.R2_BUCKET.put(reportKey, reportHtml)
    reportUrl = `/reports/${reportKey}`
  }

  return { url: reportUrl, html: reportHtml }
}

async function handleSendReport(request, env, corsHeaders) {
  const body = await request.json()
  const { sessionId, reportHtml, toEmail } = body

  if (!sessionId || !reportHtml || !toEmail) {
    return new Response(
      JSON.stringify({ error: 'Missing required fields: sessionId, reportHtml, toEmail' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  const SENDGRID_API_KEY = env.SENDGRID_KEY || env.SENDGRID_API_KEY
  
  if (!SENDGRID_API_KEY) {
    return new Response(
      JSON.stringify({ error: 'SendGrid API key not configured' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  try {
    // Store report in R2 first
    let reportUrl = null
    if (env.R2_BUCKET) {
      const reportKey = `reports/${sessionId}-${Date.now()}.html`
      await env.R2_BUCKET.put(reportKey, reportHtml)
      reportUrl = `/reports/${reportKey}` // In production, use CDN URL
    }

    // Send email via SendGrid
    const emailResult = await sendReportEmail(toEmail, reportHtml, reportUrl, SENDGRID_API_KEY)

    return new Response(
      JSON.stringify({ ok: true, reportUrl, emailSent: emailResult.success }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  } catch (error) {
    console.error('Send report error:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
}

async function sendReportEmail(email, reportHtml, reportUrl, sendgridKey) {
  try {
    const fromEmail = process.env.SENDGRID_FROM_EMAIL || 'noreply@interviewprep.com'
    
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${sendgridKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        personalizations: [{
          to: [{ email }]
        }],
        from: { email: fromEmail },
        subject: 'Your Pre-Interview Report',
        content: [{
          type: 'text/html',
          value: reportHtml + (reportUrl ? `<p><a href="${reportUrl}">Download report</a></p>` : '')
        }]
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`SendGrid API error: ${response.status} - ${errorText}`)
    }

    return { success: true }
  } catch (error) {
    console.error('SendGrid error:', error)
    return { success: false, error: error.message }
  }
}

