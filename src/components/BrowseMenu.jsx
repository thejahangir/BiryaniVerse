import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import AskForBiryani from './AskForBiryani';

// Round "plates": still frames from videos in our own list (no title text on them).
// `zoom`/`focus` crop the frame so the subject fills the circle.
const PLATES = [
  { id: 'All', label: 'All', frame: 'W4i8TBbo4nM/mq1' },
  { id: 'Regional Styles', label: 'Regions', frame: 'Dsyq7s0_uOU/mq1' },
  { id: 'Cooking Techniques', label: 'Tips', frame: 'SbWGXcZTYzg/mq1' },
  { id: 'Street Food & Reviews', label: 'Shops', frame: '1PBMdOGIGcU/mq2' },
  { id: 'Documentaries', label: 'Stories', frame: 'prG1p2OH_OM/mq2', zoom: 1.35, focus: '50% 15%' },
];

function Plate({ plate, active, onClick }) {
  const [failed, setFailed] = useState(false);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="group flex flex-col items-center gap-2 rounded-2xl cursor-pointer"
    >
      {/* Thali: an outer rim, then the food */}
      <span
        className={`relative w-14 h-14 sm:w-[76px] sm:h-[76px] rounded-full p-[3px] sm:p-1 border-2 bg-white dark:bg-charcoal transition-all duration-300 ${
          active
            ? 'border-saffron shadow-md shadow-saffron/30 sm:scale-105'
            : 'border-sand dark:border-umber-light group-hover:border-saffron'
        }`}
      >
        <span className="flex items-center justify-center w-full h-full rounded-full overflow-hidden bg-saffron/15 text-saffron">
          {failed ? (
            <UtensilsCrossed className="w-6 h-6" aria-hidden="true" />
          ) : (
            <img
              src={`https://i.ytimg.com/vi/${plate.frame}.jpg`}
              alt=""
              width="76"
              height="76"
              onError={() => setFailed(true)}
              style={{ scale: plate.zoom, transformOrigin: plate.focus }}
              className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-12"
            />
          )}
        </span>
      </span>
      <span
        className={`text-sm leading-tight text-center ${
          active
            ? 'font-bold text-saffron-ink dark:text-saffron'
            : 'font-semibold text-charcoal dark:text-cream'
        }`}
      >
        {plate.label}
      </span>
    </button>
  );
}

/**
 * Start of the home page: round photo plates choose which videos to watch,
 * one friendly question helps people who are not sure. One row on wide screens, two on small.
 */
export default function BrowseMenu({
  activeCategory,
  onCategoryChange,
  videos,
  canCountAsk = true,
  onAskShow,
  pantryActive = false,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenAtlas,
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[auto_1fr] xl:gap-8 xl:items-center">
      <nav aria-label="Type of video" className="grid grid-cols-5 gap-1 items-start sm:gap-3 xl:grid-cols-[repeat(5,96px)]">
        {PLATES.map((plate) => (
          <Plate
            key={plate.id}
            plate={plate}
            active={activeCategory === plate.id}
            onClick={() => onCategoryChange(plate.id)}
          />
        ))}
      </nav>

      <AskForBiryani
        videos={videos}
        canCount={canCountAsk}
        onShow={onAskShow}
        pantryActive={pantryActive}
        onOpenPantryMatcher={onOpenPantryMatcher}
        onOpenDuel={onOpenDuel}
        onOpenAtlas={onOpenAtlas}
      />
    </div>
  );
}
