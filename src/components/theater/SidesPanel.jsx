/** Traditional side dishes for the video's region. */
export default function SidesPanel({ region, pairings, onSearchPairing }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-taupe-600 dark:text-taupe-300">
        What is served with a {region === 'Other' ? '' : `${region} `}biryani to complete the dastarkhwan.
      </p>
      <ul className="space-y-2.5">
        {pairings.map((side) => (
          <li
            key={side.name}
            className="p-3.5 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <h4 className="font-serif text-sm font-bold text-charcoal dark:text-cream">{side.name}</h4>
              <p className="text-xs text-taupe-600 dark:text-taupe-300 mt-0.5">{side.note}</p>
            </div>
            <button
              type="button"
              onClick={() => onSearchPairing(side.query)}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold bg-saffron hover:bg-saffron-hover text-white shrink-0 cursor-pointer transition-colors"
            >
              Find recipe
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
