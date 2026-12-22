// Two skewed bands of skills sliding in opposite directions.
export default function Marquee({ words }) {
  const row = [...words, ...words];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-band marquee-a">
        <div className="marquee-track">
          {row.map((w, i) => <span key={i}>{w}<b>✦</b></span>)}
        </div>
      </div>
      <div className="marquee-band marquee-b">
        <div className="marquee-track reverse">
          {row.map((w, i) => <span key={i}>{w}<b>✺</b></span>)}
        </div>
      </div>
    </div>
  );
}
