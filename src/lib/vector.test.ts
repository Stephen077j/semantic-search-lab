import { describe, it, expect } from "vitest"
import { dot, norm, cosineSimilarity, rankBySimilarity } from "./vector"

describe("vector maths", () => {
  it("computes a dot product", () => {
    expect(dot([1, 2, 3], [4, 5, 6])).toBe(32)
  })

  it("throws on mismatched lengths", () => {
    expect(() => dot([1, 2], [1, 2, 3])).toThrow()
  })

  it("computes the L2 norm", () => {
    expect(norm([3, 4])).toBe(5)
  })

  it("returns 1 for identical directions and 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 1], [2, 2])).toBeCloseTo(1)
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0)
    expect(cosineSimilarity([1, 0], [-1, 0])).toBeCloseTo(-1)
  })

  it("guards against zero vectors", () => {
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0)
  })

  it("ranks items by similarity, most relevant first", () => {
    const items = [
      { id: "far", embedding: [0, 1] },
      { id: "near", embedding: [1, 0.1] },
      { id: "mid", embedding: [0.6, 0.6] },
    ]
    const ranked = rankBySimilarity([1, 0], items, 2)
    expect(ranked).toHaveLength(2)
    expect(ranked[0].item.id).toBe("near")
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score)
  })
})
