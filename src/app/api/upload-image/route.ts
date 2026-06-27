import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient, withJsonErrors } from '@/lib/supabase/admin'

export const POST = withJsonErrors(async (req: NextRequest) => {
  const formData = await req.formData()
  const propertyId = formData.get('propertyId') as string | null
  const file = formData.get('file') as File | null

  if (!propertyId) {
    return NextResponse.json({ error: 'propertyId requerido' }, { status: 400 })
  }
  if (!file) {
    return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 })
  }
  if (!file.type.startsWith('image/')) {
    return NextResponse.json({ error: 'El archivo debe ser una imagen' }, { status: 400 })
  }
  // 8 MB limit
  if (file.size > 8 * 1024 * 1024) {
    return NextResponse.json({ error: 'La imagen supera los 8 MB' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  const supabase = getServiceClient()
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const filePath = `${propertyId}/main.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('property-images')
    .upload(filePath, buffer, { contentType: file.type, upsert: true })

  if (uploadError) {
    return NextResponse.json({ error: 'Upload falló', detail: uploadError.message }, { status: 500 })
  }

  const { data: urlData } = supabase.storage.from('property-images').getPublicUrl(filePath)
  const imageUrl = `${urlData.publicUrl}?t=${Date.now()}`

  if (!propertyId.startsWith('temp_')) {
    await supabase.from('properties').update({ image_url: imageUrl }).eq('id', propertyId)
  }

  return NextResponse.json({ imageUrl })
})
