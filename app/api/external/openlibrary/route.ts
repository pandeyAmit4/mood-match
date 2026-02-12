import { NextResponse } from 'next/server'

// OpenLibrary search (books)
export async function POST(req: Request) {
  const { q = '' } = await req.json()
  if (!q) return NextResponse.json({ error: 'q required' }, { status: 400 })
  try {
    const res = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(q)}&limit=10`)
    const json = await res.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'OpenLibrary fetch failed' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
  try {
    const res = await fetch(`https://openlibrary.org${id}.json`)
    const json = await res.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'OpenLibrary fetch failed' }, { status: 500 })
  }
}
