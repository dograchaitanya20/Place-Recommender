function LoadingSpinner({ label = "Loading…", dark = false }) {
  return (
    <div className="flex items-center justify-center gap-2.5">
      <div
        className="h-4 w-4 rounded-full border-2 animate-spin"
        style={{
          borderColor: dark
            ? "rgba(0,0,0,0.2)"
            : "rgba(255,255,255,0.2)",
          borderTopColor: dark ? "#000" : "var(--accent)",
        }}
      />
      <span
        className="text-sm font-medium"
        style={{ color: dark ? "#000" : "rgba(255,255,255,0.7)" }}
      >
        {label}
      </span>
    </div>
  );
}

export default LoadingSpinner;
