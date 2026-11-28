import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export interface StorageResult {
  key: string
  url: string
  provider: 'local' | 'supabase'
}

/**
 * Stores audio recording:
 * - In Demo / local mode: writes to process.cwd()/uploads/audio/
 * - In Connected mode (if Supabase configured): uploads to Supabase Storage
 */
export async function storeAudioRecording(
  buffer: Buffer,
  filename: string,
  mimeType: string = 'audio/webm'
): Promise<StorageResult> {
  const hasSupabase =
    !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY

  if (hasSupabase) {
    try {
      const { createClient } = await import('@supabase/supabase-js')
      const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )

      const storagePath = `recordings/${Date.now()}-${filename}`
      const { data, error } = await supabase.storage
        .from('recordings')
        .upload(storagePath, buffer, { contentType: mimeType, upsert: true })

      if (!error && data) {
        const { data: urlData } = supabase.storage
          .from('recordings')
          .getPublicUrl(storagePath)

        return {
          key: storagePath,
          url: urlData.publicUrl,
          provider: 'supabase',
        }
      }
    } catch (e) {
      console.warn('Supabase storage upload failed, falling back to local storage:', e)
    }
  }

  // Local filesystem fallback
  try {
    const uploadDir = path.join(process.cwd(), 'uploads', 'audio')
    await mkdir(uploadDir, { recursive: true })
    const sanitizedFilename = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`
    const fullPath = path.join(uploadDir, sanitizedFilename)
    await writeFile(fullPath, buffer)

    return {
      key: sanitizedFilename,
      url: `/api/audio/${sanitizedFilename}`,
      provider: 'local',
    }
  } catch (err) {
    console.error('Local audio storage error:', err)
    return {
      key: filename,
      url: `/api/audio/${filename}`,
      provider: 'local',
    }
  }
}
