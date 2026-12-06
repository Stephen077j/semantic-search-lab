<div align="center">

# 🔎 Semantic Search Lab

**Search by meaning, not keywords — a mini-RAG retriever that runs 100% in your browser.**

**Live demo: https://stephen077j.github.io/semantic-search-lab/**
No server, no API key, no cost.

![transformers.js](https://img.shields.io/badge/transformers.js-in--browser-FFD21E)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/tested-Vitest-6E9F18?logo=vitest&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

</div>

---

## What it does

Type a question in natural language and get back the most **semantically relevant**
passages — even when they share no keywords with your query. It's the **retrieval** core
of a Retrieval-Augmented Generation (RAG) system, implemented end-to-end and running
**entirely on the client**.

- 🧠 A transformer (`all-MiniLM-L6-v2`) turns text into **embeddings** in the browser via
  [transformers.js](https://github.com/huggingface/transformers.js) (WebAssembly / WebGPU).
- 📐 Passages are ranked by **cosine similarity** to the query embedding.
- ✂️ Long text is **chunked** with overlap before embedding.
- 🔒 The model is downloaded once and cached — **no server, no API key, zero cost**.
- 📝 Search the built-in corpus or **paste your own text**.

## How it works

```
        ┌── build index (once) ──────────────────────────────┐
 docs → chunk() → embed() ─► vectors  ──────────────► in-memory store
        └────────────────────────────────────────────────────┘
                                                     ▲ cosine similarity
 query ─────────────► embed() ─► query vector ───────┘ → ranked passages
```

1. **Chunking** (`src/lib/chunk.ts`) — splits documents into overlapping, sentence-aware
   chunks so retrieval returns focused passages.
2. **Embedding** (`src/lib/embedder.ts`) — mean-pooled, L2-normalized sentence vectors
   from `all-MiniLM-L6-v2`, computed in-browser.
3. **Ranking** (`src/lib/vector.ts`) — cosine similarity + top-K, dependency-free and
   unit-tested.

> Why cosine similarity? It compares the **direction** of two embedding vectors (their
> meaning), ignoring magnitude. `1` = same meaning, `0` = unrelated.

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

```bash
npm test           # unit tests (vector maths + chunking)
npm run build      # type-check + production build
```

## 🌐 Deploy for free

The app is fully static — host the `dist/` folder anywhere free:

- **GitHub Pages** — build with the repo base path, then publish `dist/`:
  ```bash
  BASE_PATH="/semantic-search-lab/" npm run build
  ```
- **Cloudflare Pages / Netlify** — set the build command to `npm run build` and set
  `BASE_PATH=/` (root domain). No environment secrets needed.

## 🛠️ Tech

| Concern | Choice |
|---|---|
| In-browser inference | transformers.js (`@huggingface/transformers`) |
| Embedding model | `Xenova/all-MiniLM-L6-v2` (384-dim, ~30 MB quantized) |
| UI | React 19 + Vite + TailwindCSS |
| Retrieval | cosine similarity (brute-force, in-memory) |
| Tests | Vitest |

For millions of vectors you'd swap the brute-force scan for an approximate nearest-neighbour
index (FAISS, Qdrant, pgvector); for a demo corpus, an in-memory cosine scan is exact and fast.

## 📁 Structure

```
src/
├── App.tsx            # UI: query box, results, "add your own text"
├── lib/
│   ├── embedder.ts    # transformers.js pipeline (in-browser embeddings)
│   ├── vector.ts      # dot, norm, cosineSimilarity, rankBySimilarity (+ tests)
│   ├── chunk.ts       # sentence-aware overlapping chunking (+ tests)
│   └── corpus.ts      # built-in demo documents
```

## 🗺️ Roadmap

- [ ] WebGPU backend toggle for faster embedding
- [ ] Persist the index in IndexedDB
- [ ] Optional generation step (a small in-browser LLM) for full RAG answers
- [ ] File upload (PDF / txt) → chunk → index

## 📄 License

MIT © Joel Stephen — [github.com/Stephen077j](https://github.com/Stephen077j)
