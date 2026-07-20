import { describe, it, expect } from "vitest"
import { chunkText } from "./chunk"

describe("chunkText", () => {
  it("returns a single chunk for short text", () => {
    const chunks = chunkText("Hello world. This is short.", "doc")
    expect(chunks).toHaveLength(1)
    expect(chunks[0].source).toBe("doc")
  })

  it("splits long text into multiple chunks under the size limit", () => {
    const sentence = "This sentence is exactly long enough to matter here. "
    const chunks = chunkText(sentence.repeat(12), "doc", { maxChars: 120, overlap: 0 })
    expect(chunks.length).toBeGreaterThan(1)
    for (const c of chunks) expect(c.text.length).toBeLessThanOrEqual(160)
  })

  it("keeps a sentence of overlap between consecutive chunks", () => {
    const text = "Alpha one. Beta two. Gamma three. Delta four. Epsilon five."
    const chunks = chunkText(text, "doc", { maxChars: 20, overlap: 1 })
    expect(chunks.length).toBeGreaterThan(1)
    // the last sentence of chunk N should reappear at the start of chunk N+1
    const firstEnd = chunks[0].text.split(/(?<=[.!?])\s+/).pop()
    expect(chunks[1].text.startsWith(firstEnd!.trim())).toBe(true)
  })

  it("assigns incrementing ids", () => {
    const chunks = chunkText("One. Two. Three. Four.", "doc", { maxChars: 10, overlap: 0 })
    expect(chunks.map((c) => c.id)).toEqual(chunks.map((_, i) => i))
  })
})
