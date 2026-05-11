import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { apiUpdateProfile } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";

const PLACE_TYPES = [
  "restaurant", "cafe", "bar", "park", "museum", "gym", "spa",
  "night_club", "shopping_mall", "library", "art_gallery", "amusement_park"
];

const TYPE_LABELS = {
  restaurant: "🍽 Restaurant", cafe: "☕ Café", bar: "🍺 Bar", park: "🌿 Park",
  museum: "🏛 Museum", gym: "💪 Gym", spa: "🧖 Spa", night_club: "🎵 Night Club",
  shopping_mall: "🛍 Shopping", library: "📚 Library", art_gallery: "🎨 Art Gallery",
  amusement_park: "🎢 Amusement Park"
};

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || "");
  const [maxDistance, setMaxDistance] = useState(user?.preferences?.maxDistanceMeters || 3000);
  const [liked, setLiked] = useState(new Set(user?.preferences?.likedTypes || []));
  const [disliked, setDisliked] = useState(new Set(user?.preferences?.dislikedTypes || []));
  const [saving, setSaving] = useState(false);

  function toggleType(type, setFn, otherFn) {
    setFn((prev) => {
      const next = new Set(prev);
      if (next.has(type)) next.delete(type);
      else { next.add(type); otherFn((o) => { const on = new Set(o); on.delete(type); return on; }); }
      return next;
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiUpdateProfile({
        name,
        preferences: {
          likedTypes: [...liked],
          dislikedTypes: [...disliked],
          maxDistanceMeters: maxDistance
        }
      });
      await refreshUser();
      toast.success("Profile saved!");
    } catch (err) {
      toast.error(err.message || "Could not save profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen pt-24 px-6 md:px-12 max-w-3xl mx-auto pb-16" style={{ background: "var(--bg)" }}>
      {/* Header */}
      <div className="mb-10 anim-fade-up">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-px w-8" style={{ background: "var(--accent)" }} />
          <span className="text-xs tracking-[0.2em] uppercase font-medium" style={{ color: "var(--accent)" }}>
            Account
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold">Your Profile</h1>
        <p className="mt-1 text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
          {user?.email}
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Name */}
        <div className="glass rounded-3xl p-7 space-y-4 anim-fade-up-d1">
          <h2 className="font-display font-semibold text-lg">Personal info</h2>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>Display name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full text-sm text-white placeholder:text-white/25 rounded-2xl px-4 py-3 focus:outline-none"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.5)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>
        </div>

        {/* Search preferences */}
        <div className="glass rounded-3xl p-7 space-y-5 anim-fade-up-d2">
          <h2 className="font-display font-semibold text-lg">Search preferences</h2>

          {/* Max distance */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
                Default search radius
              </label>
              <span className="text-sm font-medium" style={{ color: "var(--accent)" }}>
                {maxDistance >= 1000 ? `${maxDistance / 1000} km` : `${maxDistance} m`}
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={10000}
              step={500}
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full h-1 rounded-full appearance-none cursor-pointer"
              style={{ accentColor: "var(--accent)" }}
            />
            <div className="flex justify-between text-[10px]" style={{ color: "rgba(255,255,255,0.25)" }}>
              <span>500 m</span><span>5 km</span><span>10 km</span>
            </div>
          </div>

          {/* Place type preferences */}
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
              Places I enjoy
            </p>
            <div className="flex flex-wrap gap-2">
              {PLACE_TYPES.map((type) => {
                const isLiked = liked.has(type);
                const isDisliked = disliked.has(type);
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      if (isLiked) toggleType(type, setLiked, setDisliked);
                      else if (!isDisliked) toggleType(type, setLiked, setDisliked);
                    }}
                    className="text-xs px-3 py-1.5 rounded-full transition-all"
                    style={{
                      background: isLiked ? "var(--accent)" : "rgba(255,255,255,0.04)",
                      color: isLiked ? "#000" : "rgba(255,255,255,0.5)",
                      border: isLiked ? "1px solid var(--accent)" : "1px solid rgba(255,255,255,0.08)",
                      fontWeight: isLiked ? 600 : 400
                    }}
                  >
                    {TYPE_LABELS[type]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
              Places I avoid
            </p>
            <div className="flex flex-wrap gap-2">
              {PLACE_TYPES.map((type) => {
                const isDisliked = disliked.has(type);
                const isLiked = liked.has(type);
                if (isLiked) return null;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleType(type, setDisliked, setLiked)}
                    className="text-xs px-3 py-1.5 rounded-full transition-all"
                    style={{
                      background: isDisliked ? "rgba(239,68,68,0.15)" : "rgba(255,255,255,0.04)",
                      color: isDisliked ? "#fca5a5" : "rgba(255,255,255,0.5)",
                      border: isDisliked ? "1px solid rgba(239,68,68,0.4)" : "1px solid rgba(255,255,255,0.08)"
                    }}
                  >
                    {TYPE_LABELS[type]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Save button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-4 rounded-2xl font-display font-semibold text-sm tracking-wide transition-all active:scale-[0.98]"
          style={{ background: saving ? "rgba(232,245,66,0.4)" : "var(--accent)", color: "#000" }}
        >
          {saving ? <LoadingSpinner label="Saving…" dark /> : "Save preferences →"}
        </button>
      </form>
    </div>
  );
}
