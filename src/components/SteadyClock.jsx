/**
 * A running clock like "04:31" that does not shake as it counts down.
 * Playfair Display has no equal-width digits, so each digit gets its own
 * fixed-width box. Screen readers get the plain text.
 */
export default function SteadyClock({ time }) {
  return (
    <>
      <span className="sr-only">{time}</span>
      <span aria-hidden="true" className="inline-flex">
        {[...time].map((char, i) => (
          <span key={i} className={`inline-block text-center ${char === ':' ? 'w-[0.32em]' : 'w-[0.66em]'}`}>
            {char}
          </span>
        ))}
      </span>
    </>
  );
}
