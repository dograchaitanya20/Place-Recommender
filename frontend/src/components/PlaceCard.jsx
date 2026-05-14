import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useFavorites } from "../hooks/useFavorites";
import { useToast } from "../contexts/ToastContext";
import { useNavigate } from "react-router-dom";
import { fetchPlaceDetails } from "../services/api";

const apiKey = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;

function photoUrl(ref, maxWidth = 600) {
  return ref && apiKey
    ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${encodeURIComponent(ref)}&key=${apiKey}`
    : null;
}

const STAR_COUNT = 5;
function Stars({ rating }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: STAR_COUNT }).map((_, i) => (
        <span
          key={i}
          style={{ color: i < Math.round(rating) ? "#f59e0b" : "rgba(255,255,255,0.15)", fontSize: 12 }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

function PlaceCard({ place, isSelected = false, onClick }) {
  const { name, score, reasons, snapshot } = place;

  const rating    = snapshot?.rating;
  const address   = snapshot?.address;
  const openNow   = snapshot?.openNow;
  const firstRef  = snapshot?.photos?.[0]?.photoReference;
  const mainPhoto = photoUrl(firstRef, 800);

  const scoreColor =
    score >= 80 ? "#e8f542" : score >= 60 ? "rgba(232,245,66,0.7)" : "rgba(255,255,255,0.4)";

  const { isAuth } = useAuth();
  const { favoriteIds, toggle } = useFavorites();
  const toast   = useToast();
  const navigate = useNavigate();
  const isFav   = favoriteIds.has(place.placeId);

  // ── Reviews state (only fetched when selected) ───────────────────
  const [reviews, setReviews]       = useState(null);
  const [reviewsLoading, setRvLoad] = useState(false);
  const [googleUrl, setGoogleUrl]   = useState(null);

  useEffect(() => {
    if (!isSelected || reviews !== null) return;   // only fetch once per selection
    setRvLoad(true);
    fetchPlaceDetails(place.placeId)
      .then((detail) => {
        setReviews(detail?.reviews || []);
        setGoogleUrl(detail?.googleMapsUrl || null);
      })
      .catch(() => setReviews([]))
      .finally(() => setRvLoad(false));
  }, [isSelected, place.placeId, reviews]);

  async function handleFavorite(e) {
    e.stopPropagation();
    if (!isAuth) { toast.info("Sign in to save favorites."); navigate("/login"); return; }
    const ok = await toggle(place);
    if (ok) toast.success(isFav ? "Removed from favorites." : "Saved to favorites!");
    else toast.error("Could not update. Try again.");
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className="w-full text-left rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        background   : isSelected ? "rgba(232,245,66,0.05)" : "rgba(255,255,255,0.03)",
        border       : isSelected ? "1px solid rgba(232,245,66,0.45)" : "1px solid rgba(255,255,255,0.07)",
        transition   : "all 0.3s ease",
        boxShadow    : isSelected ? "0 0 0 3px rgba(232,245,66,0.08)" : "none",
      }}
    >
      {/* ── Photo ── */}
      <div
        className="w-full overflow-hidden relative"
        style={{ height: isSelected ? "200px" : "140px", transition: "height 0.35s ease" }}
      >
        {mainPhoto ? (
          <img
            src={mainPhoto}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div
            className="h-full w-full flex items-center justify-center text-xs"
            style={{ background: "linear-gradient(135deg,#1a1a1a,#111)", color: "rgba(255,255,255,0.2)" }}
          >
            No photo
          </div>
        )}

        {/* Gradient overlay on selected */}
        {isSelected && (
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)" }} />
        )}

        {/* Favourite heart */}
        <button
          type="button"
          onClick={handleFavorite}
          className="absolute top-2 right-2 h-8 w-8 rounded-full flex items-center justify-center text-sm transition-all hover:scale-110"
          style={{
            opacity       : isSelected ? 1 : undefined,
            background    : isFav ? "rgba(239,68,68,0.9)" : "rgba(0,0,0,0.55)",
            backdropFilter: "blur(8px)",
            color         : isFav ? "#fff" : "rgba(255,255,255,0.75)",
            border        : isFav ? "none" : "1px solid rgba(255,255,255,0.2)",
          }}
          title={isFav ? "Remove from favorites" : "Save to favorites"}
        >
          {isFav ? "♥" : "♡"}
        </button>

        {/* Google Maps link (selected only) */}
        {isSelected && googleUrl && (
          <a
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-2 right-2 text-[10px] px-2.5 py-1 rounded-full font-medium"
            style={{ background: "rgba(232,245,66,0.85)", color: "#000" }}
          >
            Open in Maps ↗
          </a>
        )}
      </div>

      {/* ── Body ── */}
      <div className="p-4 space-y-3">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-display font-semibold text-white leading-tight"
              style={{ fontSize: isSelected ? "1.05rem" : "0.95rem", transition: "font-size 0.3s" }}>
              {name}
            </h3>
            {address && (
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>📍 {address}</p>
            )}
            {rating != null && (
              <div className="flex items-center gap-1.5">
                <Stars rating={rating} />
                <span className="text-xs" style={{ color: "#f59e0b" }}>{rating.toFixed(1)}</span>
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>/ 5</span>
              </div>
            )}
          </div>

          {/* Score badge */}
          <div className="flex-shrink-0 flex flex-col items-center justify-center rounded-xl px-3 py-2 min-w-[52px]"
            style={{ background: "rgba(232,245,66,0.07)", border: `1px solid ${scoreColor}40` }}>
            <span className="text-[10px] uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>Score</span>
            <span className="font-display text-xl font-bold leading-none mt-0.5" style={{ color: scoreColor }}>
              {Math.round(score)}
            </span>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {openNow !== undefined && (
            <span className="text-[10px] px-2.5 py-1 rounded-full font-medium"
              style={{
                background: openNow ? "rgba(52,211,153,0.1)" : "rgba(239,68,68,0.1)",
                border    : openNow ? "1px solid rgba(52,211,153,0.25)" : "1px solid rgba(239,68,68,0.25)",
                color     : openNow ? "#6ee7b7" : "#fca5a5",
              }}>
              {openNow ? "● Open now" : "● Closed"}
            </span>
          )}
          {Array.isArray(reasons) && reasons.slice(0, 3).map((r) => (
            <span key={r} className="text-[10px] px-2.5 py-1 rounded-full"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}>
              ✓ {r}
            </span>
          ))}
        </div>

        {/* ── Reviews (selected only) ── */}
        {isSelected && (
          <div
            className="pt-3 space-y-3"
            style={{ borderTop: "1px solid rgba(255,255,255,0.07)", transition: "all 0.3s ease" }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[10px] uppercase tracking-[0.2em] font-medium"
              style={{ color: "rgba(255,255,255,0.35)" }}>
              Reviews
            </p>

            {reviewsLoading && (
              <div className="flex items-center gap-2 py-2">
                <div className="h-3.5 w-3.5 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: "rgba(232,245,66,0.4)", borderTopColor: "var(--accent)" }} />
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>Loading reviews…</span>
              </div>
            )}

            {!reviewsLoading && reviews?.length === 0 && (
              <p className="text-xs py-1" style={{ color: "rgba(255,255,255,0.25)" }}>
                No reviews available for this place.
              </p>
            )}

            {!reviewsLoading && reviews?.map((rv, idx) => (
              <div key={idx} className="rounded-xl p-3 space-y-1.5"
                style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {rv.profilePhotoUrl ? (
                      <img src={rv.profilePhotoUrl} alt={rv.authorName}
                        className="h-6 w-6 rounded-full object-cover flex-shrink-0" />
                    ) : (
                      <div className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                        style={{ background: "var(--accent)", color: "#000" }}>
                        {(rv.authorName || "?")[0].toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-medium truncate">{rv.authorName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <Stars rating={rv.rating} />
                    <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                      {rv.relativeTimeDescription}
                    </span>
                  </div>
                </div>
                {rv.text && (
                  <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                    {rv.text.length > 220 ? rv.text.slice(0, 220) + "…" : rv.text}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default PlaceCard;
