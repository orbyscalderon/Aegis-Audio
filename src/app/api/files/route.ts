import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { promises as fs } from 'fs'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

// GET /api/files?category=ai|human|all - List audio files
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category') || 'all'

    const where = category === 'all' ? {} : { category }

    const files = await db.audioFile.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(files)
  } catch (error) {
    console.error('Error listing files:', error)
    return NextResponse.json(
      { error: 'Error al listar archivos' },
      { status: 500 }
    )
  }
}

// POST /api/files - Add audio file to library
// Accepts FormData with: file (binary), metadata (JSON string), features (JSON string)
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''

    let fileName: string
    let fileSize: number
    let fileType: string
    let category: string
    let duration: number | null = null
    let notes: string | null = null
    let features: string | null = null
    let savedFilePath: string | null = null

    if (contentType.includes('multipart/form-data')) {
      // FormData upload with actual file
      const formData = await request.formData()
      const file = formData.get('file') as File | null
      const metadataStr = formData.get('metadata') as string | null
      const featuresStr = formData.get('features') as string | null

      if (!file) {
        return NextResponse.json(
          { error: 'No se encontro el archivo en la solicitud' },
          { status: 400 }
        )
      }

      if (metadataStr) {
        try {
          const metadata = JSON.parse(metadataStr)
          category = metadata.category
          notes = metadata.notes || null
        } catch {
          return NextResponse.json(
            { error: 'Metadata invalido' },
            { status: 400 }
          )
        }
      } else {
        return NextResponse.json(
          { error: 'Metadata requerido (category)' },
          { status: 400 }
        )
      }

      if (!['ai', 'human'].includes(category)) {
        return NextResponse.json(
          { error: 'Categoria debe ser "ai" o "human"' },
          { status: 400 }
        )
      }

      fileName = file.name
      fileSize = file.size
      fileType = file.type || 'audio/unknown'

      // Save file to disk
      const dir = path.join(UPLOAD_DIR, category)
      await fs.mkdir(dir, { recursive: true })
      const fileExt = path.extname(fileName) || '.bin'
      const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
      const uniqueName = `${Date.now()}-${safeName}`
      savedFilePath = path.join(dir, uniqueName)

      const bytes = await file.arrayBuffer()
      await fs.writeFile(savedFilePath, Buffer.from(bytes))

      features = featuresStr || null
    } else {
      // JSON body upload (metadata only, for backward compatibility)
      const body = await request.json()
      fileName = body.fileName
      fileSize = body.fileSize
      fileType = body.fileType || null
      category = body.category
      duration = body.duration || null
      notes = body.notes || null
      features = body.features || null
    }

    if (!fileName || !fileSize || !category) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios: fileName, fileSize, category' },
        { status: 400 }
      )
    }

    if (!['ai', 'human'].includes(category)) {
      return NextResponse.json(
        { error: 'Categoria debe ser "ai" o "human"' },
        { status: 400 }
      )
    }

    const fileRecord = await db.audioFile.create({
      data: {
        fileName,
        fileSize,
        fileType: fileType || null,
        category,
        duration,
        notes,
        features,
        filePath: savedFilePath,
      },
    })

    // Clear cached training profile since we added new data
    const { clearCachedProfile } = await import('@/lib/training-profile')
    clearCachedProfile()

    return NextResponse.json(fileRecord, { status: 201 })
  } catch (error) {
    console.error('Error creating file:', error)
    return NextResponse.json(
      { error: 'Error al guardar archivo' },
      { status: 500 }
    )
  }
}

// DELETE /api/files?id=xxx - Delete audio file
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: 'ID de archivo requerido' },
        { status: 400 }
      )
    }

    // Get file record to delete from disk
    const fileRecord = await db.audioFile.findUnique({ where: { id } })

    // Delete from disk
    if (fileRecord?.filePath) {
      try {
        await fs.unlink(fileRecord.filePath)
      } catch {
        // File may not exist, that's ok
      }
    }

    await db.audioFile.delete({
      where: { id },
    })

    // Clear cached training profile
    const { clearCachedProfile } = await import('@/lib/training-profile')
    clearCachedProfile()

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json(
      { error: 'Error al eliminar archivo' },
      { status: 500 }
    )
  }
}
