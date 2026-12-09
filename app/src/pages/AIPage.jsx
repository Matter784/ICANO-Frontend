import { useAuth } from "../context/AuthContext";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { javaClient } from "../api/axiosConfig";
import { JAVA_API_BASE } from "../utils/constants";
import {
  Sparkles,
  ArrowRight,
  Star,
  Zap,
  Eye,
  Sun,
  Layers,
  Wind,
  SendHorizonal,
} from "lucide-react";

// ─── score sub-metric config ─────────────────────────────────────────────────
const METRICS = [
  { key: "sharpness_score", label: "Sharpness", Icon: Zap },
  { key: "brightness_score", label: "Brightness", Icon: Sun },
  { key: "composition_score", label: "Composition", Icon: Layers },
  { key: "contrast_score", label: "Contrast", Icon: Eye },
  { key: "noise_score", label: "Noise", Icon: Wind },
];

function ScoreBar({ value }) {
  const pct = Math.round((value ?? 0) * 100);
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1 rounded-full bg-surface-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[10px] tabular-nums text-surface-400 w-6 text-right">
        {pct}
      </span>
    </div>
  );
}

function ImageCard({ img, rank }) {
  const [hover, setHover] = useState(false);
  const overallPct = Math.round((img.score ?? 0) * 100);

  return (
    <div
      className="group relative rounded-xl overflow-hidden bg-surface-900 shadow-sm"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* rank badge */}
      {rank <= 3 && (
        <div className="absolute top-2 left-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] font-bold text-yellow-900 shadow">
          {rank}
        </div>
      )}

      <img
        src={img.url}
        alt={`Result ${rank}`}
        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-[1.04]"
      />

      {/* overall score pill — always visible */}
      <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white backdrop-blur-sm">
        <Star className="h-3 w-3 text-yellow-400" />
        {overallPct}%
      </div>

      {/* hover overlay — sub-metrics */}
      <div
        className={`absolute inset-0 flex flex-col justify-end p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent transition-opacity duration-200 ${
          hover ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="space-y-1.5">
          {METRICS.map(({ key, label, Icon }) => (
            <div key={key} className="flex items-center gap-2">
              <Icon className="h-3 w-3 shrink-0 text-white/60" />
              <span className="text-[10px] text-white/80 w-20 shrink-0">
                {label}
              </span>
              <ScoreBar value={img[key]} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── suggestions ─────────────────────────────────────────────────────────────
const SUGGESTIONS = [
  "Show me the sharpest images",
  "Find the brightest photos",
  "Which images have the best composition?",
  "Find blurry or noisy photos",
];

export function AIPage() {
  const { user, token } = useAuth();
  const [query, setQuery] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [completedSearchId, setCompletedSearchId] = useState(null);
  const textareaRef = useRef(null);
  const eventSourceRef = useRef(null);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Sparkles className="h-8 w-8 text-surface-300 mb-3" />
        <p className="text-surface-600 text-sm">
          Please log in to use the AI feature.
        </p>
      </div>
    );
  }

  const resizeTextarea = (el) => {
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  const handleChange = (e) => {
    setQuery(e.target.value);
    resizeTextarea(e.target);
  };

  const handleSuggestion = (text) => {
    setQuery(text);
    if (textareaRef.current) {
      resizeTextarea(textareaRef.current);
      textareaRef.current.focus();
    }
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (loading || !query.trim()) return;

    // close any existing stream
    eventSourceRef.current?.close();

    setLoading(true);
    setError(null);
    setImages([]);
    setCompletedSearchId(null);

    try {
      // 1. start job
      const res = await javaClient.post("/image-search", { message: query });
      const searchId = res.data.searchId;

      // 2. open authenticated SSE stream
      //    pass token as query param since EventSource can't set headers
      const url = new URL(`${JAVA_API_BASE}/image-search/stream/${searchId}`);
      if (token) url.searchParams.set("token", token);

      const es = new EventSource(url.toString());
      eventSourceRef.current = es;

      es.addEventListener("IMAGE_SEARCH_COMPLETE", (event) => {
        const data = JSON.parse(event.data);
        // data may be an array of ImageRecord or wrapped: { images: [...] }
        setImages(Array.isArray(data) ? data : (data.images ?? []));
        setCompletedSearchId(searchId);
        setLoading(false);
        es.close();
      });

      es.addEventListener("ERROR", (event) => {
        try {
          const err = JSON.parse(event.data);
          setError(err.message || "Search failed.");
        } catch {
          setError("Search failed.");
        }
        setLoading(false);
        es.close();
      });

      es.onerror = () => {
        setError("Connection lost. Please try again.");
        setLoading(false);
        es.close();
      };
    } catch (err) {
      setError(
        err?.response?.data?.message || err.message || "Something went wrong.",
      );
      setLoading(false);
    }
  };

  const hasResults = images.length > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">
          AI Image Assistant
        </h1>
        <p className="text-sm text-surface-500 mt-1">
          Ask AI to find, analyze, or rank your images. Results are a guide —
          not always perfect.
        </p>
      </div>

      {/* ERROR */}
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* INPUT */}
      <form
        onSubmit={handleSubmit}
        className="relative flex items-end rounded-xl border border-surface-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 bg-white overflow-hidden transition"
      >
        <textarea
          ref={textareaRef}
          value={query}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          rows={1}
          placeholder="e.g. 'Show me the sharpest images' or 'Find blurry photos'"
          className="w-full resize-none py-3 pl-4 pr-16 text-sm text-surface-800 placeholder:text-surface-400 focus:outline-none max-h-40 overflow-y-auto"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="absolute right-3 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Send"
        >
          {loading ? (
            <div className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            <SendHorizonal className="h-3.5 w-3.5" />
          )}
        </button>
      </form>

      {/* SUGGESTIONS — only when idle and no results */}
      {!loading && !hasResults && (
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              className="text-xs rounded-full border border-surface-200 bg-white px-3 py-1.5 text-surface-600 transition hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* LOADING STATE */}
      {loading && (
        <div className="flex items-center gap-3 py-4">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-2 w-2 rounded-full bg-brand-400 animate-bounce"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </div>
          <span className="text-sm text-surface-500">Thinking…</span>
        </div>
      )}

      {/* RESULTS HEADER */}
      {hasResults && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-surface-600">
            <span className="font-semibold text-surface-900">
              {images.length}
            </span>{" "}
            results found
          </p>
          {completedSearchId && (
            <Link
              to={`/ai-history/${completedSearchId}`}
              className="flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:text-brand-700 transition"
            >
              View full results
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* RESULTS GRID */}
      {hasResults && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((img, i) => (
            <ImageCard key={img.image_id ?? img.url} img={img} rank={i + 1} />
          ))}
        </div>
      )}

      {/* EMPTY — after a completed search with no images */}
      {!loading && !hasResults && !error && completedSearchId !== null && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Sparkles className="h-8 w-8 text-surface-300 mb-2" />
          <p className="text-sm text-surface-500">
            No matching images found. Try a different query.
          </p>
        </div>
      )}
    </div>
  );
}
