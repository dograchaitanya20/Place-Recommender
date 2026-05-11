import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { fetchRecommendations } from "../services/api.js";
import { useAuth } from "../contexts/AuthContext.jsx";

const HERO_BG = "/hero-bg.png";

function HomePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const prefill = location.state || {};
  const [moodText, setMoodText] = useState(prefill.prefillMood || "");
  const [radius, setRadius] = useState(prefill.prefillRadius || 1500);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!moodText.trim()) { setError("Please describe your mood or what you're looking for."); return; }
    if (!navigator.geolocation) { setError("Geolocation is not supported in this browser."); return; }

    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const results = await fetchRecommendations({
            location: { lat: latitude, lng: longitude },
            radius,
            mood: moodText,
            preferences: user?.preferences || {}
          });
          // Pass results via route state to explore page
          navigate("/explore", { state: { results, mood: moodText } });
        } catch (err) {
          setError(err.message || "Failed to fetch recommendations.");
        } finally {
          setIsLoading(false);
        }
      },
      (geoError) => {
        setIsLoading(false);
        setError(geoError.message || "Unable to access your location.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const radiusOptions = [500, 1000, 1500, 3000, 5000];

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img src={HERO_BG} alt="" className="w-full h-full object-cover" style={{ filter: "brightness(0.55)" }}
          onError={(e) => { e.currentTarget.style.display = "none"; }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 25% 55%, #1a1a1a 0%, #0a0a0a 100%)", zIndex: -1 }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, transparent 35%, rgba(10,10,10,0.85) 70%, #0a0a0a 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,10,10,0.2) 0%, transparent 30%, rgba(10,10,10,0.7) 100%)" }} />
      </div>

      <div className="relative z-10 flex flex-1 items-center min-h-screen px-8 md:px-16 lg:px-24">
        <div className="w-full grid lg:grid-cols-2 gap-16 items-center">
          {/* Left hero text */}
          <div className="space-y-6 pt-24 lg:pt-0">
            <div className="anim-fade-up flex items-center gap-3">
              <div className="h-px w-10" style={{ background: "var(--accent)" }} />
              <span className="text-xs tracking-[0.25em] uppercase font-medium" style={{ color: "var(--accent)" }}>
                AI-Powered Discovery
              </span>
            </div>

            <h1 className="font-display anim-fade-up-d1 leading-none" style={{ fontSize: "clamp(3rem, 6vw, 5.5rem)", fontWeight: 700 }}>
              Find the<br />
              <span style={{ color: "var(--accent)" }}>perfect</span><br />
              place nearby
            </h1>

            <p className="anim-fade-up-d2 max-w-sm text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.5)" }}>
              Tell us how you're feeling and our AI matches you with nearby places
              ranked by mood fit, rating, distance, and whether they're open right now.
            </p>

            {user && (
              <p className="anim-fade-up-d3 text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                Welcome back, <span style={{ color: "var(--accent)" }}>{user.name || user.email}</span> ✦
              </p>
            )}
          </div>

          {/* Right form */}
          <div className="anim-fade-up-d2">
            <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-6"
              style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.2em] font-medium" style={{ color: "var(--accent)" }}>Start here</p>
                <h2 className="font-display text-xl font-semibold">What are you in the mood for?</h2>
              </div>

              <div className="space-y-2">
                <label className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>Describe your mood</label>
                <textarea
                  ref={textareaRef}
                  rows={3}
                  value={moodText}
                  onChange={(e) => setMoodText(e.target.value)}
                  placeholder="e.g. romantic dinner for two, chill café with great wifi, fun night out with friends…"
                  className="w-full text-sm text-white placeholder:text-white/25 resize-none rounded-2xl px-4 py-3 focus:outline-none transition-colors"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", lineHeight: 1.6 }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.5)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs tracking-wide uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>Search radius</label>
                <div className="flex gap-2 flex-wrap">
                  {radiusOptions.map((r) => (
                    <button key={r} type="button" onClick={() => setRadius(r)}
                      className="text-xs px-3 py-1.5 rounded-full transition-all font-medium"
                      style={{
                        background: radius === r ? "var(--accent)" : "rgba(255,255,255,0.05)",
                        color: radius === r ? "#000" : "rgba(255,255,255,0.6)",
                        border: radius === r ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.08)"
                      }}>
                      {r >= 1000 ? `${r / 1000} km` : `${r} m`}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="text-xs rounded-xl px-4 py-3"
                  style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.25)", color: "#fca5a5" }}>
                  {error}
                </div>
              )}

              <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                📍 We'll use your current location — no storage, no tracking.
              </p>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 rounded-2xl font-display font-semibold text-sm tracking-wide transition-all active:scale-[0.98]"
                style={{ background: isLoading ? "rgba(232,245,66,0.3)" : "var(--accent)", color: "#000", letterSpacing: "0.05em" }}>
                {isLoading ? <LoadingSpinner label="Finding places…" dark /> : "Get recommendations →"}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Scroll arrow */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
        style={{ color: "rgba(255,255,255,0.3)" }}>
        <span className="text-[10px] tracking-widest uppercase">Scroll</span>
        <div className="h-8 w-8 rounded-full flex items-center justify-center text-black text-sm font-bold"
          style={{ background: "var(--accent)", animation: "bounce-down 2s ease-in-out infinite" }}>
          ↓
        </div>
      </div>
    </div>
  );
}

export default HomePage;
