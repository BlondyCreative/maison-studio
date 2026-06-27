import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient, withJsonErrors } from '@/lib/supabase/admin'

// Persists a generated content piece: uploads the composed image (a data URL)
// to public storage and inserts the content_pieces row with its public image_url.
// A public URL is required so Facebook/Instagram can fetch the image when publishing.
export const POST = withJsonErrors(async (req: NextRequest) => {
  const { format, copy, title, imageDataUrl } = await req.json().catch(() => ({}))

  if (!imageDataUrl || typeof imageDataUrl !== 'string') {
    return NextResponse.json({ error: 'imageDataUrl requerido' }, { status: 400 })
  }
  const m = imageDataUrl.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/)
  if (!m) {
    return NextResponse.json({ error: 'imageDataUrl no es un data URL válido' }, { status: 400 })
  }
  const contentType = m[1]
  const buffer = Buffer.from(m[2], 'base64')
  const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg'

  const supabase = getServiceClient()

  const filePath = `content/${crypto.randomUUID()}.${ext}`
  const { error: uploadError } = await supabase.storage
    .from('property-images')
    .upload(filePath, buffer, { contentType, upsert: true })

  if (uploadError) {
    return NextResponse.json({ error: 'Upload falló', detail: uploadError.message }, { status: 500 })
  }

  const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(filePath)
  const imageUrl = urlData.publicUrl

  const { data: row, error: insertError } = await supabase
    .from('content_pieces')
    .insert([{ format: format || 'Instagram · 1:1', copy: copy || '', title: title || null, image_url: imageUrl, status: 'ready' }])
    .select('id')
    .single()

  if (insertError) {
    return NextResponse.json({ error: 'No se pudo guardar la pieza', detail: insertError.message }, { status: 500 })
  }

  return NextResponse.json({ id: row.id, imageUrl })
})
