// Rule-based analysis of published-post performance.
// Turns raw metrics into a plain-Spanish summary: what worked, what didn't,
// and concrete suggestions to improve the next pieces. No AI/LLM, no external
// calls — fully explainable from the numbers.

import type { PostMetric } from './client'

export interface AnalyzedPost extends PostMetric {
  pieceId: string
  title: string
  format: string
  imageUrl: string | null
  publishedAt: string | null
  copy?: string | null
}

export interface HashtagInsight {
  tag: string
  reach: number
  posts: number
  source: 'facebook' | 'sugerido'
  reason: string
}

// Curated fallback for the real-estate / modern & luxury homes niche, used
// until enough published posts with hashtags exist to rank from real data.
export const DEFAULT_HASHTAGS: HashtagInsight[] = [
  { tag: '#realestate2026', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta con el año actual: ayuda a que el contenido se lea como reciente frente a publicaciones antiguas.' },
  { tag: '#luxuryrealestate', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta del segmento premium, usada por cuentas de bienes raíces de lujo.' },
  { tag: '#modernarchitecture', reach: 0, posts: 0, source: 'sugerido', reason: 'Asociada a cuentas de arquitectura y diseño contemporáneo.' },
  { tag: '#dreamhomes', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta común en recorridos de casas y carruseles de propiedades.' },
  { tag: '#housegoals', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta de aspiración usada en contenido de hogares modernos.' },
  { tag: '#luxuryhomestyle', reach: 0, posts: 0, source: 'sugerido', reason: 'Combina "lujo" y "estilo de hogar", relacionada con cuentas de interiorismo de alto nivel.' },
  { tag: '#casamoderna', reach: 0, posts: 0, source: 'sugerido', reason: 'Versión en español, útil para audiencia hispanohablante.' },
  { tag: '#realtorlife', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta común entre agentes inmobiliarios al mostrar propiedades.' },
  { tag: '#caracas', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta de ciudad para audiencia local interesada en propiedades en Caracas.' },
  { tag: '#inmueblescaracas', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta usada por inmobiliarias venezolanas en publicaciones de propiedades en venta.' },
  { tag: '#casasdelujocaracas', reach: 0, posts: 0, source: 'sugerido', reason: 'Combina ubicación y segmento premium: casas de lujo en Caracas.' },
  { tag: '#propiedadesvenezuela', reach: 0, posts: 0, source: 'sugerido', reason: 'Etiqueta usada por agencias venezolanas para alcance a nivel nacional.' },
]

const HASHTAG_RE = /#[\p{L}0-9_]+/gu

function extractHashtags(text: string): string[] {
  return [...text.matchAll(HASHTAG_RE)].map(m => m[0].toLowerCase())
}

// Ranks hashtags actually used in published posts by the reach they helped
// achieve. Falls back to a curated real-estate/modern-luxury list when there
// isn't enough real data yet, so the section always has something useful.
export function topHashtags(posts: AnalyzedPost[], limit = 8): HashtagInsight[] {
  const stats = new Map<string, { reach: number; posts: number }>()
  for (const p of posts) {
    const tags = extractHashtags(p.copy || '')
    for (const tag of new Set(tags)) {
      const g = stats.get(tag) || { reach: 0, posts: 0 }
      g.reach += (p.reach || p.impressions || 0)
      g.posts += 1
      stats.set(tag, g)
    }
  }

  const ranked: HashtagInsight[] = [...stats.entries()]
    .map(([tag, g]) => ({
      tag,
      reach: g.reach,
      posts: g.posts,
      source: 'facebook' as const,
      reason: `Usado en ${g.posts} ${g.posts === 1 ? 'publicación' : 'publicaciones'} de Facebook con ${num(g.reach)} de alcance acumulado: la audiencia real responde a este #.`,
    }))
    .sort((a, b) => b.reach - a.reach)

  if (ranked.length >= limit) return ranked.slice(0, limit)

  // Fill remaining slots with curated suggestions not already present.
  const used = new Set(ranked.map(r => r.tag))
  const filler = DEFAULT_HASHTAGS.filter(d => !used.has(d.tag))
  return [...ranked, ...filler].slice(0, limit)
}

export interface Insight {
  title: string
  detail: string
}

export interface Analysis {
  status: 'nodata' | 'low' | 'mixed' | 'good'
  headline: string
  totals: {
    posts: number
    impressions: number
    reach: number
    engagement: number
    avgEngagementRate: number // 0..1
  }
  topPost: AnalyzedPost | null
  weakPost: AnalyzedPost | null
  highlights: Insight[]
  problems: Insight[]
  recommendations: Insight[]
}

// Engagement-rate thresholds (engagement / reach). Calibrated to typical
// real-estate social benchmarks; adjust if your audience differs.
const RATE_GOOD = 0.05 // 5%+ is strong
const RATE_LOW = 0.02  // under 2% is weak
const LOW_REACH = 200  // a post that barely reached anyone

const pct = (n: number) => `${(n * 100).toFixed(1)}%`
const num = (n: number) => n.toLocaleString('es-MX')

function formatLabel(format: string): string {
  if (format?.includes('1:1')) return 'Post cuadrado (Instagram)'
  if (format?.includes('Reel')) return 'Reel'
  if (format?.includes('9:16')) return 'Story'
  return format || 'pieza'
}

export function analyze(posts: AnalyzedPost[]): Analysis {
  const empty: Analysis = {
    status: 'nodata',
    headline: 'Aún no hay publicaciones que analizar.',
    totals: { posts: 0, impressions: 0, reach: 0, engagement: 0, avgEngagementRate: 0 },
    topPost: null,
    weakPost: null,
    highlights: [],
    problems: [],
    recommendations: [],
  }

  if (posts.length === 0) {
    empty.recommendations = [
      {
        title: 'Publica tu primera pieza',
        detail: 'En cuanto subas contenido a Facebook o Instagram, aquí verás vistas, alcance e interacciones, con recomendaciones para mejorar las siguientes.',
      },
    ]
    return empty
  }

  const totalImpr = posts.reduce((s, p) => s + p.impressions, 0)
  const totalReach = posts.reduce((s, p) => s + p.reach, 0)
  const totalEng = posts.reduce((s, p) => s + p.engagement, 0)
  const avgRate = posts.reduce((s, p) => s + p.engagementRate, 0) / posts.length

  const sorted = [...posts].sort((a, b) => b.engagementRate - a.engagementRate)
  const topPost = sorted[0]
  const weakPost = sorted[sorted.length - 1]

  // Group by format to find the best-performing one.
  const byFormat = new Map<string, { count: number; rate: number; eng: number }>()
  for (const p of posts) {
    const k = formatLabel(p.format)
    const g = byFormat.get(k) || { count: 0, rate: 0, eng: 0 }
    g.count++; g.rate += p.engagementRate; g.eng += p.engagement
    byFormat.set(k, g)
  }
  const formatRanking = [...byFormat.entries()]
    .map(([k, g]) => ({ format: k, avgRate: g.rate / g.count, eng: g.eng, count: g.count }))
    .sort((a, b) => b.avgRate - a.avgRate)

  const highlights: Insight[] = []
  const problems: Insight[] = []
  const recommendations: Insight[] = []

  // ── Highlights (what worked) ──
  if (topPost && topPost.engagement > 0) {
    highlights.push({
      title: `Tu mejor pieza: "${topPost.title || 'Sin título'}"`,
      detail: `Llegó a ${num(topPost.reach || topPost.impressions)} cuentas y generó ${num(topPost.engagement)} interacciones (${pct(topPost.engagementRate)} de engagement). Es el tono y formato que más conecta con tu audiencia.`,
    })
  }
  const strong = posts.filter(p => p.engagementRate >= RATE_GOOD)
  if (strong.length > 0) {
    highlights.push({
      title: `${strong.length} ${strong.length === 1 ? 'publicación supera' : 'publicaciones superan'} el 5% de engagement`,
      detail: 'Un 5%+ de interacción sobre el alcance es una señal fuerte: las personas no solo vieron la pieza, reaccionaron a ella.',
    })
  }
  if (formatRanking.length > 1 && formatRanking[0].avgRate > 0) {
    const best = formatRanking[0]
    highlights.push({
      title: `El formato "${best.format}" rinde mejor`,
      detail: `Promedia ${pct(best.avgRate)} de engagement frente a ${pct(formatRanking[formatRanking.length - 1].avgRate)} del más bajo. Conviene apostar por ese formato.`,
    })
  }

  // ── Problems (what didn't) ──
  const lowReachPosts = posts.filter(p => (p.reach || p.impressions) < LOW_REACH)
  if (lowReachPosts.length > 0) {
    problems.push({
      title: `${lowReachPosts.length} ${lowReachPosts.length === 1 ? 'pieza tuvo' : 'piezas tuvieron'} muy poco alcance`,
      detail: `Llegaron a menos de ${LOW_REACH} cuentas. Posibles causas: horario de publicación poco activo, falta de hashtags/ubicación, o imágenes sin suficiente contraste para destacar en el feed.`,
    })
  }
  const weakEng = posts.filter(p => p.engagementRate < RATE_LOW && (p.reach || p.impressions) >= LOW_REACH)
  if (weakEng.length > 0) {
    problems.push({
      title: `${weakEng.length} ${weakEng.length === 1 ? 'pieza se vio' : 'piezas se vieron'} pero no enganchó`,
      detail: 'Tuvieron alcance pero menos del 2% interactuó. Suele indicar que la imagen llama la atención pero el copy no invita a actuar (sin pregunta, sin llamada a la acción, sin precio o ubicación visibles).',
    })
  }
  if (totalReach > 0 && totalEng === 0) {
    problems.push({
      title: 'Hay vistas pero cero interacciones',
      detail: 'La gente está viendo el contenido sin reaccionar. Es el síntoma más claro de que falta un gancho o una llamada a la acción.',
    })
  }

  // ── Recommendations (improve the next pieces) ──
  if (formatRanking.length > 1 && formatRanking[0].avgRate > formatRanking[formatRanking.length - 1].avgRate * 1.3) {
    recommendations.push({
      title: `Prioriza el formato "${formatRanking[0].format}"`,
      detail: `Rinde notablemente mejor. Para las próximas piezas, inclínate por este formato y reduce los de bajo rendimiento.`,
    })
  }
  if (weakEng.length > 0 || (totalReach > 0 && totalEng === 0)) {
    recommendations.push({
      title: 'Añade una llamada a la acción clara en el copy',
      detail: 'Termina cada publicación con una pregunta o invitación concreta ("¿Agendamos una visita?", "Escríbenos por WhatsApp", "Más fotos en el enlace"). Las piezas con CTA suelen duplicar la interacción.',
    })
  }
  if (lowReachPosts.length > 0) {
    recommendations.push({
      title: 'Mejora alcance: horario, ubicación y hashtags',
      detail: 'Publica cuando tu audiencia está activa (prueba 13–14h y 19–21h), etiqueta la ubicación de la propiedad y usa 5–10 hashtags relevantes de zona y tipo de inmueble.',
    })
  }
  if (avgRate < RATE_LOW) {
    recommendations.push({
      title: 'Refuerza el gancho visual',
      detail: `Tu engagement promedio (${pct(avgRate)}) está por debajo del objetivo del 2%. Usa la primera imagen más impactante (el mejor ángulo de la casa), con el precio o el dato más atractivo visible desde el inicio.`,
    })
  }
  if (topPost && topPost.engagement > 0) {
    recommendations.push({
      title: 'Replica lo que funcionó',
      detail: `"${topPost.title || 'Tu mejor pieza'}" fue la más efectiva. Analiza qué tenía (tipo de toma, tono del texto, hora) y úsalo como plantilla para las próximas.`,
    })
  }
  if (recommendations.length === 0) {
    recommendations.push({
      title: 'Mantén el ritmo y prueba variaciones',
      detail: 'El rendimiento es sólido. Mantén la frecuencia de publicación y haz pruebas A/B de copy y portada para seguir subiendo.',
    })
  }

  // ── Overall status + headline ──
  // With only one or two posts, a single weak result isn't a reliable signal —
  // avoid the alarming "needs adjustments" badge until there's enough data.
  const MIN_POSTS_FOR_VERDICT = 3
  let status: Analysis['status']
  let headline: string
  if (avgRate >= RATE_GOOD) {
    status = 'good'
    headline = `Buen momento: tus publicaciones promedian ${pct(avgRate)} de engagement.`
  } else if (avgRate >= RATE_LOW || posts.length < MIN_POSTS_FOR_VERDICT) {
    status = 'mixed'
    headline = posts.length < MIN_POSTS_FOR_VERDICT
      ? `Aún hay pocas publicaciones (${posts.length}) para sacar conclusiones. De momento promedian ${pct(avgRate)} de engagement.`
      : `Rendimiento mixto: ${pct(avgRate)} de engagement promedio, con margen de mejora.`
  } else {
    status = 'low'
    headline = `Las publicaciones se ven poco o no enganchan (${pct(avgRate)} de engagement). Hay que ajustar.`
  }

  return {
    status,
    headline,
    totals: { posts: posts.length, impressions: totalImpr, reach: totalReach, engagement: totalEng, avgEngagementRate: avgRate },
    topPost,
    weakPost,
    highlights,
    problems,
    recommendations,
  }
}
