import OpenAI from 'openai'

let client = null
function getClient() {
  if (client) return client
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey || apiKey.includes('your_')) {
    throw new Error('DeepSeek API Key 未配置，请检查 .env')
  }
  client = new OpenAI({
    apiKey,
    baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  })
  return client
}

export async function summarize(subtitle, lang = 'auto') {
  const prompt = `下面是一段视频的字幕（语言：${lang}）。请你帮我做一份中文总结，包含：

1. **核心观点**：用一句话概括视频在讲什么
2. **关键要点**：3-6 条带项目符号的要点
3. **谁适合看**：1 句话说说目标人群

要求：直接输出 Markdown 格式，不要任何客套话。

---
字幕：
${subtitle.slice(0, 12000)}
---`

  const c = getClient()
  const completion = await c.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: '你是一个简洁、犀利的视频总结助手，会用中文输出 Markdown。' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 1200,
  })
  return completion.choices[0]?.message?.content?.trim() || ''
}

export async function translate(subtitle, sourceLang, targetLang = 'zh') {
  const langName = {
    zh: '简体中文', en: '英文', ja: '日文', ko: '韩文',
  }[targetLang] || targetLang

  const prompt = `请把下面的字幕翻译成${langName}。要求：

- 保持原文的换行和段落
- 翻译要自然、口语化，不要直译
- 不要添加任何解释或注释，只输出翻译结果

---
${subtitle.slice(0, 12000)}
---`

  const c = getClient()
  const completion = await c.chat.completions.create({
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: `你是一个专业的字幕翻译，目标语言：${langName}。` },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  })
  return completion.choices[0]?.message?.content?.trim() || ''
}
