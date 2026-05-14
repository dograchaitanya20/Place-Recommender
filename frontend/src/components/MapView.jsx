import {
  GoogleMap,
  Marker,
  DirectionsRenderer,
  useLoadScript,
} from "@react-google-maps/api";
import { useEffect, useRef, useMemo, useState, useCallback } from "react";

const LIBRARIES = ["places"];

const MAP_OPTIONS = {
  streetViewControl: false,
  mapTypeControl: false,
  fullscreenControl: false,
  gestureHandling: "cooperative",
  zoomControlOptions: { position: 9 },
  styles: [
    { elementType: "geometry", stylers: [{ color: "#1a1a2e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#0a0a0a" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#a0a0a0" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a2a3e" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#666" }] },
    { featureType: "poi", elementType: "geometry", stylers: [{ color: "#1e1e2f" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#0d1b2a" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
  ],
};

const DIRECTIONS_OPTIONS = {
  suppressMarkers: true,      // we draw our own markers
  polylineOptions: {
    strokeColor: "#e8f542",        // accent yellow
    strokeOpacity: 0.85,
    strokeWeight: 5,
  },
};

const TRAVEL_MODES = [
  { label: "🚶 Walk", value: "WALKING" },
  { label: "🚗 Drive", value: "DRIVING" },
  { label: "🚲 Bike", value: "BICYCLING" },
];

function MapView({ places = [], center, userLocation, selectedPlaceId, onMarkerClick }) {
  const mapRef = useRef(null);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_PLACES_API_KEY,
    libraries: LIBRARIES,
  });

  // ── Directions state ───────────────────────────────────────────────
  const [directions, setDirections] = useState(null);
  const [travelMode, setTravelMode] = useState("WALKING");
  const [routeInfo, setRouteInfo] = useState(null);   // { distance, duration }
  const [routeError, setRouteError] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);

  // selected place object
  const selectedPlace = useMemo(
    () => places.find((p) => p.placeId === selectedPlaceId),
    [places, selectedPlaceId]
  );

  // ── Fetch directions whenever selection / travelMode changes ───────
  useEffect(() => {
    setDirections(null);
    setRouteInfo(null);
    setRouteError(false);

    if (!isLoaded || !selectedPlace || !userLocation?.lat || !userLocation?.lng) return;

    const destLat = selectedPlace?.snapshot?.location?.lat;
    const destLng = selectedPlace?.snapshot?.location?.lng;
    if (typeof destLat !== "number" || typeof destLng !== "number") return;

    setRouteLoading(true);

    const service = new window.google.maps.DirectionsService();
    service.route(
      {
        origin: { lat: userLocation.lat, lng: userLocation.lng },
        destination: { lat: destLat, lng: destLng },
        travelMode: window.google.maps.TravelMode[travelMode],
      },
      (result, status) => {
        setRouteLoading(false);
        if (status === "OK") {
          setDirections(result);
          const leg = result.routes?.[0]?.legs?.[0];
          if (leg) {
            setRouteInfo({
              distance: leg.distance?.text,
              duration: leg.duration?.text,
            });
          }
        } else {
          setRouteError(true);
        }
      }
    );
  }, [selectedPlace, userLocation, travelMode, isLoaded]);

  // ── Fit bounds on first load (no selection) ────────────────────────
  useEffect(() => {
    if (!mapRef.current || !isLoaded || selectedPlaceId) return;

    const bounds = new window.google.maps.LatLngBounds();
    let hasPoints = false;

    places.forEach((place) => {
      const lat = place?.snapshot?.location?.lat;
      const lng = place?.snapshot?.location?.lng;
      if (typeof lat === "number" && typeof lng === "number") {
        bounds.extend({ lat, lng });
        hasPoints = true;
      }
    });

    if (userLocation?.lat && userLocation?.lng) {
      bounds.extend({ lat: userLocation.lat, lng: userLocation.lng });
      hasPoints = true;
    }

    if (hasPoints) {
      mapRef.current.fitBounds(bounds, { top: 40, bottom: 40, left: 40, right: 40 });
    }
  }, [places, userLocation, isLoaded, selectedPlaceId]);

  const containerStyle = useMemo(
    () => ({ width: "100%", height: "100%", position: "absolute", inset: 0 }),
    []
  );

  const onLoad = useCallback((map) => { mapRef.current = map; }, []);

  // ── Loading state ──────────────────────────────────────────────────
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full gap-2"
        style={{ color: "rgba(255,255,255,0.4)" }}>
        <div className="h-4 w-4 rounded-full border-2 animate-spin"
          style={{ borderColor: "rgba(232,245,66,0.3)", borderTopColor: "var(--accent)" }} />
        <span className="text-sm">Loading map…</span>
      </div>
    );
  }

  return (
    <>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={14}
        onLoad={onLoad}
        options={MAP_OPTIONS}
      >
        {/* ── Place markers ── */}
        {places.map((place) => {
          const lat = place?.snapshot?.location?.lat;
          const lng = place?.snapshot?.location?.lng;
          if (typeof lat !== "number" || typeof lng !== "number") return null;

          const isSelected = selectedPlaceId === place.placeId;

          return (
            <Marker
              key={place.placeId}
              position={{ lat, lng }}
              onClick={() => onMarkerClick?.(place.placeId)}
              zIndex={isSelected ? 999 : 1}
              animation={isSelected ? window.google.maps.Animation.BOUNCE : undefined}
              icon={{
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: isSelected ? 13 : 9,
                fillColor: isSelected ? "#e8f542" : "#ffffff",
                fillOpacity: 1,
                strokeColor: isSelected ? "#000" : "#444",
                strokeWeight: isSelected ? 2.5 : 1.5,
              }}
              label={
                isSelected
                  ? { text: "✦", color: "#000", fontSize: "9px", fontWeight: "bold" }
                  : undefined
              }
            />
          );
        })}

        {/* ── User location (blue dot) ── */}
        {userLocation?.lat && userLocation?.lng && (
          <Marker
            position={{ lat: userLocation.lat, lng: userLocation.lng }}
            title="Your location"
            zIndex={1000}
            icon={{
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#3b82f6",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2.5,
            }}
          />
        )}

        {/* ── Route polyline ── */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={DIRECTIONS_OPTIONS}
          />
        )}
      </GoogleMap>

      {/* ── Route info overlay (bottom of map) ── */}
      {selectedPlace && userLocation && (
        <div
          className="absolute bottom-0 left-0 right-0 z-10 px-4 py-3 flex items-center justify-between flex-wrap gap-2"
          style={{
            background: "rgba(10,10,10,0.85)",
            backdropFilter: "blur(12px)",
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Travel mode selector */}
          <div className="flex gap-1.5">
            {TRAVEL_MODES.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setTravelMode(m.value)}
                className="text-[11px] px-2.5 py-1 rounded-full transition-all"
                style={{
                  background: travelMode === m.value ? "var(--accent)" : "rgba(255,255,255,0.07)",
                  color: travelMode === m.value ? "#000" : "rgba(255,255,255,0.6)",
                  border: travelMode === m.value
                    ? "1px solid var(--accent)"
                    : "1px solid rgba(255,255,255,0.1)",
                  fontWeight: travelMode === m.value ? 600 : 400,
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Route result */}
          <div className="flex items-center gap-3">
            {routeLoading && (
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full border border-t-transparent animate-spin"
                  style={{ borderColor: "rgba(232,245,66,0.4)", borderTopColor: "var(--accent)" }} />
                <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.4)" }}>
                  Calculating route…
                </span>
              </div>
            )}

            {!routeLoading && routeError && (
              <span className="text-[11px]" style={{ color: "#fca5a5" }}>
                Route unavailable
              </span>
            )}

            {!routeLoading && routeInfo && (
              <>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>
                    Distance
                  </span>
                  <span className="text-sm font-semibold font-display" style={{ color: "var(--accent)" }}>
                    {routeInfo.distance}
                  </span>
                </div>
                <div className="w-px h-4" style={{ background: "rgba(255,255,255,0.12)" }} />
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.35)" }}>
                    ETA
                  </span>
                  <span className="text-sm font-semibold font-display" style={{ color: "#fff" }}>
                    {routeInfo.duration}
                  </span>
                </div>
              </>
            )}

            {!routeLoading && !routeInfo && !routeError && (
              <span className="text-[11px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                Select a place to see route
              </span>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default MapView;