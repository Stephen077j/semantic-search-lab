/**
 * Splits free text into overlapping chunks so long documents can be embedded
 * and retrieved at a useful granularity — the same idea behind the "chunking"
 * step of a Retrieval-Augmented Generation (RAG) pipeline.
 *
 * Chunks are built from sentences (kept whole where possible) up to a target
 * size, with a small overlap so context is not lost at boundaries.
 */
export interface Chunk {
  id: number
  text: string
  source: string
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export function chunkText(
  text: string,
  source: string,
  { maxChars = 320, overlap = 1 }: { maxChars?: number; overlap?: number } = {},
): Chunk[] {
  const sentences = splitSentences(text)
  const chunks: Chunk[] = []
  let buffer: string[] = []
  let id = 0

  const flush = () => {
    if (buffer.length === 0) return
    chunks.push({ id: id++, text: buffer.join(" "), source })
    buffer = overlap > 0 ? buffer.slice(-overlap) : []
  }

  for (const sentence of sentences) {
    const current = buffer.join(" ")
    if (current.length + sentence.length > maxChars && buffer.length > 0) flush()
    buffer.push(sentence)
  }
  flush()
  return chunks
}
