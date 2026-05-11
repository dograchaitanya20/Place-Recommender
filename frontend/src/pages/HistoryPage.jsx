import { useEffect, useState } from "react";
import { apiHistoryList, apiHistoryClear, apiHistoryRemove } from "../services/api";
import { useToast } from "../contexts/ToastContext";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner";

const MOOD_EMOJI = {
  calm: "🌿", relaxed: "😌", romantic: "❤️", adventurous: "⚡", social: "🎉",
  focused: "🎯", default: "✦"
};

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    apiHistoryList()
      .then((data) => setHistory(data.history || []))
      .catch(() => toast.error("Could not load history."))
      .finally(() => setLoading(false));
  }, []);

  async function handleClear() {
    if (!confirm("Clear all search history?")) return;
    setClearing(true);
    try {
      await apiHistoryClear();
      setHistory([]);
      toast.success("History cleared.");
    } catch {
      toast.error("Could not clear history.");
    } finally {
      setClearing(false);
    }
  }

  async function handleRemove(id) {
    await apiHistoryRemove(id).catch(() => {});
    setHistory((h) => h.filter((i) => i._id !== id));
  }

  function handleReSearch(entry) {
    // Navigate to home with pre-filled mood state
    navigate("/", { state: { prefillMood: entry.mood, prefillRadius: entry.radius } });
  }

  return (
    <div className="min-h-screen pt-24 px-6 md:px-12 max-w-5xl mx-auto pb-16" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <div className="mb-8 flex items-start justify-between anim-fade-up">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px w-8" style={{ background: "var(--accent)" }} />
            <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "var(--accent)" }}>
              Search history
            </span>
          </div>
          <h1 className="font-display text-4xl font-bold">Your History</h1>
          <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            {loading ? "Loading…" : `${history.length} past search${history.length !== 1 ? "es" : ""}`}
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClear}
            disabled={clearing}
            className="text-xs px-4 py-2 rounded-full transition-all mt-2"
            style={{ border: "1px solid rgba(239,68,68,0.3)", color: "#fca5a5" }}
          >
            {clearing ? "Clearing…" : "Clear all"}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner label="Loading history…" /></div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <span className="text-6xl" style={{ color: "rgba(255,255,255,0.07)" }}>🕐</span>
          <p className="font-display text-xl font-semibold" style={{ color: "rgba(255,255,255,0.3)" }}>No history yet</p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.2)" }}>
            Your searches will appear here after you explore.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry, i) => {
            const emoji = MOOD_EMOJI[entry.detectedMood] || MOOD_EMOJI.default;
            return (
              <div
                key={entry._id}
                className="rounded-2xl p-5 flex items-center gap-4 group transition-all"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  animation: `fade-in-up 0.4s ${i * 50}ms ease both`,
                }}
              >
                {/* Mood emoji */}
                <div className="h-12 w-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: "rgba(232,245,66,0.07)", border: "1px solid rgba(232,245,66,0.15)" }}>
                  {emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {entry.mood || <span style={{ color: "rgba(255,255,255,0.3)" }}>No mood described</span>}
                  </p>
                  <div className="flex items-center gap-3 mt-1">
                    {entry.detectedMood && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide"
                        style={{ background: "rgba(232,245,66,0.08)", color: "var(--accent)" }}>
                        {entry.detectedMood}
                      </span>
                    )}
                    <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                      {entry.resultsCount} results · {entry.radius >= 1000 ? `${entry.radius / 1000}km` : `${entry.radius}m`}
                    </span>
                    <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
                      {new Date(entry.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {/* Top places */}
                  {entry.topPlaces?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {entry.topPlaces.map((p) => (
                        <span key={p.placeId} className="text-[10px] px-2 py-0.5 rounded-full"
                          style={{ background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.08)" }}>
                          {p.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <button
                    onClick={() => handleReSearch(entry)}
                    className="text-[10px] px-3 py-1.5 rounded-full transition-all"
                    style={{ background: "var(--accent)", color: "#000", fontWeight: 600 }}
                  >
                    Re-search
                  </button>
                  <button
                    onClick={() => handleRemove(entry._id)}
                    className="h-7 w-7 rounded-full flex items-center justify-center text-xs"
                    style={{ background: "rgba(239,68,68,0.15)", color: "#fca5a5", border: "1px solid rgba(239,68,68,0.25)" }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
