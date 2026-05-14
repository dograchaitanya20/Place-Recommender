import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MapView from "../components/MapView";
import PlaceCard from "../components/PlaceCard.jsx";
import FilterPanel from "../components/FilterPanel.jsx";

function ExplorePage() {
  const location = useLocation();
  const navigate  = useNavigate();

  const results      = location.state?.results      || [];
  const userLocation = location.state?.userLocation || null; // { lat, lng } from HomePage

  const [radius,         setRadius]         = useState(1500);
  const [selectedPlaceId, setSelectedPlaceId] = useState(null);
  const [filterRating,   setFilterRating]   = useState(0);
  const [filterOpenNow,  setFilterOpenNow]  = useState(false);
  const cardRefs = useRef({});

  const hasResults = Array.isArray(results) && results.length > 0;

  // Filters
  const filtered = results.filter((p) => {
    if (filterOpenNow && !p.snapshot?.openNow) return false;
    if (filterRating > 0 && (p.snapshot?.rating || 0) < filterRating) return false;
    return true;
  });

  // Map center — user's location first, else first result
  const mapCenter =
    userLocation ||
    (hasResults && results[0]?.snapshot?.location
      ? { lat: results[0].snapshot.location.lat, lng: results[0].snapshot.location.lng }
      : null);

  const handleMarkerClick = (placeId) => {
    setSelectedPlaceId((prev) => (prev === placeId ? null : placeId));
    const ref = cardRefs.current[placeId];
    if (ref?.scrollIntoView) ref.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const handleCardClick = (place) => {
    setSelectedPlaceId((prev) => (prev === place.placeId ? null : place.placeId));
  };

  return (
    <div
      className="flex flex-col"
      style={{ background: "var(--bg)", height: "100vh", overflow: "hidden" }}
    >
      {/* ── Top bar ── */}
      <div
        className="flex-shrink-0 px-8 py-4 flex items-center justify-between"
        style={{ paddingTop: "4.5rem", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-3">
            <div className="h-px w-8" style={{ background: "var(--accent)" }} />
            <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "var(--accent)" }}>
              Explore
            </span>
          </div>
          <h2 className="font-display text-xl font-semibold">Recommended places</h2>
          <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
            Ranked by mood fit · rating · distance · open status
          </p>
        </div>

        <div className="flex items-center gap-3">
          {userLocation && (
            <span className="text-[10px] px-2.5 py-1 rounded-full"
              style={{ background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.3)", color: "#93c5fd" }}>
              📍 Location active
            </span>
          )}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-xs px-5 py-2 rounded-full font-medium transition-all hover:scale-105 active:scale-95"
            style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.7)" }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}
          >
            ← New search
          </button>
        </div>
      </div>

      {/* ── Filter strip ── */}
      <div
        className="flex-shrink-0 px-8 py-2.5 flex items-center gap-4 flex-wrap"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <FilterPanel radius={radius} onRadiusChange={setRadius} />

        {/* Rating pills */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] uppercase tracking-[0.2em] mr-1" style={{ color: "rgba(255,255,255,0.3)" }}>
            Rating
          </span>
          {[0, 3, 3.5, 4, 4.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFilterRating(r)}
              className="text-[11px] px-2.5 py-1 rounded-full transition-all"
              style={{
                background: filterRating === r ? "var(--accent)" : "rgba(255,255,255,0.04)",
                color     : filterRating === r ? "#000" : "rgba(255,255,255,0.5)",
                border    : filterRating === r ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.08)",
                fontWeight: filterRating === r ? 600 : 400,
              }}
            >
              {r === 0 ? "All" : `${r}+⭐`}
            </button>
          ))}
        </div>

        {/* Open now toggle */}
        <button
          type="button"
          onClick={() => setFilterOpenNow((v) => !v)}
          className="text-[11px] px-3 py-1 rounded-full transition-all"
          style={{
            background: filterOpenNow ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.04)",
            color     : filterOpenNow ? "#6ee7b7" : "rgba(255,255,255,0.5)",
            border    : filterOpenNow ? "1px solid rgba(52,211,153,0.3)" : "1px solid rgba(255,255,255,0.08)",
          }}
        >
          ● Open now
        </button>

        {hasResults && (
          <span className="text-[10px] ml-auto" style={{ color: "rgba(255,255,255,0.2)" }}>
            {filtered.length} / {results.length} places
          </span>
        )}
      </div>

      {/* ── Main split (fills remaining height) ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Map — LEFT half, fully contained */}
        <div
          className="relative"
          style={{ width: "50%", borderRight: "1px solid rgba(255,255,255,0.06)" }}
        >
          {mapCenter ? (
            <MapView
              places={filtered}
              center={mapCenter}
              userLocation={userLocation}
              selectedPlaceId={selectedPlaceId}
              onMarkerClick={handleMarkerClick}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-3">
                <p className="text-4xl" style={{ color: "rgba(255,255,255,0.07)" }}>🗺</p>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
                  No map location available.<br />Search for places first.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="text-xs px-4 py-2 rounded-full"
                  style={{ background: "var(--accent)", color: "#000", fontWeight: 600 }}
                >
                  Start searching →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Cards — RIGHT half, scrollable */}
        <div style={{ width: "50%", display: "flex", flexDirection: "column" }}>
          {/* Column header */}
          <div
            className="flex-shrink-0 px-6 py-2.5 flex items-center justify-between"
            style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
          >
            <span className="text-[10px] font-medium uppercase tracking-[0.2em]" style={{ color: "rgba(255,255,255,0.3)" }}>
              Places list
            </span>
            {hasResults && (
              <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.2)" }}>
                {filtered.length} found · click a card to see reviews
              </span>
            )}
          </div>

          {/* Scrollable list */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {!hasResults ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                <span className="text-4xl" style={{ color: "rgba(255,255,255,0.08)" }}>✦</span>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
                  No recommendations yet.<br />Go home and describe your mood.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="text-xs px-4 py-2 rounded-full"
                  style={{ background: "var(--accent)", color: "#000", fontWeight: 600 }}
                >
                  Search places →
                </button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
                  No places match your current filters.
                </p>
                <button
                  onClick={() => { setFilterRating(0); setFilterOpenNow(false); }}
                  className="text-xs px-4 py-2 rounded-full"
                  style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)" }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filtered.map((place, i) => (
                <div
                  key={place.placeId}
                  ref={(el) => { cardRefs.current[place.placeId] = el; }}
                  style={{ animation: `fade-in-up 0.4s ${i * 55}ms ease both` }}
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
    </div>
  );
}

export default ExplorePage;
