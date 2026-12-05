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
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#EADFCF] dark:border-[#352F29] bg-[#FFF8ED]/95 dark:bg-[#181512]/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
        <button
          type="button"
          onClick={onOpenAtlas}
          className="flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[#4E463E] dark:text-[#CFC5B9] hover:text-[#E58A22] active:scale-95 transition-all cursor-pointer"
        >
          <Map className="w-4 h-4 text-[#477447] dark:text-[#8CCF8C]" />
          <span className="text-[10px] font-semibold leading-none">Atlas</span>
        </button>

        <button
          type="button"
          onClick={onOpenPantryMatcher}
          className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl active:scale-95 transition-all cursor-pointer ${
            pantryActive
              ? 'bg-[#477447]/12 text-[#477447] dark:text-[#8CCF8C]'
              : 'text-[#4E463E] dark:text-[#CFC5B9] hover:text-[#E58A22]'
          }`}
        >
          <ChefHat className="w-4 h-4 text-[#E58A22]" />
          <span className="text-[10px] font-semibold leading-none">Kitchen</span>
        </button>

        <button
          type="button"
          onClick={onOpenSaved}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[#4E463E] dark:text-[#CFC5B9] hover:text-[#E58A22] active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative">
            <Bookmark
              className={`w-4 h-4 ${
                savedCount > 0 ? 'fill-[#E58A22] text-[#E58A22]' : 'text-[#E58A22]'
              }`}
            />
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#E58A22] text-white text-[9px] font-bold flex items-center justify-center">
                {savedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold leading-none">Saved</span>
        </button>

        <button
          type="button"
          onClick={onOpenPassport}
          className="relative flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl text-[#4E463E] dark:text-[#CFC5B9] hover:text-[#477447] active:scale-95 transition-all cursor-pointer"
        >
          <div className="relative">
            <Award className="w-4 h-4 text-[#477447] dark:text-[#8CCF8C]" />
            {cookedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#477447] text-white text-[9px] font-bold flex items-center justify-center">
                {cookedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold leading-none">Passport</span>
        </button>
      </div>
    </nav>
  );
}
