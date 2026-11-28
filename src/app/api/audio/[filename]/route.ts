import { NextRequest, NextResponse } from 'next/server'
import { readFile, stat } from 'fs/promises'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params
    const sanitized = path.basename(filename)
    const filePath = path.join(process.cwd(), 'uploads', 'audio', sanitized)

    try {
      const fileStat = await stat(filePath)
      const fileBuffer = await readFile(filePath)

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'audio/webm',
          'Content-Length': fileStat.size.toString(),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      })
    } catch (e) {
      return NextResponse.json({ error: 'Audio file not found' }, { status: 404 })
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Error reading audio file' }, { status: 500 })
  }
}
