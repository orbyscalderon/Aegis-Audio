import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Audio file library API - CRUD operations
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
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fileName, fileSize, fileType, category, duration, notes } = body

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

    const file = await db.audioFile.create({
      data: {
        fileName,
        fileSize,
        fileType: fileType || null,
        category,
        duration: duration || null,
        notes: notes || null,
      },
    })

    return NextResponse.json(file, { status: 201 })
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

    await db.audioFile.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting file:', error)
    return NextResponse.json(
      { error: 'Error al eliminar archivo' },
      { status: 500 }
    )
  }
}
