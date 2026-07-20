/**
 * Thin wrapper around transformers.js that turns text into sentence embeddings
 * in the browser. The model (all-MiniLM-L6-v2, ~30 MB quantized) is downloaded
 * once from the Hugging Face CDN and cached by the browser — no server, no key.
 *
 * We use mean pooling + L2 normalization, which is what this model expects to
 * produce sentence vectors suitable for cosine similarity.
 */
import { pipeline, type FeatureExtractionPipeline } from "@huggingface/transformers"

const MODEL_ID = "Xenova/all-MiniLM-L6-v2"

export type ProgressHandler = (status: string, progress?: number) => void

let pipe: FeatureExtractionPipeline | null = null

// transformers.js `pipeline` has many task overloads whose union is too large
// for TS to represent here; call it through a narrowed signature.
const createPipeline = pipeline as unknown as (
  task: "feature-extraction",
  model: string,
  options: { progress_callback?: (e: { status: string; progress?: number }) => void },
) => Promise<FeatureExtractionPipeline>

/** Loads (and caches) the embedding pipeline. Safe to call repeatedly. */
export async function getEmbedder(onProgress?: ProgressHandler): Promise<FeatureExtractionPipeline> {
  if (pipe) return pipe
  pipe = await createPipeline("feature-extraction", MODEL_ID, {
    progress_callback: (e) => onProgress?.(e.status, e.progress),
  })
  return pipe
}

/** Embeds an array of texts into an array of number[] vectors. */
export async function embed(texts: string[], onProgress?: ProgressHandler): Promise<number[][]> {
  const extractor = await getEmbedder(onProgress)
  const output = await extractor(texts, { pooling: "mean", normalize: true })
  // `output` is a Tensor of shape [n, dim]; tolist() → number[][]
  return output.tolist() as number[][]
}

/** Convenience: embed a single string. */
export async function embedOne(text: string, onProgress?: ProgressHandler): Promise<number[]> {
  const [vec] = await embed([text], onProgress)
  return vec
}
