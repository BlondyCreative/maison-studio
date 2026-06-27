import { createClient } from '@/lib/supabase/server'
import {
  getMetaConfig,
  getFacebookMetrics,
  getInstagramMetrics,
} from '@/lib/meta/client'
import { analyze, topHashtags, type AnalyzedPost, type Insight } from '@/lib/meta/analyze'

export const dynamic = 'force-dynamic'

const pct = (n: number) => `${(n * 100).toFixed(1)}%`
const num = (n: number) => n.toLocaleString('es-MX')

const STATUS_TONE: Record<string, { bg: string; color: string; label: string }> = {
  good:   { bg: 'rgba(126,162,122,0.18)', color: '#3b5a3a', label: 'BUEN MOMENTO' },
  mixed:  { bg: 'rgba(212,176,106,0.18)', color: '#8a6a30', label: 'RENDIMIENTO MIXTO' },
  low:    { bg: 'rgba(196,109,74,0.16)',  color: '#c46d4a', label: 'NECESITA AJUSTES' },
  nodata: { bg: 'rgba(28,38,48,0.06)',    color: 'var(--ss-muted)', label: 'SIN DATOS AÚN' },
}

const PLATFORM = {
  facebook:  { label: 'Facebook',  color: '#1877F2' },
  instagram: { label: 'Instagram', color: '#C13584' },
}

function InsightList({ items, tone, empty }: { items: Insight[]; tone: string; empty: string }) {
  if (items.length === 0) return <p style={{ fontSize: 12.5, color: 'var(--ss-muted)' }}>{empty}</p>
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {items.map((it, i) => (
        <div key={i} style={{ borderLeft: `2px solid ${tone}`, paddingLeft: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ss-ink)' }}>{it.title}</div>
          <div style={{ fontSize: 12, color: 'var(--ss-muted)', marginTop: 3, lineHeight: 1.5 }}>{it.detail}</div>
        </div>
      ))}
    </div>
  )
}

export default async function MetricasPage() {
  const cfg = getMetaConfig()

  // Load published pieces + live insights when Meta is configured.
  // When it isn't (or nothing has been published yet) we keep the exact same
  // layout with every number at 0, ready to fill in as data arrives.
  let posts: AnalyzedPost[] = []
  if (cfg) {
    const supabase = await createClient()
    const { data: pieces } = await supabase
      .from('content_pieces')
      .select('id, title, copy, format, image_url, published_at, fb_post_id, ig_media_id, permalink_fb, permalink_ig')
      .or('fb_post_id.not.is.null,ig_media_id.not.is.null')
      .order('published_at', { ascending: false })

    const jobs: Promise<AnalyzedPost>[] = []
    for (const p of pieces ?? []) {
      const baseMeta = { pieceId: p.id, title: p.title || (p.copy || '').split('\n')[0] || 'Sin título', format: p.format, imageUrl: p.image_url, publishedAt: p.published_at, copy: p.copy }
      if (p.fb_post_id) {
        jobs.push(getFacebookMetrics(cfg, p.fb_post_id).then(m => ({ ...m, ...baseMeta, permalink: m.permalink || p.permalink_fb })))
      }
      if (p.ig_media_id) {
        jobs.push(getInstagramMetrics(cfg, p.ig_media_id).then(m => ({ ...m, ...baseMeta, permalink: m.permalink || p.permalink_ig })))
      }
    }
    posts = await Promise.all(jobs)
  }

  const a = analyze(posts)
  const tone = STATUS_TONE[a.status]
  const hashtags = topHashtags(posts)

  const kpis = [
    { k: 'Publicaciones', v: num(a.totals.posts) },
    { k: 'Vistas',        v: num(a.totals.impressions) },
    { k: 'Alcance',       v: num(a.totals.reach) },
    { k: 'Interacciones', v: num(a.totals.engagement) },
  ]

  return (
    <div className="ss-main-inner" style={{ padding: '30px 40px 36px' }}>
      <div className="ss-crumbs"><span>Maison Studio</span><span className="sep">·</span><span className="here">Métricas</span></div>

      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 4 }}>
        <div>
          <p style={{ fontSize: 11, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-gold-2)', marginBottom: 8 }}>Rendimiento</p>
          <h1 className="ss-h1" style={{ fontSize: 42 }}>Métricas de tus <em>publicaciones.</em></h1>
        </div>
        <span style={{ padding: '5px 12px', borderRadius: 999, background: tone.bg, color: tone.color, fontSize: 10, letterSpacing: '.16em', fontWeight: 600 }}>{tone.label}</span>
      </div>
      <p className="ss-sub" style={{ marginTop: 6, marginBottom: 20 }}>
        {a.headline}{a.totals.posts > 0 ? ` · ${pct(a.totals.avgEngagementRate)} de engagement promedio.` : ''}
      </p>

      {/* Aviso de conexión — solo si falta configurar Meta. La estructura de abajo se mantiene igual. */}
      {!cfg && (
        <div className="ss-card" style={{ padding: '14px 18px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 14, borderColor: 'rgba(212,176,106,0.5)', background: 'rgba(212,176,106,0.08)' }}>
          <span style={{ fontSize: 22 }}>🔌</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ss-ink)' }}>Facebook todavía no está conectado</div>
            <div style={{ fontSize: 12, color: 'var(--ss-muted)', marginTop: 2 }}>
              Los números están en 0 hasta que conectes tu Página. Añade <code>META_ACCESS_TOKEN</code>, <code>META_PAGE_ID</code> y <code>META_IG_USER_ID</code> en <code>.env.local</code> — guía completa en <code>META_SETUP.md</code>.
            </div>
          </div>
        </div>
      )}

      {/* ── TOTALES ── */}
      <div style={{ fontSize: 10.5, letterSpacing: '.2em', textTransform: 'uppercase', color: 'var(--ss-muted)', margin: '4px 0 10px' }}>Totales</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 16 }}>
        {kpis.map((s, i) => (
          <div key={i} className="ss-card" style={{ padding: '18px 20px' }}>
            <div style={{ fontSize: 10.5, letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>{s.k}</div>
            <div style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 38, lineHeight: 1, marginTop: 6 }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* ── RESUMEN + RECOMENDACIONES ── */}
      <div className="ss-card" style={{ marginBottom: 16 }}>
        <div className="ss-card-h">
          <div>
            <h3 className="t">Resumen</h3>
            <p className="s">Análisis automático de qué funcionó y cómo mejorar las próximas piezas.</p>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase', color: '#3b5a3a', marginBottom: 12 }}>✓ Qué salió bien</div>
            <InsightList items={a.highlights} tone="#7ea27a" empty="Aún no hay datos para destacar." />
          </div>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase', color: '#c46d4a', marginBottom: 12 }}>△ Qué mejorar</div>
            <InsightList items={a.problems} tone="#c46d4a" empty="Sin problemas detectados." />
          </div>
          <div>
            <div style={{ fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--ss-gold-2)', marginBottom: 12 }}>→ Recomendaciones</div>
            <InsightList items={a.recommendations} tone="#d4b06a" empty="—" />
          </div>
        </div>

        {/* Hashtags con mejor rendimiento */}
        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--ss-line)' }}>
          <div style={{ fontSize: 10.5, letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--ss-gold-2)', marginBottom: 4 }}># Hashtags que más vistas generan</div>
          <p style={{ fontSize: 12, color: 'var(--ss-muted)', marginBottom: 12, lineHeight: 1.5 }}>
            Sacados del rendimiento real en Facebook (alcance de las publicaciones que los usaron) y, mientras se acumulan datos, completados con # de alta relevancia en bienes raíces, casas modernas y luxury. La IA los añade automáticamente a la descripción al publicar imágenes de la inmobiliaria.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            {hashtags.map((h, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10,
                padding: '12px 14px',
                background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 12,
              }}>
                <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14, color: 'var(--ss-gold-2)', flexShrink: 0 }}>{h.tag}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: 11.5, color: 'var(--ss-muted)', lineHeight: 1.5 }}>{h.reason}</span>
                  {h.source === 'facebook' && (
                    <div style={{ fontSize: 9.5, letterSpacing: '.14em', textTransform: 'uppercase', color: '#3b5a3a', marginTop: 4 }}>
                      ✓ Datos de Facebook
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RENDIMIENTO POR PUBLICACIÓN ── */}
      <div className="ss-card">
        <div className="ss-card-h">
          <div>
            <h3 className="t">Rendimiento por publicación</h3>
            <p className="s">Cada pieza con sus propias métricas, traídas en vivo de la Graph API de Meta.</p>
          </div>
        </div>

        {posts.length === 0 ? (
          <div style={{ border: '1px dashed rgba(28,38,48,0.18)', borderRadius: 10, padding: '28px 16px', textAlign: 'center', color: 'var(--ss-muted)' }}>
            <p style={{ fontSize: 13, marginBottom: 6 }}>Todavía no has publicado ninguna pieza en Facebook.</p>
            <p style={{ fontSize: 12.5 }}>Ve a <a href="/biblioteca">Mi biblioteca</a> y pulsa <strong>“Publicar”</strong> en una pieza. Aquí aparecerá con sus vistas, alcance e interacciones.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '40px 1.6fr 90px 70px 70px 80px 70px', gap: 12, padding: '0 12px', fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--ss-muted)' }}>
              <span></span><span>Pieza</span><span>Red</span><span>Vistas</span><span>Alcance</span><span>Interacc.</span><span>Engmt.</span>
            </div>
            {posts.map((p, i) => {
              const pl = PLATFORM[p.platform]
              return (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '40px 1.6fr 90px 70px 70px 80px 70px', gap: 12, alignItems: 'center', padding: '10px 12px', background: '#fbf7ec', border: '1px solid var(--ss-line)', borderRadius: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 8, overflow: 'hidden', background: 'linear-gradient(135deg,#2a2218,#0f0c08)' }}>
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.imageUrl} alt={p.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    )}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    {p.permalink ? (
                      <a href={p.permalink} target="_blank" rel="noopener noreferrer" style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14, color: 'var(--ss-ink)', textDecoration: 'none' }}>{p.title}</a>
                    ) : (
                      <span style={{ fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: 14 }}>{p.title}</span>
                    )}
                    <div style={{ fontSize: 11, color: 'var(--ss-muted)' }}>
                      {p.publishedAt ? new Date(p.publishedAt).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '—'}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: pl.color, fontWeight: 600 }}>{pl.label}</span>
                  <span style={{ fontSize: 13 }}>{num(p.impressions)}</span>
                  <span style={{ fontSize: 13 }}>{num(p.reach)}</span>
                  <span style={{ fontSize: 13 }}>{num(p.engagement)}</span>
                  <span style={{ fontSize: 13, color: p.engagementRate >= 0.05 ? '#3b5a3a' : p.engagementRate < 0.02 ? '#c46d4a' : 'var(--ss-ink)' }}>{pct(p.engagementRate)}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
