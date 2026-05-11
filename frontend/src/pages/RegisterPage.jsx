import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import LoadingSpinner from "../components/LoadingSpinner";

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Email and password are required."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      await register(email, password, name);
      toast.success("Account created! Welcome to PlaceAI 🎉");
      navigate("/");
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20" style={{ background: "var(--bg)" }}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(232,245,66,0.06) 0%, transparent 70%)" }} />
      </div>

      <div className="w-full max-w-md anim-fade-up">
        <div className="text-center mb-8 space-y-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-px w-8" style={{ background: "var(--accent)" }} />
            <span className="text-xs tracking-[0.25em] uppercase font-medium" style={{ color: "var(--accent)" }}>
              Create account
            </span>
            <div className="h-px w-8" style={{ background: "var(--accent)" }} />
          </div>
          <h1 className="font-display text-3xl font-bold">Join PlaceAI</h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
            Save favorites, track history, get personalized picks.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-3xl p-8 space-y-5">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
              Full name (optional)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jane Smith"
              autoComplete="name"
              className="w-full text-sm text-white placeholder:text-white/25 rounded-2xl px-4 py-3 focus:outline-none"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.5)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="w-full text-sm text-white placeholder:text-white/25 rounded-2xl px-4 py-3 focus:outline-none"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.5)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wide" style={{ color: "rgba(255,255,255,0.45)" }}>
              Password (min 8 chars)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              className="w-full text-sm text-white placeholder:text-white/25 rounded-2xl px-4 py-3 focus:outline-none"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "rgba(232,245,66,0.5)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>

          {error && (
            <div className="text-xs rounded-xl px-4 py-3"
              style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.25)", color: "#fca5a5" }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-2xl font-display font-semibold text-sm tracking-wide transition-all active:scale-[0.98]"
            style={{ background: loading ? "rgba(232,245,66,0.4)" : "var(--accent)", color: "#000" }}
          >
            {loading ? <LoadingSpinner label="Creating account…" dark /> : "Create account →"}
          </button>

          <p className="text-center text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
            Already have an account?{" "}
            <Link to="/login" className="underline" style={{ color: "var(--accent)" }}>
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
