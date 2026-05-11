import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { useState } from "react";

const NAV_LINKS = [
  { to: "/", label: "Home", exact: true },
  { to: "/explore", label: "Explore" },
  { to: "/favorites", label: "Favorites", authRequired: true },
  { to: "/history", label: "History", authRequired: true },
];

export default function Navbar() {
  const { user, isAuth, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isResultsPage = location.pathname === "/explore";

  async function handleLogout() {
    await logout();
    toast.success("Logged out successfully.");
    navigate("/");
  }

  return (
    <nav
      className="fixed top-0 inset-x-0 z-50"
      style={{
        background: "rgba(10,10,10,0.7)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Left — page links */}
        <div className="hidden md:flex flex-col gap-0.5">
          {NAV_LINKS.map((link) => {
            if (link.authRequired && !isAuth) return null;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.exact}
                className={({ isActive }) =>
                  `text-[11px] tracking-[0.2em] uppercase font-medium transition-colors ${
                    isActive ? "text-white" : "text-white/40 hover:text-white/80"
                  }`
                }
              >
                {({ isActive }) => (
                  <span className="flex items-center gap-2">
                    {isActive && (
                      <span
                        className="inline-block h-px w-6"
                        style={{ background: "var(--accent)" }}
                      />
                    )}
                    {link.label}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Center — Logo */}
        <NavLink
          to="/"
          className="absolute left-1/2 -translate-x-1/2 font-display text-base font-semibold tracking-[0.35em] uppercase"
          style={{ color: "var(--accent)" }}
        >
          PlaceAI
        </NavLink>

        {/* Right — auth + profile */}
        <div className="flex items-center gap-3">
          {isAuth ? (
            <>
              <NavLink
                to="/profile"
                className="hidden md:flex items-center gap-2 text-xs text-white/50 hover:text-white transition-colors"
              >
                <div
                  className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "var(--accent)", color: "#000" }}
                >
                  {(user?.name || user?.email || "?")[0].toUpperCase()}
                </div>
                <span className="hidden lg:block">{user?.name || user?.email}</span>
              </NavLink>
              <button
                onClick={handleLogout}
                className="text-[11px] tracking-widest uppercase px-4 py-2 rounded-full transition-all"
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.5)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(239,68,68,0.5)";
                  e.currentTarget.style.color = "#fca5a5";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)";
                  e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="text-[11px] tracking-widest uppercase px-4 py-2 rounded-full transition-all"
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="text-[11px] tracking-widest uppercase px-4 py-2 rounded-full font-medium transition-all"
                style={{
                  background: "var(--accent)",
                  color: "#000",
                }}
              >
                Sign up
              </NavLink>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white/60 hover:text-white p-1"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="md:hidden px-6 pb-4 flex flex-col gap-3"
          style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}
        >
          {NAV_LINKS.map((link) => {
            if (link.authRequired && !isAuth) return null;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.exact}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `text-sm py-1 transition-colors ${isActive ? "text-white" : "text-white/40"}`
                }
              >
                {link.label}
              </NavLink>
            );
          })}
          {isAuth ? (
            <>
              <NavLink to="/profile" onClick={() => setMenuOpen(false)} className="text-sm text-white/40">Profile</NavLink>
              <button onClick={() => { setMenuOpen(false); handleLogout(); }} className="text-sm text-rose-400 text-left">Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setMenuOpen(false)} className="text-sm text-white/40">Login</NavLink>
              <NavLink to="/register" onClick={() => setMenuOpen(false)} className="text-sm" style={{ color: "var(--accent)" }}>Sign up</NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
