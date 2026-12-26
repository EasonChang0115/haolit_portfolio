import type { MetadataRoute } from 'next'
import { absoluteUrl } from '../lib/site'

/**
 * 搜尋、AI 搜尋、模型訓練與使用者觸發的爬蟲都允許。代號依各家官方文件（2026-12-26 查證）：
 * OpenAI https://developers.openai.com/api/docs/bots
 * Anthropic https://support.claude.com/en/articles/8896518
 * Perplexity https://docs.perplexity.ai/guides/bots
 * Google https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
 * 搜尋結果頁用 noindex，不在這裡擋，爬蟲要讀得到頁面才看得到 noindex。
 */
const BOTS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'GPTBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      { userAgent: BOTS, allow: '/' },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
