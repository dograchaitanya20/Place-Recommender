import { useEffect } from "react";
import { useFavorites } from "../hooks/useFavorites";
import { useToast } from "../contexts/ToastContext";
import LoadingSpinner from "../components/LoadingSpinner";

const apiKey = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;

function photoUrl(ref) {
  return ref && apiKey
    ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photo_reference=${encodeURIComponent(ref)}&key=${apiKey}`
    : null;
}

export default function FavoritesPage() {
  const { favorites, favoriteIds, loading, load, toggle } = useFavorites();
  const toast = useToast();

  useEffect(() => { load(); }, [load]);

  async function handleRemove(place) {
    const ok = await toggle(place);
    if (ok) toast.success("Removed from favorites.");
    else toast.error("Could not remove. Try again.");
  }

  return (
    <div className="min-h-screen pt-24 px-6 md:px-12 max-w-6xl mx-auto pb-16" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <div className="mb-10 anim-fade-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8" style={{ background: "var(--accent)" }} />
          <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "var(--accent)" }}>
            Saved Places
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold">Your Favorites</h1>
        <p className="mt-2 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
          {loading ? "Loading…" : `${favorites.length} saved place${favorites.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner label="Loading favorites…" />
        </div>
      ) : favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <span className="text-6xl" style={{ color: "rgba(255,255,255,0.07)" }}>♡</span>
          <p className="font-display text-xl font-semibold" style={{ color: "rgba(255,255,255,0.3)" }}>
            No favorites yet
          </p>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.2)" }}>
            Search for places and tap the heart to save them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((fav, i) => {
            const snap = fav.placeSnapshot || {};
            const photo = photoUrl(snap.photoRef);
            return (
              <div
                key={fav._id}
                className="rounded-2xl overflow-hidden group"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  animation: `fade-in-up 0.5s ${i * 60}ms ease both`,
                }}
              >
                {/* Photo */}
                <div className="h-40 overflow-hidden relative">
                  {photo ? (
                    <img src={photo} alt={snap.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : (
                    <div className="h-full flex items-center justify-center text-4xl" style={{ background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.1)" }}>
                      ♡
                    </div>
                  )}
                  {/* Remove button */}
                  <button
                    onClick={() => handleRemove({ placeId: fav.placeId, snapshot: snap })}
                    className="absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center text-xs transition-all opacity-0 group-hover:opacity-100"
                    style={{ background: "rgba(239,68,68,0.8)", color: "#fff" }}
                    title="Remove from favorites"
                  >
                    ✕
                  </button>
                </div>

                {/* Body */}
                <div className="p-4 space-y-2">
                  <h3 className="font-display font-semibold text-base truncate">{snap.name || "Unknown place"}</h3>
                  {snap.address && (
                    <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.4)" }}>📍 {snap.address}</p>
                  )}
                  <div className="flex items-center justify-between">
                    {snap.rating != null && (
                      <span className="text-xs" style={{ color: "#f59e0b" }}>⭐ {snap.rating.toFixed(1)}</span>
                    )}
                    <span className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.2)" }}>
                      {new Date(fav.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
