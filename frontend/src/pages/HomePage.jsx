import { useState, useRef, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { fetchRecommendations } from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const HERO_BG = "/hero-bg.png";
const GEOCODE_URL = "https://nominatim.openstreetmap.org/search";

// Free geocoding via Nominatim (no API key needed)
async function geocodeCity(city) {
  const url = `${GEOCODE_URL}?q=${encodeURIComponent(city)}&format=json&limit=1`;
  const res  = await fetch(url, { headers: { "Accept-Language": "en" } });
  const data = await res.json();
  if (!data || data.length === 0) throw new Error("City not found. Try a different name.");
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
}

const RADIUS_OPTIONS = [500, 1000, 1500, 3000, 5000];

function HomePage() {
  const location = useLocation();
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const prefill = location.state || {};
  const [moodText,     setMoodText]     = useState(prefill.prefillMood  || "");
  const [radius,       setRadius]       = useState(prefill.prefillRadius || 1500);
  const [isLoading,    setIsLoading]    = useState(false);
  const [error,        setError]        = useState("");

  // Fallback location mode
  const [geoFailed,    setGeoFailed]    = useState(false);
  const [cityInput,    setCityInput]    = useState("");

  const textareaRef = useRef(null);

  // ── Core search (given lat/lng) ─────────────────────────────────
  const doSearch = useCallback(async (lat, lng) => {
    const results = await fetchRecommendations({
      location   : { lat, lng },
      radius,
      mood       : moodText,
      preferences: user?.preferences || {}
    });
    navigate("/explore", {
      state: {
        results,
        mood        : moodText,
        userLocation: { lat, lng },
      },
    });
  }, [radius, moodText, user, navigate]);

  // ── Submit handler ───────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!moodText.trim()) {
      setError("Please describe your mood or what you're looking for.");
      return;
    }

    setIsLoading(true);

    // If user already chose city fallback
    if (geoFailed) {
      if (!cityInput.trim()) { setError("Please enter a city or area name."); setIsLoading(false); return; }
      try {
        const { lat, lng } = await geocodeCity(cityInput.trim());
        await doSearch(lat, lng);
      } catch (err) {
        setError(err.message || "Could not locate that city.");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Try GPS first
    if (!navigator.geolocation) {
      setGeoFailed(true);
      setError("Geolocation not supported. Please enter a city below.");
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          await doSearch(latitude, longitude);
        } catch (err) {
          setError(err.message || "Failed to fetch recommendations.");
        } finally {
          setIsLoading(false);
        }
      },
      (geoError) => {
        // GPS failed / denied / timed out → show city fallback
        setIsLoading(false);
        setGeoFailed(true);
        setError("Could not get your GPS location. Enter a city or area instead:");
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
    );
  };

  const inputBorder = "1px solid rgba(255,255,255,0.08)";
  const inputBorderActive = "rgba(232,245,66,0.5)";

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      {/* ── Background ── */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_BG}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: "brightness(0.55)" }}
          onError={(e) => { e.currentTarget.style.display = "none"; }}
        />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 25% 55%, #1a1a1a 0%, #0a0a0a 100%)", zIndex: -1 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, transparent 35%, rgba(10,10,10,0.85) 70%, #0a0a0a 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,10,10,0.2) 0%, transparent 30%, rgba(10,10,10,0.7) 100%)" }} />
      </div>

      <div className="relative z-10 flex flex-1 items-center min-h-screen px-8 md:px-16 lg:px-24">
        <div className="w-full grid lg:grid-cols-2 gap-16 items-center">

          {/* ── Left hero text ── */}
          <div className="space-y-6 pt-24 lg:pt-0">
            <div className="anim-fade-up flex items-center gap-3">
              <div className="h-px w-10" style={{ background: "var(--accent)" }} />
              <span className="text-xs tracking-[0.25em] uppercase font-medium" style={{ color: "var(--accent)" }}>
                AI-Powered Discovery
              </span>
            </div>

            <h1
              className="font-display anim-fade-up-d1 leading-none"
              style={{ fontSize: "clamp(3rem, 6vw, 5.5rem)", fontWeight: 700 }}
            >
              Find the<br />
              <span style={{ color: "var(--accent)" }}>perfect</span><br />
              place nearby
            </h1>

            <p className="anim-fade-up-d2 max-w-sm text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
              Tell us how you're feeling and our AI matches you with nearby places
              ranked by mood fit, rating, distance, and open status.
            </p>

            {user && (
              <p className="anim-fade-up-d3 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                Welcome back,{" "}
                <span style={{ color: "var(--accent)" }}>{user.name || user.email}</span> ✦
              </p>
            )}
          </div>

          {/* ── Right form ── */}
          <div className="anim-fade-up-d2">
            <form
              onSubmit={handleSubmit}
              className="glass rounded-3xl p-8 space-y-6"
              style={{ border: inputBorder }}
            >
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] font-medium" style={{ color: "var(--accent)" }}>
                  Start here
                </p>
                <h2 className="font-display text-xl font-semibold">What are you in the mood for?</h2>
              </div>

              {/* Mood textarea */}
              <div className="space-y-2">
                <label className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>
                  Describe your mood
                </label>
                <textarea
                  ref={textareaRef}
                  rows={3}
                  value={moodText}
                  onChange={(e) => setMoodText(e.target.value)}
                  placeholder="e.g. romantic dinner for two, chill café with great wifi, fun night out with friends…"
                  className="w-full text-sm text-white placeholder:text-white/25 resize-none rounded-2xl px-4 py-3 focus:outline-none transition-colors"
                  style={{ background: "rgba(255,255,255,0.05)", border: inputBorder, lineHeight: 1.6 }}
                  onFocus={(e)  => (e.currentTarget.style.borderColor = inputBorderActive)}
                  onBlur={(e)   => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
                />
              </div>

              {/* Radius pills */}
              <div className="space-y-2">
                <label className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>
                  Search radius
                </label>
                <div className="flex gap-2 flex-wrap">
                  {RADIUS_OPTIONS.map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRadius(r)}
                      className="text-xs px-3 py-1.5 rounded-full transition-all font-medium"
                      style={{
                        background: radius === r ? "var(--accent)" : "rgba(255,255,255,0.05)",
                        color     : radius === r ? "#000" : "rgba(255,255,255,0.6)",
                        border    : radius === r ? "1px solid var(--accent)" : inputBorder,
                      }}
                    >
                      {r >= 1000 ? `${r / 1000} km` : `${r} m`}
                    </button>
                  ))}
                </div>
              </div>

              {/* City fallback input (shown only after GPS fails) */}
              {geoFailed && (
                <div className="space-y-2">
                  <label className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>
                    Your city / area
                  </label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="e.g. Mumbai, Connaught Place Delhi, HSR Layout Bangalore…"
                    className="w-full text-sm text-white placeholder:text-white/25 rounded-2xl px-4 py-3 focus:outline-none"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(232,245,66,0.3)" }}
                    onFocus={(e)  => (e.currentTarget.style.borderColor = inputBorderActive)}
                    onBlur={(e)   => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.3)")}
                    autoFocus
                  />
                  <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)" }}>
                    GPS unavailable — we'll search near the area you enter above.
                  </p>
                  <button
                    type="button"
                    onClick={() => { setGeoFailed(false); setError(""); setCityInput(""); }}
                    className="text-[10px] underline"
                    style={{ color: "rgba(255,255,255,0.3)" }}
                  >
                    Try GPS again
                  </button>
                </div>
              )}

              {/* Error */}
              {error && !geoFailed && (
                <div
                  className="text-xs rounded-xl px-4 py-3"
                  style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.25)", color: "#fca5a5" }}
                >
                  {error}
                </div>
              )}

              {/* Location note */}
              {!geoFailed && (
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                  📍 We'll use your device's GPS — no storage, no tracking.
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl font-display font-semibold text-sm tracking-wide transition-all active:scale-[0.98]"
                style={{
                  background   : isLoading ? "rgba(232,245,66,0.3)" : "var(--accent)",
                  color        : "#000",
                  letterSpacing: "0.05em",
                }}
              >
                {isLoading
                  ? <LoadingSpinner label="Finding places…" dark />
                  : "Get recommendations →"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Scroll arrow */}
      <div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        style={{ color: "rgba(255,255,255,0.3)" }}
      >
        <span className="text-[10px] tracking-widest uppercase">Scroll</span>
        <div
          className="h-8 w-8 rounded-full flex items-center justify-center text-black text-sm font-bold"
          style={{ background: "var(--accent)", animation: "bounce-down 2s ease-in-out infinite" }}
        >
          ↓
        </div>
      </div>
    </div>
  );
}

export default HomePage;
