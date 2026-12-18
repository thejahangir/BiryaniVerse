import { Award, Bookmark, ChefHat, Map } from 'lucide-react';

export default function MobileBottomNav({
  savedCount,
  cookedCount,
  pantryActive,
  onOpenAtlas,
  onOpenPantryMatcher,
  onOpenSaved,
  onOpenPassport,
}) {
  return (
    <nav
      aria-label="Mobile quick tools"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-sand dark:border-umber bg-cream/95 dark:bg-espresso/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <button
          type="button"
          onClick={onOpenAtlas}
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-taupe-800 dark:text-taupe-200 hover:text-saffron active:scale-95 transition-all cursor-pointer"
        >
          <Map className="w-4 h-4 text-leaf dark:text-leaf-light" />
          <span className="text-[10px] font-semibold leading-none">Map</span>
        </button>

        <button
          type="button"
          onClick={onOpenPantryMatcher}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl active:scale-95 transition-all cursor-pointer ${
            pantryActive
              ? 'bg-leaf/12 text-leaf dark:text-leaf-light'
              : 'text-taupe-800 dark:text-taupe-200 hover:text-saffron'
          }`}
        >
          <ChefHat className="w-4 h-4 text-saffron" />
          <span className="text-[10px] font-semibold leading-none">What to cook</span>
        </button>

        <button
          type="button"
          onClick={onOpenSaved}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-taupe-800 dark:text-taupe-200 hover:text-saffron active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative">
            <Bookmark
              className={`w-4 h-4 ${
                savedCount > 0 ? 'fill-saffron text-saffron' : 'text-saffron'
              }`}
            />
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-saffron text-white text-[9px] font-bold flex items-center justify-center">
                {savedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold leading-none">Saved</span>
        </button>

        <button
          type="button"
          onClick={onOpenPassport}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-taupe-800 dark:text-taupe-200 hover:text-leaf active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative">
            <Award className="w-4 h-4 text-leaf dark:text-leaf-light" />
            {cookedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-leaf text-white text-[9px] font-bold flex items-center justify-center">
                {cookedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold leading-none">My cooking</span>
        </button>
      </div>
    </nav>
  );
}
