import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient, withJsonErrors } from '@/lib/supabase/admin'
import {
  getMetaConfig,
  isInstagramEnabled,
  publishToFacebook,
  publishToInstagram,
  type PublishResult,
} from '@/lib/meta/client'
import { topHashtags } from '@/lib/meta/analyze'

// Appends the trending real-estate / modern-luxury hashtags (shown in
// Métricas → Resumen) to the caption, unless the user already added their own.
function withHashtags(caption: string): string {
  if (/#\w/.test(caption)) return caption
  const tags = topHashtags([], 6).map(h => h.tag).join(' ')
  return `${caption}\n\n${tags}`
}

interface Target {
  kind: 'piece' | 'property'
  refId: string
  title: string
  imageUrl: string
  caption: string
}

export const POST = withJsonErrors(async (req: NextRequest) => {
  const cfg = getMetaConfig()
  if (!cfg) {
    return NextResponse.json(
      { error: 'Meta no configurado. Falta META_ACCESS_TOKEN o META_PAGE_ID en el entorno. Revisa META_SETUP.md.' },
      { status: 400 },
    )
  }

  const { pieceId, propertyId } = await req.json().catch(() => ({}))
  const supabase = getServiceClient()

  // Resolve the image + caption from either a library piece or a property's main photo.
  let target: Target
  if (pieceId) {
    const { data } = await supabase
      .from('content_pieces')
      .select('id, copy, title, image_url')
      .eq('id', pieceId)
      .single()
    if (!data) return NextResponse.json({ error: 'Pieza no encontrada' }, { status: 404 })
    if (!data.image_url) return NextResponse.json({ error: 'La pieza no tiene imagen guardada. Vuelve a generarla.' }, { status: 400 })
    target = {
      kind: 'piece',
      refId: data.id,
      title: data.title || '',
      imageUrl: data.image_url,
      caption: (data.title ? data.title + '\n\n' : '') + (data.copy || ''),
    }
  } else if (propertyId) {
    const { data } = await supabase
      .from('properties')
      .select('id, name_es, description_es, image_url, price, currency')
      .eq('id', propertyId)
      .single()
    if (!data) return NextResponse.json({ error: 'Propiedad no encontrada' }, { status: 404 })
    if (!data.image_url) return NextResponse.json({ error: 'La propiedad no tiene foto principal. Sube o genera una primero.' }, { status: 400 })
    const priceLine = data.price ? `\n\n${data.currency || 'MXN'} ${Number(data.price).toLocaleString('es-MX')}` : ''
    target = {
      kind: 'property',
      refId: data.id,
      title: data.name_es || 'Propiedad',
      imageUrl: data.image_url,
      caption: (data.name_es ? data.name_es + '\n\n' : '') + (data.description_es || '') + priceLine,
    }
  } else {
    return NextResponse.json({ error: 'Falta pieceId o propertyId' }, { status: 400 })
  }

  // Publish to every configured platform in parallel.
  const caption = withHashtags(target.caption)
  const jobs: Promise<PublishResult>[] = [publishToFacebook(cfg, target.imageUrl, caption)]
  if (isInstagramEnabled(cfg)) {
    jobs.push(publishToInstagram(cfg, target.imageUrl, caption))
  }
  const results = await Promise.all(jobs)

  const fb = results.find(r => r.platform === 'facebook')
  const ig = results.find(r => r.platform === 'instagram')
  const anyOk = results.some(r => r.ok)

  if (anyOk) {
    const ids: Record<string, unknown> = {
      status: 'published',
      published_at: new Date().toISOString(),
      ...(fb?.ok ? { fb_post_id: fb.id, permalink_fb: fb.permalink ?? null } : {}),
      ...(ig?.ok ? { ig_media_id: ig.id, permalink_ig: ig.permalink ?? null } : {}),
    }

    if (target.kind === 'piece') {
      await supabase.from('content_pieces').update(ids).eq('id', target.refId)
    } else {
      // Record the property publication as a content piece so it shows in Métricas.
      await supabase.from('content_pieces').insert([{
        property_id: target.refId,
        format: 'Facebook · Propiedad',
        title: target.title,
        copy: caption,
        image_url: target.imageUrl,
        ...ids,
      }])
    }
  }

  return NextResponse.json({ ok: anyOk, results }, { status: anyOk ? 200 : 502 })
})
