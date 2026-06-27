// Meta Graph API client — publishes to a Facebook Page and the linked Instagram
// Business account, and reads back post/media insights.
//
// Required env vars (see .env.example):
//   META_ACCESS_TOKEN   Page access token with pages_manage_posts + pages_read_engagement
//                       (and instagram_basic + instagram_content_publish + instagram_manage_insights for IG)
//   META_PAGE_ID        numeric Facebook Page id
//   META_IG_USER_ID     (optional) Instagram Business account id linked to the Page
//   META_GRAPH_VERSION  (optional) defaults to v21.0
//
// Server-only. Never import this from a Client Component.

const GRAPH_VERSION = process.env.META_GRAPH_VERSION || 'v21.0'
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`

export interface MetaConfig {
  token: string
  pageId: string
  igUserId: string | null
}

/** Returns null when the integration is not configured, so the UI can show a
 *  "connect Facebook" state instead of crashing. */
export function getMetaConfig(): MetaConfig | null {
  const token = process.env.META_ACCESS_TOKEN
  const pageId = process.env.META_PAGE_ID
  if (!token || !pageId) return null
  return { token, pageId, igUserId: process.env.META_IG_USER_ID || null }
}

export function isInstagramEnabled(cfg: MetaConfig): boolean {
  return Boolean(cfg.igUserId)
}

type GraphError = { error?: { message?: string; type?: string; code?: number } }
type InsightDatum = { name: string; values?: { value: number }[] }

async function graphGet<T = Record<string, unknown>>(path: string, params: Record<string, string>, token: string): Promise<T & GraphError> {
  const qs = new URLSearchParams({ ...params, access_token: token }).toString()
  const res = await fetch(`${GRAPH}/${path}?${qs}`, { cache: 'no-store' })
  return res.json()
}

async function graphPost<T = Record<string, unknown>>(path: string, params: Record<string, string>, token: string): Promise<T & GraphError> {
  const body = new URLSearchParams({ ...params, access_token: token })
  const res = await fetch(`${GRAPH}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    cache: 'no-store',
  })
  return res.json()
}

// ─────────────────────────── Publishing ───────────────────────────

export interface PublishResult {
  platform: 'facebook' | 'instagram'
  ok: boolean
  id?: string
  permalink?: string | null
  error?: string
}

/** Publishes a photo to the Facebook Page. Returns the post id used for insights. */
export async function publishToFacebook(cfg: MetaConfig, imageUrl: string, caption: string): Promise<PublishResult> {
  const data = await graphPost<{ id?: string; post_id?: string }>(
    `${cfg.pageId}/photos`,
    { url: imageUrl, caption, published: 'true' },
    cfg.token,
  )
  if (data.error || !(data.post_id || data.id)) {
    return { platform: 'facebook', ok: false, error: data.error?.message || 'Respuesta inesperada de Facebook' }
  }
  const postId = data.post_id || data.id!
  // Best-effort permalink fetch (non-fatal).
  const meta = await graphGet<{ permalink_url?: string }>(postId, { fields: 'permalink_url' }, cfg.token)
  return { platform: 'facebook', ok: true, id: postId, permalink: meta.permalink_url || null }
}

/** Publishes a photo to Instagram (2-step container → publish flow). */
export async function publishToInstagram(cfg: MetaConfig, imageUrl: string, caption: string): Promise<PublishResult> {
  if (!cfg.igUserId) return { platform: 'instagram', ok: false, error: 'IG no configurado' }

  const container = await graphPost<{ id?: string }>(
    `${cfg.igUserId}/media`,
    { image_url: imageUrl, caption },
    cfg.token,
  )
  if (container.error || !container.id) {
    return { platform: 'instagram', ok: false, error: container.error?.message || 'No se pudo crear el contenedor de IG' }
  }

  const published = await graphPost<{ id?: string }>(
    `${cfg.igUserId}/media_publish`,
    { creation_id: container.id },
    cfg.token,
  )
  if (published.error || !published.id) {
    return { platform: 'instagram', ok: false, error: published.error?.message || 'No se pudo publicar en IG' }
  }

  const meta = await graphGet<{ permalink?: string }>(published.id, { fields: 'permalink' }, cfg.token)
  return { platform: 'instagram', ok: true, id: published.id, permalink: meta.permalink || null }
}

// ─────────────────────────── Insights ───────────────────────────

export interface PostMetric {
  platform: 'facebook' | 'instagram'
  impressions: number   // views / total impressions
  reach: number         // unique accounts reached
  reactions: number     // likes + other reactions
  comments: number
  shares: number
  saves: number
  engagement: number    // reactions + comments + shares + saves
  engagementRate: number // engagement / reach (fallback to impressions), 0..1
  permalink: string | null
}

function rate(engagement: number, reach: number, impressions: number): number {
  const base = reach || impressions
  return base > 0 ? engagement / base : 0
}

/** Reads insights for a Facebook Page post. Defensive: never throws, returns zeros on failure. */
export async function getFacebookMetrics(cfg: MetaConfig, postId: string): Promise<PostMetric> {
  const empty: PostMetric = {
    platform: 'facebook', impressions: 0, reach: 0, reactions: 0, comments: 0,
    shares: 0, saves: 0, engagement: 0, engagementRate: 0, permalink: null,
  }

  // Reliable counts from the post node itself.
  const node = await graphGet<{
    permalink_url?: string
    shares?: { count?: number }
    reactions?: { summary?: { total_count?: number } }
    comments?: { summary?: { total_count?: number } }
  }>(postId, { fields: 'permalink_url,shares,reactions.summary(true),comments.summary(true)' }, cfg.token)

  if (!node.error) {
    empty.permalink = node.permalink_url || null
    empty.reactions = node.reactions?.summary?.total_count || 0
    empty.comments = node.comments?.summary?.total_count || 0
    empty.shares = node.shares?.count || 0
  }

  // Impressions + reach from insights (metric availability varies; tolerate failure).
  const ins = await graphGet<{ data?: { name: string; values?: { value: number }[] }[] }>(
    `${postId}/insights`,
    { metric: 'post_impressions,post_impressions_unique' },
    cfg.token,
  )
  if (!ins.error && ins.data) {
    for (const m of ins.data) {
      const v = m.values?.[0]?.value || 0
      if (m.name === 'post_impressions') empty.impressions = v
      if (m.name === 'post_impressions_unique') empty.reach = v
    }
  }

  empty.engagement = empty.reactions + empty.comments + empty.shares + empty.saves
  empty.engagementRate = rate(empty.engagement, empty.reach, empty.impressions)
  return empty
}

/** Reads insights for an Instagram media. Defensive: never throws, returns zeros on failure. */
export async function getInstagramMetrics(cfg: MetaConfig, mediaId: string): Promise<PostMetric> {
  const out: PostMetric = {
    platform: 'instagram', impressions: 0, reach: 0, reactions: 0, comments: 0,
    shares: 0, saves: 0, engagement: 0, engagementRate: 0, permalink: null,
  }

  // Reliable counts from the media node.
  const node = await graphGet<{
    permalink?: string
    like_count?: number
    comments_count?: number
  }>(mediaId, { fields: 'permalink,like_count,comments_count' }, cfg.token)
  if (!node.error) {
    out.permalink = node.permalink || null
    out.reactions = node.like_count || 0
    out.comments = node.comments_count || 0
  }

  // Insights — try the rich metric set, fall back to a minimal one if Meta rejects it.
  const parse = (data?: InsightDatum[]) => {
    if (!data) return
    for (const m of data) {
      const v = m.values?.[0]?.value || 0
      if (m.name === 'reach') out.reach = v
      else if (m.name === 'views' || m.name === 'impressions') out.impressions = Math.max(out.impressions, v)
      else if (m.name === 'saved') out.saves = v
      else if (m.name === 'shares') out.shares = v
      else if (m.name === 'total_interactions') out.engagement = v
    }
  }
  let ins = await graphGet<{ data?: InsightDatum[] }>(
    `${mediaId}/insights`,
    { metric: 'reach,views,saved,shares,total_interactions' },
    cfg.token,
  )
  if (ins.error) {
    ins = await graphGet<{ data?: InsightDatum[] }>(`${mediaId}/insights`, { metric: 'reach,saved' }, cfg.token)
  }
  if (!ins.error) parse(ins.data)

  // total_interactions already includes likes/comments/saves/shares when present.
  if (!out.engagement) out.engagement = out.reactions + out.comments + out.shares + out.saves
  if (!out.impressions) out.impressions = out.reach
  out.engagementRate = rate(out.engagement, out.reach, out.impressions)
  return out
}
