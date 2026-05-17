const OpenAI = require('openai')

let openai = null

const getClient = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  }
  return openai
}

// Generate AI summary for a book
exports.generateBookSummary = async (title, author, description) => {
  try {
    const client = getClient()
    if (!client) return null
    
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: `Write a concise 2-3 sentence summary for this book:
Title: ${title}
Author: ${author}
Description: ${description}

Return ONLY the summary, no preamble.`
      }],
      max_tokens: 150,
      temperature: 0.7,
    })
    return response.choices[0]?.message?.content?.trim() || null
  } catch (err) {
    console.error('OpenAI error:', err.message)
    return null
  }
}

// Generate keywords from book content
exports.generateKeywords = async (title, description) => {
  try {
    const client = getClient()
    if (!client) return []
    
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: `Extract 5-8 relevant keywords from this book. Return ONLY a comma-separated list.
Title: ${title}
Description: ${description}`
      }],
      max_tokens: 60,
      temperature: 0.5,
    })
    const text = response.choices[0]?.message?.content?.trim() || ''
    return text.split(',').map(k => k.trim()).filter(Boolean)
  } catch {
    return []
  }
}

// AI book recommendation reasoning
exports.getRecommendationReason = async (bookTitle, userInterests) => {
  try {
    const client = getClient()
    if (!client) return 'Recommended based on your reading history'
    
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{
        role: 'user',
        content: `In one sentence, explain why someone interested in ${userInterests.join(', ')} would enjoy "${bookTitle}".`
      }],
      max_tokens: 60,
      temperature: 0.7,
    })
    return response.choices[0]?.message?.content?.trim() || 'Recommended for you'
  } catch {
    return 'Recommended based on your reading history'
  }
}
