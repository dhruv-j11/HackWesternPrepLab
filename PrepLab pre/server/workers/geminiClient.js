// Gemini (Composer 1) client for preset generation and feedback

export async function generatePresetContent(preset, apiKey) {
  const prompt = `You are InterviewPrep assistant. The user chose preset: ${preset}. Return a JSON with:
{
  "warmup_script": [ "text step 1", "text step 2", ... ],
  "vocal_exercises": [ "phrase1", "phrase2" ],
  "lighting_tips": [ "..." ],
  "noise_tips": [ "..." ],
  "confidence_script": "one-sentence pep talk"
}

Constraints: concise steps, 3-6 warmup prompts, each < 30 words.`

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    })

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`)
    }

    const data = await response.json()
    const text = data.candidates[0].content.parts[0].text
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    return null
  } catch (error) {
    console.error('Gemini API error:', error)
    return null
  }
}

export async function generatePracticeFeedback(transcript, metrics, apiKey) {
  const prompt = `You are an interview coach. Input: transcript="${transcript}", filler_count=${metrics.fillerCount}, wpm=${metrics.wpm}, pauses_count=${metrics.pauses}

Return JSON:
{
  "strengths": ["..."],
  "improvements": ["..."],
  "confidencePhrase": "..."
}

Keep response minimal, return valid JSON only.`

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    })

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`)
    }

    const data = await response.json()
    const text = data.candidates[0].content.parts[0].text
    
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0])
    }

    return null
  } catch (error) {
    console.error('Gemini API error:', error)
    return null
  }
}

