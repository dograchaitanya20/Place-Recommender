import { useRef, useState } from "react";
import MapView from "../components/MapView";
import PlaceCard from "../components/PlaceCard.jsx";
import FilterPanel from "../components/FilterPanel.jsx";
import { fetchPlaceDetails } from "../services/api";

function ResultsPage({ results, userLocation, onBack }) {
  const [radius, setRadius] = useState(1500);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [centerOverride, setCenterOverride] = useState(null);
  const [reviewsOpen, setReviewsOpen] = useState(false);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState("");
  const [activePlaceDetails, setActivePlaceDetails] = useState(null);
  const cardRefs = useRef({});

  const hasResults = Array.isArray(results) && results.length > 0;

  const defaultCenter =
    hasResults && results[0]?.snapshot?.location
      ? {
          lat: results[0].snapshot.location.lat,
          lng: results[0].snapshot.location.lng,
        }
      : null;

  const mapCenter = centerOverride || defaultCenter;

  const handleMarkerClick = (placeId) => {
    setSelectedPlaceId(placeId);
    const ref = cardRefs.current[placeId];
    if (ref?.scrollIntoView) {
      ref.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleCardClick = async (place) => {
    setSelectedPlaceId(place.placeId);
    const lat = place?.snapshot?.location?.lat;
    const lng = place?.snapshot?.location?.lng;
    if (typeof lat === "number" && typeof lng === "number") {
      setCenterOverride({ lat, lng });
    }

    setReviewsOpen(true);
    setReviewsLoading(true);
    setReviewsError("");
    setActivePlaceDetails(null);

    try {
      const details = await fetchPlaceDetails(place.placeId);
      setActivePlaceDetails(details);
    } catch (err) {
      setReviewsError(err.message || "Failed to load reviews");
    } finally {
      setReviewsLoading(false);
    }
  };

  return (
    <div
      className="flex flex-col h-screen pt-20 overflow-hidden"
      style={{ background: "var(--bg)" }}
    >
      {/* ── Top bar ─────────────────────────────────── */}
      <div
        className="px-8 py-5 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="anim-slide-left space-y-1">
          <div className="flex items-center gap-3">
            <div
              className="h-px w-8"
              style={{ background: "var(--accent)" }}
            />
            <span
              className="text-xs tracking-[0.2em] uppercase font-medium"
              style={{ color: "var(--accent)" }}
            >
              Results
            </span>
          </div>
          <h2 className="font-display text-2xl font-semibold">
            Recommended places
          </h2>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
            Ranked by mood fit, rating, distance and open status.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {hasResults && (
            <span
              className="text-xs tracking-widest uppercase"
              style={{ color: "rgba(255,255,255,0.35)" }}
            >
              {results.length} places
            </span>
          )}
          <button
            type="button"
            onClick={onBack}
            className="text-xs px-5 py-2.5 rounded-full font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.7)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--accent)";
              e.currentTarget.style.color = "var(--accent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
              e.currentTarget.style.color = "rgba(255,255,255,0.7)";
            }}
          >
            ← New search
          </button>
        </div>
      </div>

      {/* ── Filter strip ────────────────────────────── */}
      <FilterPanel radius={radius} onRadiusChange={setRadius} />

      {/* ── Main content area ───────────────────────── */}
      <div className="flex-1 flex gap-0 overflow-hidden min-h-0">
        {/* Map column */}
        <div
          className="w-1/2 overflow-hidden"
          style={{ borderRight: "1px solid rgba(255,255,255,0.06)" }}
        >
          {mapCenter ? (
            <MapView
              places={results}
              center={mapCenter}
              userLocation={userLocation}
              selectedPlaceId={selectedPlaceId}
              onMarkerClick={handleMarkerClick}
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <p
                className="text-sm"
                style={{ color: "rgba(255,255,255,0.35)" }}
              >
                No map location available.
              </p>
            </div>
          )}
        </div>

        {/* Results list column */}
        <div className="w-1/2 flex flex-col">
          {/* Column header */}
          <div
            className="px-6 py-3 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span
              className="text-[10px] font-medium uppercase tracking-[0.2em]"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              Places list
            </span>
            {hasResults && (
              <span
                className="text-[10px]"
                style={{ color: "rgba(255,255,255,0.2)" }}
              >
                {results.length} found
              </span>
            )}
          </div>

          {/* Scrollable list */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
            {!hasResults ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                <span
                  className="text-4xl"
                  style={{ color: "rgba(255,255,255,0.1)" }}
                >
                  ✦
                </span>
                <p
                  className="text-sm"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                >
                  No recommendations available.
                  <br />
                  Try a new search.
                </p>
              </div>
            ) : (
              results.map((place, i) => (
                <div
                  key={place.placeId}
                  ref={(el) => {
                    cardRefs.current[place.placeId] = el;
                  }}
                  style={{
                    animationDelay: `${i * 60}ms`,
                    animation: "fade-in-up 0.5s ease both",
                  }}
                >
                  <PlaceCard
                    place={place}
                    isSelected={selectedPlaceId === place.placeId}
                    onClick={() => handleCardClick(place)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {reviewsOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-2xl border border-white/15 bg-[#0e0e0e]">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">
                  {activePlaceDetails?.name || "Place reviews"}
                </h3>
                <p className="text-xs text-white/50">
                  {activePlaceDetails?.address || "Google reviews"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewsOpen(false)}
                className="text-sm px-3 py-1 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40"
              >
                Close
              </button>
            </div>

            <div className="p-5 overflow-y-auto max-h-[65vh] space-y-4">
              {reviewsLoading && (
                <p className="text-sm text-white/60">Loading reviews...</p>
              )}

              {!reviewsLoading && reviewsError && (
                <p className="text-sm text-rose-300">{reviewsError}</p>
              )}

              {!reviewsLoading &&
                !reviewsError &&
                (!activePlaceDetails?.reviews ||
                  activePlaceDetails.reviews.length === 0) && (
                  <p className="text-sm text-white/60">
                    No reviews available for this place.
                  </p>
                )}

              {!reviewsLoading &&
                !reviewsError &&
                Array.isArray(activePlaceDetails?.reviews) &&
                activePlaceDetails.reviews.map((review, idx) => (
                  <div
                    key={`${review.authorName || "user"}-${idx}`}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-white">
                        {review.authorName || "Anonymous"}
                      </p>
                      <span className="text-xs text-amber-300">
                        {"⭐".repeat(Math.max(0, Math.min(5, review.rating || 0)))}
                        {review.rating ? ` (${review.rating}/5)` : ""}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/45 mt-1">
                      {review.relativeTimeDescription || ""}
                    </p>
                    <p className="text-sm text-white/80 mt-2 leading-relaxed">
                      {review.text || "No review text."}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ResultsPage;