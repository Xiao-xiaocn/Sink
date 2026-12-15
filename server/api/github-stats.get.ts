import type { H3Event } from 'h3'
import { setHeader } from 'h3'

const GITHUB_URL_PREFIX = 'https://github.com/'
// Versioned so stale fallback values from older implementations are ignored.
const CACHE_KEY = 'stats:github:v2'
const CACHE_TTL_SECONDS = 1800
const ERROR_CACHE_TTL_SECONDS = 300
const REQUEST_TIMEOUT_MS = 5000

interface GithubStats {
  stars: number
  forks: number
}

const EMPTY_STATS: GithubStats = { stars: 0, forks: 0 }

async function fetchFromGithubApi(event: H3Event, repo: string): Promise<GithubStats | null> {
  const { githubToken } = useRuntimeConfig(event)
  const headers: Record<string, string> = {
    'accept': 'application/vnd.github+json',
    'user-agent': 'sink-github-stats',
  }

  if (githubToken)
    headers.authorization = `Bearer ${githubToken}`

  try {
    const data = await $fetch<{ stargazers_count?: number, forks_count?: number }>(
      `https://api.github.com/repos/${repo}`,
      { headers, timeout: REQUEST_TIMEOUT_MS },
    )

    return {
      stars: data.stargazers_count ?? 0,
      forks: data.forks_count ?? 0,
    }
  }
  catch (error) {
    console.warn('[github-stats] GitHub API request failed', error instanceof Error ? error.message : error)
    return null
  }
}

// Public GitHub proxy with its own caching, used when the anonymous API is rate limited.
async function fetchFromUngh(repo: string): Promise<GithubStats | null> {
  try {
    const data = await $fetch<{ repo?: { stars?: number, forks?: number } }>(
      `https://ungh.cc/repos/${repo}`,
      { timeout: REQUEST_TIMEOUT_MS },
    )

    if (typeof data.repo?.stars !== 'number')
      return null

    return {
      stars: data.repo.stars,
      forks: data.repo.forks ?? 0,
    }
  }
  catch (error) {
    console.warn('[github-stats] ungh.cc request failed', error instanceof Error ? error.message : error)
    return null
  }
}

async function resolveStats(event: H3Event, repo: string): Promise<GithubStats | null> {
  const { githubToken } = useRuntimeConfig(event)

  // An authenticated GitHub API request has a much higher quota, so prefer it when configured.
  if (githubToken)
    return await fetchFromGithubApi(event, repo) ?? await fetchFromUngh(repo)

  return await fetchFromUngh(repo) ?? await fetchFromGithubApi(event, repo)
}

export default eventHandler(async (event) => {
  const { github } = useAppConfig()
  const repo = github.replace(GITHUB_URL_PREFIX, '').replace(/^\/+|\/+$/g, '')
  const kv = event.context.cloudflare?.env.KV

  setHeader(event, 'cache-control', 'public, max-age=300')

  if (kv) {
    const cached = await kv.get<GithubStats>(CACHE_KEY, 'json')
    if (cached && typeof cached.stars === 'number')
      return cached
  }

  const stats = await resolveStats(event, repo)
  const result = stats ?? EMPTY_STATS

  if (kv) {
    // Cache failures briefly so rate limits or outages do not get hammered by every visitor.
    await kv.put(CACHE_KEY, JSON.stringify(result), {
      expirationTtl: stats ? CACHE_TTL_SECONDS : ERROR_CACHE_TTL_SECONDS,
    })
  }

  return result
})
