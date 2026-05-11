function FilterPanel({ radius, onRadiusChange }) {
  const options = [500, 1000, 1500, 3000, 5000];

  return (
    <div
      className="px-8 py-3 flex items-center gap-4 flex-wrap"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
    >
      <span
        className="text-[10px] uppercase tracking-[0.2em] font-medium"
        style={{ color: "rgba(255,255,255,0.3)" }}
      >
        Radius
      </span>
      <div className="flex gap-2 flex-wrap">
        {options.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => onRadiusChange?.(r)}
            className="text-[11px] px-3 py-1 rounded-full transition-all font-medium"
            style={{
              background:
                radius === r ? "var(--accent)" : "rgba(255,255,255,0.04)",
              color: radius === r ? "#000" : "rgba(255,255,255,0.5)",
              border:
                radius === r
                  ? "1px solid var(--accent)"
                  : "1px solid rgba(255,255,255,0.08)",
            }}
          >
            {r >= 1000 ? `${r / 1000} km` : `${r} m`}
          </button>
        ))}
      </div>
    </div>
  );
}

export default FilterPanel;
