import { useMemo, useRef, useState } from "react"
import { embed, embedOne } from "./lib/embedder"
import { chunkText, type Chunk } from "./lib/chunk"
import { rankBySimilarity, type Ranked } from "./lib/vector"
import { demoCorpus } from "./lib/corpus"

interface IndexedChunk extends Chunk {
  embedding: number[]
}

const EXAMPLES = [
  "How do I compare two texts by meaning?",
  "Run AI without a server",
  "Reduce hallucination with retrieval",
  "Why split documents into pieces?",
]

export default function App() {
  const [status, setStatus] = useState<string>("")
  const [progress, setProgress] = useState<number>(0)
  const [indexing, setIndexing] = useState(false)
  const [searching, setSearching] = useState(false)
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Ranked<IndexedChunk>[]>([])
  const [customText, setCustomText] = useState("")
  const indexRef = useRef<IndexedChunk[]>([])

  const chunks = useMemo<Chunk[]>(() => {
    const base = demoCorpus.flatMap((d) => chunkText(d.text, d.title))
    const extra = customText.trim() ? chunkText(customText, "Your text") : []
    // re-id so ids are unique across sources
    return [...base, ...extra].map((c, i) => ({ ...c, id: i }))
  }, [customText])

  async function buildIndex() {
    setIndexing(true)
    setResults([])
    try {
      const vectors = await embed(
        chunks.map((c) => c.text),
        (s, p) => {
          setStatus(s)
          if (typeof p === "number") setProgress(p)
        },
      )
      indexRef.current = chunks.map((c, i) => ({ ...c, embedding: vectors[i] }))
      setReady(true)
      setStatus(`Indexed ${indexRef.current.length} chunks`)
    } catch (e) {
      setStatus(`Error: ${(e as Error).message}`)
    } finally {
      setIndexing(false)
    }
  }

  async function search(q: string) {
    const text = q.trim()
    if (!text) return
    setQuery(text)
    if (!ready) await buildIndex()
    if (indexRef.current.length === 0) return
    setSearching(true)
    try {
      const qv = await embedOne(text)
      setResults(rankBySimilarity(qv, indexRef.current, 5))
    } catch (e) {
      setStatus(`Error: ${(e as Error).message}`)
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-3xl px-5 py-12">
        <header className="mb-8">
          <p className="mb-2 inline-block rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
            100% in-browser · no server · no API key
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Semantic Search Lab</h1>
          <p className="mt-3 max-w-2xl text-slate-400">
            A mini Retrieval-Augmented Generation retriever. Text is embedded with a
            transformer running on your device (transformers.js), then ranked by cosine
            similarity — search by <em>meaning</em>, not keywords.
          </p>
        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search(query)}
              placeholder="Ask something…"
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-sky-500"
            />
            <button
              onClick={() => search(query)}
              disabled={indexing || searching}
              className="rounded-lg bg-sky-500 px-5 py-3 text-sm font-medium text-slate-950 transition-colors hover:bg-sky-400 disabled:opacity-50"
            >
              {indexing ? "Loading…" : searching ? "Searching…" : "Search"}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                onClick={() => search(ex)}
                disabled={indexing || searching}
                className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition-colors hover:border-sky-500 hover:text-sky-300 disabled:opacity-50"
              >
                {ex}
              </button>
            ))}
          </div>

          {(indexing || status) && (
            <div className="mt-4 text-xs text-slate-400">
              <span>{status}</span>
              {indexing && progress > 0 && (
                <div className="mt-1 h-1 w-full overflow-hidden rounded bg-slate-800">
                  <div className="h-full bg-sky-500" style={{ width: `${progress}%` }} />
                </div>
              )}
            </div>
          )}
        </section>

        {results.length > 0 && (
          <section className="mt-6 space-y-3">
            {results.map(({ item, score }) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-800 bg-slate-900/40 p-4"
              >
                <div className="mb-1 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-sky-300">{item.source}</span>
                  <span className="rounded-full bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                    {(score * 100).toFixed(1)}% match
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{item.text}</p>
              </article>
            ))}
          </section>
        )}

        <details className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/40 p-5">
          <summary className="cursor-pointer text-sm font-medium text-slate-300">
            Add your own text to the index
          </summary>
          <textarea
            value={customText}
            onChange={(e) => {
              setCustomText(e.target.value)
              setReady(false)
            }}
            rows={5}
            placeholder="Paste any text — it will be chunked, embedded and searched alongside the demo corpus."
            className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-sky-500"
          />
          <button
            onClick={buildIndex}
            disabled={indexing}
            className="mt-3 rounded-lg border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:border-sky-500 hover:text-sky-300 disabled:opacity-50"
          >
            Rebuild index ({chunks.length} chunks)
          </button>
        </details>

        <footer className="mt-10 text-center text-xs text-slate-500">
          Built with transformers.js · all-MiniLM-L6-v2 · cosine similarity ·{" "}
          <a
            href="https://github.com/Stephen077j"
            className="text-sky-400 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            Joel Stephen
          </a>
        </footer>
      </div>
    </div>
  )
}
