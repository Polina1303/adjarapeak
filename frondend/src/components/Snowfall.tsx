// Stagger the flakes without random values that would differ during hydration.
const flakes = Array.from({ length: 30 }, (_, index) => {
  const size = 2 + (index % 4);
  const duration = 30 - 3 * size + (index % 5);
  const progress = ((index * 23 + 19) % 100) / 100;

  return (
    <span
      key={index}
      style={{
        left: `${(index * 37 + 6) % 100}%`,
        width: size,
        height: size,
        opacity: 0.25 + size * 0.1,
        animationDuration: `${duration}s, ${4 + (index % 3)}s`,
        animationDelay: `-${progress * duration}s`,
      }}
    />
  );
});

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="snowfall pointer-events-none fixed inset-0 z-[5] overflow-hidden motion-reduce:hidden print:hidden"
    >
      {flakes}
    </div>
  );
}
