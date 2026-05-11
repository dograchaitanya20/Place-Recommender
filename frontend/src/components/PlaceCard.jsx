import { useAuth } from "../contexts/AuthContext";
import { useFavorites } from "../hooks/useFavorites";
import { useToast } from "../contexts/ToastContext";
import { useNavigate } from "react-router-dom";

function PlaceCard({ place, isSelected = false, onClick }) {
  const { name, score, reasons, snapshot } = place;

  const rating = snapshot?.rating;
  const address = snapshot?.address;
  const openNow = snapshot?.openNow;

  const firstPhotoRef = snapshot?.photos?.[0]?.photoReference;
  const apiKey = import.meta.env.VITE_GOOGLE_PLACES_API_KEY;
  const photoUrl =
    firstPhotoRef && apiKey
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=600&photo_reference=${encodeURIComponent(firstPhotoRef)}&key=${apiKey}`
      : null;

  const scoreColor =
    score >= 80 ? "#e8f542" : score >= 60 ? "rgba(232,245,66,0.7)" : "rgba(255,255,255,0.4)";

  const { isAuth } = useAuth();
  const { favoriteIds, toggle } = useFavorites();
  const toast = useToast();
  const navigate = useNavigate();
  const isFav = favoriteIds.has(place.placeId);

  async function handleFavorite(e) {
    e.stopPropagation();
    if (!isAuth) { toast.info("Sign in to save favorites."); navigate("/login"); return; }
    const ok = await toggle(place);
    if (ok) toast.success(isFav ? "Removed from favorites." : "Saved to favorites!");
    else toast.error("Could not update. Try again.");
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left rounded-2xl overflow-hidden transition-all duration-200 group"
      style={{
        background: isSelected ? "rgba(232,245,66,0.06)" : "rgba(255,255,255,0.03)",
        border: isSelected ? "1px solid rgba(232,245,66,0.4)" : "1px solid rgba(255,255,255,0.07)",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.background = "rgba(255,255,255,0.03)";
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)";
        }
      }}
    >
      {/* Photo strip */}
      <div className="w-full h-36 overflow-hidden relative">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs"
            style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #111 100%)", color: "rgba(255,255,255,0.2)" }}>
            No photo
          </div>
        )}
        {/* Favorite heart */}
        <button
          type="button"
          onClick={handleFavorite}
          className="absolute top-2 right-2 h-8 w-8 rounded-full flex items-center justify-center text-sm transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
          style={{
            background: isFav ? "rgba(239,68,68,0.9)" : "rgba(0,0,0,0.5)",
            backdropFilter: "blur(8px)",
            color: isFav ? "#fff" : "rgba(255,255,255,0.7)",
            border: isFav ? "none" : "1px solid rgba(255,255,255,0.2)"
          }}
          title={isFav ? "Remove from favorites" : "Save to favorites"}
        >
          {isFav ? "♥" : "♡"}
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h3 className="font-display font-semibold text-base text-white leading-tight truncate">{name}</h3>
            {address && (
              <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.4)" }}>📍 {address}</p>
            )}
            {rating != null && (
              <div className="flex items-center gap-1 text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                ⭐ <span style={{ color: "#f59e0b" }}>{rating.toFixed(1)}</span>&nbsp;/ 5
              </div>
            )}
          </div>

          {/* Score badge */}
          <div className="flex-shrink-0 flex flex-col items-center justify-center rounded-xl px-3 py-2 min-w-[52px]"
            style={{ background: "rgba(232,245,66,0.07)", border: `1px solid ${scoreColor}30` }}>
            <span className="text-[10px] uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>Score</span>
            <span className="font-display text-xl font-bold leading-none mt-0.5" style={{ color: scoreColor }}>
              {Math.round(score)}
            </span>
          </div>
        </div>

        {/* Tags row */}
        <div className="flex flex-wrap gap-1.5">
          {openNow !== undefined && (
            <span className="text-[10px] px-2.5 py-1 rounded-full font-medium"
              style={{
                background: openNow ? "rgba(52,211,153,0.1)" : "rgba(239,68,68,0.1)",
                border: openNow ? "1px solid rgba(52,211,153,0.25)" : "1px solid rgba(239,68,68,0.25)",
                color: openNow ? "#6ee7b7" : "#fca5a5"
              }}>
              {openNow ? "● Open now" : "● Closed"}
            </span>
          )}
          {Array.isArray(reasons) &&
            reasons.slice(0, 3).map((reason) => (
              <span key={reason} className="text-[10px] px-2.5 py-1 rounded-full"
                style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}>
                ✓ {reason}
              </span>
            ))}
        </div>
      </div>
    </button>
  );
}

export default PlaceCard;
