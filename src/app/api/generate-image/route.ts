import { NextRequest, NextResponse } from 'next/server'
import { getServiceClient, withJsonErrors } from '@/lib/supabase/admin'

export const POST = withJsonErrors(async (req: NextRequest) => {
  const { propertyId, name, type, zone } = await req.json().catch(() => ({}))

  if (!propertyId) {
    return NextResponse.json({ error: 'propertyId requerido' }, { status: 400 })
  }

  const hfToken = process.env.HF_TOKEN
  if (!hfToken) {
    return NextResponse.json({ error: 'HF_TOKEN no configurado' }, { status: 500 })
  }

  const userDescription = name && name.length > 4 ? name : null
  const fallback = `luxury ${type || 'residence'} exterior in ${zone || 'Mexico'}, golden hour`
  const base = userDescription || fallback
  // FLUX.1-schnell works best with short, direct prompts — avoid keyword stuffing
  const prompt = `${base}, professional real estate photography, photorealistic, no people, no text`

  const hfRes = await fetch(
    'https://router.huggingface.co/hf-inference/models/black-forest-labs/FLUX.1-schnell',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${hfToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ inputs: prompt }),
    }
  )

  if (!hfRes.ok) {
    const err = await hfRes.text()
    console.error('[generate-image] HF error', hfRes.status, err)
    return NextResponse.json({ error: 'HuggingFace error', detail: err }, { status: 502 })
  }

  const buffer = Buffer.from(await hfRes.arrayBuffer())

  const supabase = getServiceClient()
  const filePath = `${propertyId}/main.jpg`

  const { error: uploadError } = await supabase.storage
    .from('property-images')
    .upload(filePath, buffer, { contentType: 'image/jpeg', upsert: true })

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
