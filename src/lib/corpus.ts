/**
 * Built-in demo corpus. These short documents let the search work out of the
 * box; users can also paste their own text in the UI. The topic (AI / ML /
 * retrieval) keeps the semantic-similarity results easy to reason about.
 */
export interface Doc {
  title: string
  text: string
}

export const demoCorpus: Doc[] = [
  {
    title: "Embeddings",
    text: "An embedding maps a piece of text to a vector of numbers so that similar meanings land close together in space. Sentence-embedding models such as all-MiniLM produce a fixed-size vector per sentence. Because meaning becomes geometry, we can compare texts with simple vector maths instead of keyword matching.",
  },
  {
    title: "Cosine similarity",
    text: "Cosine similarity measures the angle between two vectors, ignoring their magnitude. A value near 1 means the vectors point the same way (very similar), 0 means they are unrelated, and -1 means opposite. It is the standard way to score how relevant a document is to a query in semantic search.",
  },
  {
    title: "Retrieval-Augmented Generation",
    text: "RAG combines a retriever and a language model. The retriever finds the most relevant passages for a question using embeddings, and the model then answers grounded in those passages. This reduces hallucination and lets a model use private or fresh knowledge without retraining.",
  },
  {
    title: "Vector databases",
    text: "A vector database stores embeddings and finds nearest neighbours quickly, even across millions of items, using approximate search. Qdrant, FAISS and pgvector are common choices. For small collections, a brute-force cosine scan in memory is perfectly fine — which is exactly what this demo does.",
  },
  {
    title: "Chunking",
    text: "Long documents are split into smaller overlapping chunks before embedding, so retrieval returns focused, relevant passages rather than whole files. Overlap keeps context from being lost at the boundaries between chunks.",
  },
  {
    title: "Running models in the browser",
    text: "With transformers.js, transformer models run entirely on the client using WebAssembly or WebGPU. No server and no API key are needed — the model weights are downloaded once and cached. This makes privacy-friendly, zero-cost AI demos possible on static hosting.",
  },
  {
    title: "Tokenization",
    text: "Before a transformer sees text it is tokenized into sub-word units by a tokenizer such as Byte-Pair Encoding. The choice of tokenizer affects vocabulary size, sequence length and how well the model handles rare words and multiple languages.",
  },
  {
    title: "Fine-tuning vs RAG",
    text: "Fine-tuning updates a model's weights to specialise it, which is powerful but costly and static. RAG instead injects knowledge at query time through retrieval, so information can change without retraining. Many production systems combine both.",
  },
]
