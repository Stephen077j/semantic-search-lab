/**
 * Pure vector maths for semantic search — deliberately dependency-free so it is
 * trivially unit-testable and portable. Embeddings are compared with cosine
 * similarity, which measures the angle between two vectors (1 = identical
 * direction, 0 = orthogonal, -1 = opposite).
 */

/** Dot product of two equal-length vectors. */
export function dot(a: number[], b: number[]): number {
  if (a.length !== b.length) throw new Error("vectors must have the same length")
  let s = 0
  for (let i = 0; i < a.length; i++) s += a[i] * b[i]
  return s
}

/** Euclidean (L2) norm of a vector. */
export function norm(a: number[]): number {
  return Math.sqrt(dot(a, a))
}

/** Cosine similarity in [-1, 1]. Returns 0 if either vector is all zeros. */
export function cosineSimilarity(a: number[], b: number[]): number {
  const denom = norm(a) * norm(b)
  return denom === 0 ? 0 : dot(a, b) / denom
}

export interface Ranked<T> {
  item: T
  score: number
}

/**
 * Rank items by cosine similarity of their embedding to the query embedding,
 * highest first. `topK` limits the number of results (default: all).
 */
export function rankBySimilarity<T extends { embedding: number[] }>(
  query: number[],
  items: T[],
  topK = items.length,
): Ranked<T>[] {
  return items
    .map((item) => ({ item, score: cosineSimilarity(query, item.embedding) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, topK)
}
