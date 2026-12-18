import { useEffect, useMemo, useState } from 'react';
import { Download, Dna, Loader2, Share2 } from 'lucide-react';
import { computeDna, renderDnaCard } from '../utils/dnaCard';
import { getRegionTheme } from '../data/regionThemes';

/** Builds the shareable DNA image on demand and offers share or download. */
export default function BiryaniDnaCard({ cookedVideos, watchedVideos, rank }) {
  const dna = useMemo(() => computeDna(cookedVideos, watchedVideos), [cookedVideos, watchedVideos]);
  const [image, setImage] = useState(null); // { url, blob }
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  // Only a different mix makes the image stale (not a feed refresh)
  const signature = dna ? JSON.stringify([dna.mix, dna.cooked, dna.watched]) : '';
  useEffect(() => {
    setImage(null);
  }, [signature]);

  // Free the previous image's object URL whenever it is replaced
  useEffect(() => () => image && URL.revokeObjectURL(image.url), [image]);

  if (!dna) {
    return (
      <div className="p-4 rounded-2xl border border-dashed border-sand dark:border-umber text-sm text-taupe-600 dark:text-taupe-300 flex items-start gap-2">
        <Dna className="w-4 h-4 mt-0.5 text-saffron shrink-0" aria-hidden="true" />
        Watch or cook a few biryanis and your biryani taste card will appear here, ready to share.
      </div>
    );
  }

  const make = async () => {
    setBusy(true);
    setStatus('');
    const blob = await renderDnaCard(dna, rank);
    setBusy(false);
    if (blob) setImage({ blob, url: URL.createObjectURL(blob) });
  };

  const download = () => {
    const a = document.createElement('a');
    a.href = image.url;
    a.download = 'my-biryani-taste.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const share = async () => {
    const file = new File([image.blob], 'my-biryani-taste.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'My biryani taste', text: 'My biryani taste, from biryaniverse.shop' });
      } catch {
        // Share sheet dismissed
      }
    } else {
      download();
      setStatus('Image saved. You can post it from your gallery.');
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-white dark:bg-charcoal border border-sand dark:border-umber space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-lg font-bold text-charcoal dark:text-cream flex items-center gap-2">
          <Dna className="w-4 h-4 text-saffron" aria-hidden="true" />
          My biryani taste
        </h3>
        <span className="text-[11px] text-taupe-600 dark:text-taupe-300">From what you watch and cook</span>
      </div>

      <div className="flex h-3 rounded-full overflow-hidden" role="img" aria-label={dna.mix.map((m) => `${m.region} ${Math.round(m.share * 100)}%`).join(', ')}>
        {dna.mix.map((m) => (
          <span key={m.region} style={{ width: `${m.share * 100}%`, background: getRegionTheme(m.region).accent }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
        {dna.mix.slice(0, 4).map((m) => (
          <li key={m.region} className="inline-flex items-center gap-1 text-charcoal dark:text-cream">
            <span aria-hidden="true" className="w-2 h-2 rounded-full" style={{ background: getRegionTheme(m.region).accent }} />
            {m.region === 'Other' ? 'Other styles' : m.region} <strong>{Math.round(m.share * 100)}%</strong>
          </li>
        ))}
      </ul>

      {image ? (
        <>
          <img src={image.url} alt="Your biryani taste card" className="w-full rounded-xl border border-sand dark:border-umber" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={share} className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-bold bg-saffron text-white hover:bg-saffron-hover cursor-pointer">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button type="button" onClick={download} className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-bold border border-sand dark:border-umber text-charcoal dark:text-cream hover:border-saffron cursor-pointer">
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
          {status && <p className="text-xs text-leaf dark:text-leaf-light" aria-live="polite">{status}</p>}
        </>
      ) : (
        <button
          type="button"
          onClick={make}
          disabled={busy}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-sm font-bold bg-charcoal dark:bg-cream text-cream dark:text-charcoal hover:bg-saffron dark:hover:bg-saffron dark:hover:text-white disabled:opacity-60 cursor-pointer"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Dna className="w-4 h-4" />}
          Make my taste card
        </button>
      )}
    </div>
  );
}
