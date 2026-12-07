export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = true,
  variant = 'primary',
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / (max || 100)) * 100)));

  return (
    <div className="progress-wrap">
      {(label || showPercent) && (
        <div className="progress-wrap__header">
          {label && <span className="progress-wrap__label">{label}</span>}
          {showPercent && <span className="progress-wrap__value">{pct}%</span>}
        </div>
      )}
      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
      >
        <div
          className={`progress-fill progress-fill--${variant}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
