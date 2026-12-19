import { ChefHat, Map, Scale, UserRound } from 'lucide-react';

const ITEM =
  'relative flex flex-col px-1 whitespace-nowrap items-center justify-center gap-0.5 py-1.5 rounded-xl active:scale-95 transition-all cursor-pointer';

export default function MobileBottomNav({
  pantryActive,
  isLoggedIn = false,
  userName = '',
  onOpenAtlas,
  onOpenPantryMatcher,
  onOpenDuel,
  onOpenProfile,
}) {
  return (
    <nav
      aria-label="Mobile quick tools"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-sand dark:border-umber bg-cream/95 dark:bg-espresso/95 backdrop-blur-md px-2 py-1.5"
    >
      <div className="flex justify-around gap-1 max-w-md mx-auto">
        <button
          type="button"
          onClick={onOpenAtlas}
          className={`${ITEM} text-taupe-800 dark:text-taupe-200 hover:text-saffron`}
        >
          <Map className="w-4 h-4 text-leaf dark:text-leaf-light" />
          <span className="text-xs font-semibold leading-none">Map</span>
        </button>

        <button
          type="button"
          onClick={onOpenPantryMatcher}
          className={`${ITEM} ${
            pantryActive
              ? 'bg-leaf/12 text-leaf dark:text-leaf-light'
              : 'text-taupe-800 dark:text-taupe-200 hover:text-saffron'
          }`}
        >
          <ChefHat className="w-4 h-4 text-saffron" />
          <span className="text-xs font-semibold leading-none">What to cook</span>
        </button>

        <button
          type="button"
          onClick={onOpenDuel}
          className={`${ITEM} text-taupe-800 dark:text-taupe-200 hover:text-saffron`}
        >
          <Scale className="w-4 h-4 text-saffron" />
          <span className="text-xs font-semibold leading-none">Help me choose</span>
        </button>

        <button
          type="button"
          onClick={onOpenProfile}
          className={`${ITEM} text-taupe-800 dark:text-taupe-200 hover:text-saffron`}
        >
          {isLoggedIn ? (
            <span className="w-5 h-5 -my-0.5 rounded-full bg-saffron text-white text-xs font-bold flex items-center justify-center">
              {(userName.trim()[0] || '?').toUpperCase()}
            </span>
          ) : (
            <UserRound className="w-4 h-4 text-saffron" />
          )}
          <span className="text-xs font-semibold leading-none">{isLoggedIn ? 'Profile' : 'Log in'}</span>
        </button>
      </div>
    </nav>
  );
}
