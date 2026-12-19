import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import BiryaniAtlasModal from './components/BiryaniAtlasModal';
import BrowseMenu from './components/BrowseMenu';
import BiryaniPassportDrawer, { getChefRank } from './components/BiryaniPassportDrawer';
import FilterPanel from './components/FilterPanel';
import Footer from './components/Footer';
import Header from './components/Header';
import HeroSpotlight from './components/HeroSpotlight';
import InstallPwaBanner from './components/InstallPwaBanner';
import LoginScreen from './components/LoginScreen';
import MobileBottomNav from './components/MobileBottomNav';
import PantryMatcherModal from './components/PantryMatcherModal';
import Presence, { Reveal } from './components/Presence';
import ProfileDrawer from './components/ProfileDrawer';
import PushInvite from './components/PushInvite';
import QuickFilterBar from './components/QuickFilterBar';
import StyleDuelModal from './components/StyleDuelModal';
import SavedVideosDrawer from './components/SavedVideosDrawer';
import SaveToast from './components/SaveToast';
import ShoppingListDrawer from './components/ShoppingListDrawer';
import TheaterModal from './components/TheaterModal';
import ActiveFilterChips from './components/feed/ActiveFilterChips';
import ResultsBar from './components/feed/ResultsBar';
import FeedEmptyState from './components/feed/FeedEmptyState';
import FeedFooter from './components/feed/FeedFooter';
import OccasionCollections from './components/feed/OccasionCollections';
import VideoGrid, { VideoGridSkeleton } from './components/feed/VideoGrid';

import { mockBiryaniVideos } from './data/mockBiryaniVideos';
import { enrichVideoRecord } from './utils/videoEnrichment';
import { scrollBehavior } from './utils/motion';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { useNotifications } from './hooks/useNotifications';
import { COOK_TIME_OPTIONS, DEFAULT_SORT, SORT_OPTIONS, TASTE_OPTIONS, suggestFilterRemovals } from './utils/filterVideos';
import { useVideoFeed } from './hooks/useVideoFeed';
import { displayName, useAuth } from './hooks/useAuth';
import { clearUserCache, useUserData } from './hooks/useUserData';
import { getOccasion } from './data/occasions';
import { buildShoppingEntry } from './utils/shoppingList';

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayIndexFromKey(dayKey) {
  const [y, m, d] = dayKey.split('-').map(Number);
  // Deterministic integer day number from calendar date (UTC noon avoids DST shifts)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

// Device-only settings in localStorage (values are JSON). Saved videos, cooked list,
// notes and the shopping list belong to the logged-in account (hooks/useUserData).
const STORAGE_KEYS = {
  darkMode: 'biryaniverse_dark_mode',
  watched: 'biryaniverse_watched_videos',
  recentSearches: 'biryaniverse_recent_searches',
};

function getInitialUrlState() {
  try {
    const params = new URLSearchParams(window.location.search);
    return {
      category: params.get('cat') === 'Recipes' ? 'All' : params.get('cat') || 'All',
      topic: params.get('topic') || '',
      protein: params.get('protein') || 'All',
      language: params.get('lang') || 'All',
      duration: params.get('dur') || 'all',
      sort: SORT_OPTIONS.some((o) => o.value === params.get('sort')) ? params.get('sort') : DEFAULT_SORT,
      view: params.get('view') === 'list' ? 'list' : 'grid',
      search: params.get('q') || '',
      chef: params.get('chef') || '',
      mild: params.get('mild') === '1',
      cookTime: COOK_TIME_OPTIONS.some((o) => o.value === params.get('time')) ? params.get('time') : '',
      taste: TASTE_OPTIONS.some((o) => o.value === params.get('taste')) ? params.get('taste') : '',
      collection: getOccasion(params.get('col') || '') ? params.get('col') : '',
      videoId: params.get('v') || '',
    };
  } catch {
    return {
      category: 'All',
      topic: '',
      protein: 'All',
      language: 'All',
      duration: 'all',
      sort: DEFAULT_SORT,
      view: 'grid',
      search: '',
      chef: '',
      mild: false,
      cookTime: '',
      taste: '',
      collection: '',
      videoId: '',
    };
  }
}

// Filter names as words people search for
const TOPIC_SEARCH = { 'Trending 500K+': '', 'Veg / Kathal': 'veg', 'Kachchi Dum': 'kachchi' };
const PROTEIN_SEARCH = { All: '', 'Vegetarian / Jackfruit': 'veg', 'Beef / Buff': 'beef' };

export default function App() {
  const initialUrl = useMemo(() => getInitialUrlState(), []);

  // Account: login and the user's saved things
  const auth = useAuth();
  const { user } = auth;
  const userName = displayName(user);
  const userData = useUserData(user);
  const {
    saved: savedIds,
    cooked: cookedIds,
    journal: journalMap,
    shopping: shoppingList,
    shoppingHave,
  } = userData.data;
  const updateUserData = userData.update;
  const setSavedIds = useCallback((u) => updateUserData('saved', u), [updateUserData]);
  const setCookedIds = useCallback((u) => updateUserData('cooked', u), [updateUserData]);
  const setJournalMap = useCallback((u) => updateUserData('journal', u), [updateUserData]);
  const setShoppingList = useCallback((u) => updateUserData('shopping', u), [updateUserData]);
  const setShoppingHave = useCallback((u) => updateUserData('shoppingHave', u), [updateUserData]);

  // Device settings
  const [darkMode, setDarkMode] = useLocalStorageState(STORAGE_KEYS.darkMode, false);
  const [watchedIds, setWatchedIds] = useLocalStorageState(STORAGE_KEYS.watched, []);
  const notifications = useNotifications();
  const [recentSearches, setRecentSearches] = useLocalStorageState(STORAGE_KEYS.recentSearches, []);

  // Filters & URL-synced view state
  const [activeCategory, setActiveCategory] = useState(initialUrl.category);
  const [selectedTopic, setSelectedTopic] = useState(initialUrl.topic);
  const [selectedProtein, setSelectedProtein] = useState(initialUrl.protein);
  const [selectedLanguage, setSelectedLanguage] = useState(initialUrl.language);
  const [selectedDuration, setSelectedDuration] = useState(initialUrl.duration);
  const [selectedChef, setSelectedChef] = useState(initialUrl.chef);
  const [selectedMild, setSelectedMild] = useState(initialUrl.mild);
  const [selectedCookTime, setSelectedCookTime] = useState(initialUrl.cookTime);
  const [selectedTaste, setSelectedTaste] = useState(initialUrl.taste);
  const [selectedCollection, setSelectedCollection] = useState(initialUrl.collection);
  const [sortBy, setSortBy] = useState(initialUrl.sort);
  const [viewMode, setViewMode] = useState(initialUrl.view);
  const [searchQuery, setSearchQuery] = useState(initialUrl.search);
  const [committedQuery, setCommittedQuery] = useState(initialUrl.search);

  // Modals & Drawers
  const [activeVideo, setActiveVideo] = useState(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [duelOpen, setDuelOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [shoppingOpen, setShoppingOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [passportFocus, setPassportFocus] = useState('');
  const [login, setLogin] = useState({ open: false, reason: '', mode: 'login' });
  const [pantryActive, setPantryActive] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [todayKey, setTodayKey] = useState(() => getLocalDayKey());
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [pwaInstalled, setPwaInstalled] = useState(false);

  // Capture browser Add-to-Home-Screen install prompt & installed state
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => {
      setPwaInstalled(true);
      setDeferredInstallPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Automatically advance Discovery of the Day if tab remains open past midnight
  useEffect(() => {
    const timer = setInterval(() => {
      const current = getLocalDayKey();
      setTodayKey((prev) => (prev === current ? prev : current));
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  // Apply dark mode to <html> (index.html sets it pre-paint on first load)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Sync Filter & Modal State to URLSearchParams
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'All') params.set('cat', activeCategory);
      if (selectedTopic) params.set('topic', selectedTopic);
      if (selectedProtein !== 'All') params.set('protein', selectedProtein);
      if (selectedLanguage !== 'All') params.set('lang', selectedLanguage);
      if (selectedDuration !== 'all') params.set('dur', selectedDuration);
      if (selectedChef) params.set('chef', selectedChef);
      if (selectedMild) params.set('mild', '1');
      if (selectedCookTime) params.set('time', selectedCookTime);
      if (selectedTaste) params.set('taste', selectedTaste);
      if (selectedCollection) params.set('col', selectedCollection);
      if (sortBy !== DEFAULT_SORT) params.set('sort', sortBy);
      if (viewMode !== 'grid') params.set('view', viewMode);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (activeVideo?.id) params.set('v', activeVideo.id);

      const queryStr = params.toString();
      const nextUrl = queryStr
        ? `${window.location.pathname}?${queryStr}`
        : window.location.pathname;
      window.history.replaceState(null, '', nextUrl);
    } catch {
      // Ignore history errors
    }
  }, [
    activeCategory,
    selectedTopic,
    selectedProtein,
    selectedLanguage,
    selectedDuration,
    selectedChef,
    selectedMild,
    selectedCookTime,
    selectedTaste,
    selectedCollection,
    sortBy,
    viewMode,
    searchQuery,
    activeVideo,
  ]);

  // Show Back to Top button on scroll
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 520);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Debounce live search query for network fetches
  useEffect(() => {
    const timer = setTimeout(() => {
      setCommittedQuery(searchQuery);
    }, 450);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const effectiveSearchQuery = useMemo(() => {
    return [
      committedQuery.trim(),
      selectedChef,
      TOPIC_SEARCH[selectedTopic] ?? selectedTopic,
      PROTEIN_SEARCH[selectedProtein] ?? selectedProtein.toLowerCase(),
    ]
      .filter(Boolean)
      .join(' ');
  }, [committedQuery, selectedChef, selectedTopic, selectedProtein]);

  // Ask YouTube itself for the order, length and language, not only filter what came back
  const liveOptions = useMemo(
    () => ({
      order: sortBy === 'views' || selectedTopic === 'Trending 500K+' ? 'views' : '',
      length: selectedDuration === 'masterclass' || sortBy === 'duration' ? 'long' : '',
      language: selectedLanguage === 'All' ? '' : selectedLanguage.split(' / ')[0],
    }),
    [sortBy, selectedTopic, selectedDuration, selectedLanguage]
  );

  // Login gate: personal actions need an account. The action waits until the
  // account's data has loaded, then runs (so nothing the guest tapped is lost).
  const pendingActionRef = useRef(null);
  const askLogin = useCallback((reason, action) => {
    pendingActionRef.current = action || null;
    setLogin({ open: true, reason, mode: 'login' });
  }, []);
  const cancelLogin = useCallback(() => {
    pendingActionRef.current = null;
    setLogin((l) => ({ ...l, open: false }));
    auth.endRecovery();
  }, [auth]);
  const finishLogin = useCallback(() => {
    setLogin((l) => ({ ...l, open: false }));
  }, []);
  useEffect(() => {
    if (!userData.ready || !pendingActionRef.current) return;
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    action();
  }, [userData.ready]);
  useEffect(() => {
    if (auth.recoveryMode) setLogin({ open: true, reason: '', mode: 'new-password' });
  }, [auth.recoveryMode]);
  /** Run `open` now if logged in, otherwise after logging in. */
  const withLogin = useCallback(
    (reason, open) => () => (user ? open() : askLogin(reason, open)),
    [user, askLogin]
  );
  const openSaved = withLogin('Log in to see your saved videos', () => setSavedDrawerOpen(true));
  const openPassport = withLogin('Log in to see the biryanis you have cooked', () => {
    setPassportFocus('');
    setPassportOpen(true);
  });
  const openShopping = withLogin('Log in to see your shopping list', () => setShoppingOpen(true));
  const openProfile = withLogin('', () => setProfileOpen(true));

  const handleSignOut = useCallback(async () => {
    const uid = user?.id;
    await auth.signOut();
    if (uid) clearUserCache(uid);
    setProfileOpen(false);
    setSavedDrawerOpen(false);
    setPassportOpen(false);
    setShoppingOpen(false);
  }, [auth, user]);

  const toggleSave = useCallback((id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  // Save/remove with a confirmation toast that offers Undo
  const [saveToast, setSaveToast] = useState(null);
  const handleToggleSave = useCallback(
    (id) => {
      if (!user) {
        askLogin('Log in to save this video', () => {
          setSavedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
          setSaveToast({ key: Date.now(), id, saved: true });
        });
        return;
      }
      const willSave = !savedIds.includes(id);
      toggleSave(id);
      setSaveToast({ key: Date.now(), id, saved: willSave });
    },
    [savedIds, toggleSave, user, askLogin, setSavedIds]
  );
  const undoSaveToggle = useCallback(() => {
    if (saveToast) toggleSave(saveToast.id);
    setSaveToast(null);
  }, [saveToast, toggleSave]);
  const dismissSaveToast = useCallback(() => setSaveToast(null), []);

  const toggleCooked = useCallback(
    (id) => {
      if (!user) {
        askLogin('Log in to keep a record of what you cook', () =>
          setCookedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
        );
        return;
      }
      setCookedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    },
    [user, askLogin, setCookedIds]
  );

  // Returns false when the note could not be saved yet (login needed first).
  const saveJournalEntry = useCallback(
    (id, entry) => {
      const write = () =>
        setJournalMap((prev) => ({
          ...prev,
          [id]: { ...entry, updatedAt: Date.now() },
        }));
      if (!user) {
        askLogin('Log in to save your notes', write);
        return false;
      }
      write();
      return true;
    },
    [user, askLogin, setJournalMap]
  );

  // Shopping list: one entry per recipe; adding again updates the servings
  const addToShoppingList = useCallback(
    (video, servings, cookAlong) => {
      const add = () => {
        const entry = buildShoppingEntry(video, cookAlong, servings);
        setShoppingList((prev) => [...prev.filter((e) => e.id !== video.id), entry]);
      };
      if (!user) {
        askLogin('Log in to make a shopping list', add);
        return;
      }
      add();
    },
    [user, askLogin, setShoppingList]
  );
  const removeShoppingEntry = useCallback((id) => {
    setShoppingList((prev) => prev.filter((e) => e.id !== id));
  }, []);
  const clearShoppingList = useCallback(() => {
    setShoppingList([]);
    setShoppingHave([]);
  }, []);
  const toggleShoppingHave = useCallback((key) => {
    setShoppingHave((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);
  const setShoppingHaveMany = useCallback((keys, have) => {
    setShoppingHave((prev) =>
      have ? [...new Set([...prev, ...keys])] : prev.filter((k) => !keys.includes(k))
    );
  }, []);

  const recordSearchTerm = useCallback((term) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 6)
    );
  }, []);

  const openVideoTheater = useCallback((video) => {
    setActiveVideo(video);
    setWatchedIds((prev) => (prev.includes(video.id) ? prev : [...prev, video.id]));
  }, []);

  const resetFilters = () => {
    setActiveCategory('All');
    setSelectedTopic('');
    setSelectedProtein('All');
    setSelectedLanguage('All');
    setSelectedDuration('all');
    setSelectedChef('');
    setSelectedMild(false);
    setSelectedCookTime('');
    setSelectedTaste('');
    setSelectedCollection('');
    setPantryActive(false);
    setSearchQuery('');
    setCommittedQuery('');
    setSortBy(DEFAULT_SORT);
  };

  const hasOtherFilters =
    activeCategory !== 'All' ||
    Boolean(selectedTopic) ||
    selectedProtein !== 'All' ||
    selectedLanguage !== 'All' ||
    selectedDuration !== 'all' ||
    Boolean(selectedChef) ||
    selectedMild ||
    Boolean(selectedCookTime) ||
    Boolean(selectedTaste) ||
    Boolean(searchQuery.trim());
  const hasActiveFilters = hasOtherFilters || Boolean(selectedCollection);

  // Multi-Dimensional Filtering & Sorting (logic lives in utils/filterVideos)
  const filterState = useMemo(
    () => ({
      category: activeCategory,
      topic: selectedTopic,
      protein: selectedProtein,
      language: selectedLanguage,
      duration: selectedDuration,
      chef: selectedChef,
      mild: selectedMild,
      cookTime: selectedCookTime,
      taste: selectedTaste,
      collection: selectedCollection,
      search: searchQuery,
      sort: sortBy,
    }),
    [
      activeCategory,
      selectedTopic,
      selectedProtein,
      selectedLanguage,
      selectedDuration,
      selectedChef,
      selectedMild,
      selectedCookTime,
      selectedTaste,
      selectedCollection,
      searchQuery,
      sortBy,
    ]
  );
  // Feed: fetching, batching & infinite scroll (hooks/useVideoFeed)
  const {
    videos,
    filteredVideos,
    visibleVideos,
    loading,
    searching,
    loadingMore,
    liveLoading,
    liveExhausted,
    showingAll,
    loadMore,
    sentinelRef: loadMoreSentinelRef,
  } = useVideoFeed({
    fetchQuery: effectiveSearchQuery,
    category: activeCategory,
    searchOptions: liveOptions,
    typing: searchQuery.trim() !== committedQuery.trim(),
    filterState,
  });

  // Empty state: which single filter to drop to get results back
  const emptyStateSuggestions = useMemo(
    () =>
      !searching && filteredVideos.length === 0
        ? suggestFilterRemovals(videos, filterState).slice(0, 3)
        : [],
    [searching, filteredVideos.length, videos, filterState]
  );
  const applyFilterPatch = (patch) => {
    if ('search' in patch) {
      setSearchQuery(patch.search);
      setCommittedQuery(patch.search);
    }
    if ('topic' in patch) setSelectedTopic(patch.topic);
    if ('protein' in patch) setSelectedProtein(patch.protein);
    if ('duration' in patch) setSelectedDuration(patch.duration);
    if ('language' in patch) setSelectedLanguage(patch.language);
    if ('chef' in patch) setSelectedChef(patch.chef);
    if ('category' in patch) setActiveCategory(patch.category);
    if ('mild' in patch) setSelectedMild(patch.mild);
    if ('cookTime' in patch) setSelectedCookTime(patch.cookTime);
    if ('taste' in patch) setSelectedTaste(patch.taste);
    if ('collection' in patch) setSelectedCollection(patch.collection);
  };

  // "I have … and I like it …": start fresh, apply the answer, go to the results
  const resultsRef = useRef(null);
  const showAskedBiryanis = ({ cookTime, taste }) => {
    resetFilters();
    setSelectedCookTime(cookTime);
    setSelectedTaste(taste);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' }), 60);
  };

  // Deterministic Daily "Discovery of the Day" across top viral recipes & documentaries
  const dailySpotlightPool = useMemo(() => {
    const enrichedCurated = mockBiryaniVideos.map(enrichVideoRecord);
    const topPool = enrichedCurated.filter(
      (v) => v.isTrending && v.durationSeconds >= 120
    );
    return topPool.length > 0 ? topPool : enrichedCurated;
  }, []);

  const featuredVideo = useMemo(() => {
    if (dailySpotlightPool.length > 0) {
      const dayIdx = getDayIndexFromKey(todayKey);
      const dailyPick = dailySpotlightPool[dayIdx % dailySpotlightPool.length];
      // Prefer live-merged version from `videos` if present, otherwise dailyPick directly
      return videos.find((v) => v.id === dailyPick.id) || dailyPick;
    }
    return filteredVideos[0] || videos[0] || null;
  }, [dailySpotlightPool, todayKey, videos, filteredVideos]);

  const hotTopicChannelCount = useMemo(() => {
    if (!featuredVideo) return 0;
    const channels = new Set(
      videos
        .filter(
          (v) =>
            v.region === featuredVideo.region ||
            (featuredVideo.hotTopicKey && v.hotTopicKey === featuredVideo.hotTopicKey)
        )
        .map((v) => v.channel)
    );
    return channels.size;
  }, [videos, featuredVideo]);

  const videoLookup = useMemo(() => {
    const map = new Map();
    mockBiryaniVideos.map(enrichVideoRecord).forEach((v) => map.set(v.id, v));
    notifications.videos.forEach((v) => map.set(v.id, v));
    videos.forEach((v) => map.set(v.id, v));
    return map;
  }, [videos, notifications.videos]);

  // A video asked for by a tapped notification (or a ?v= link to a new video)
  const [wantedVideoId, setWantedVideoId] = useState(initialUrl.videoId);
  useEffect(() => {
    const onMessage = (e) => {
      if (e.data?.type === 'open-video') setWantedVideoId(e.data.videoId);
    };
    navigator.serviceWorker?.addEventListener('message', onMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage);
  }, []);
  const { markRead: markNotificationRead, lookUp: lookUpNewVideo } = notifications;
  useEffect(() => {
    if (!wantedVideoId) return undefined;
    // Not in the lists yet? Ask for the very latest one, then give up quietly
    const ask = setTimeout(() => lookUpNewVideo(wantedVideoId), 2500);
    const giveUp = setTimeout(() => setWantedVideoId(''), 20_000);
    return () => {
      clearTimeout(ask);
      clearTimeout(giveUp);
    };
  }, [wantedVideoId, lookUpNewVideo]);
  useEffect(() => {
    const wanted = wantedVideoId && videoLookup.get(wantedVideoId);
    if (!wanted) return;
    setWantedVideoId('');
    markNotificationRead([wanted.id]);
    openVideoTheater(wanted);
  }, [wantedVideoId, videoLookup, markNotificationRead, openVideoTheater]);

  const savedVideos = useMemo(
    () => savedIds.map((id) => videoLookup.get(id)).filter(Boolean),
    [savedIds, videoLookup]
  );

  const cookedVideos = useMemo(
    () => cookedIds.map((id) => videoLookup.get(id)).filter(Boolean),
    [cookedIds, videoLookup]
  );

  const watchedVideos = useMemo(
    () => watchedIds.map((id) => videoLookup.get(id)).filter(Boolean),
    [watchedIds, videoLookup]
  );

  const journalEntries = useMemo(() => {
    const ids = new Set([...cookedIds, ...Object.keys(journalMap)]);
    return Array.from(ids)
      .map((id) => {
        const video = videoLookup.get(id);
        if (!video) return null;
        const entry = journalMap[id] || {};
        return {
          video,
          note: entry.note || '',
          rating: entry.rating || 0,
        };
      })
      .filter(Boolean);
  }, [cookedIds, journalMap, videoLookup]);

  // Related Videos inside Theater Modal
  const relatedVideos = useMemo(() => {
    if (!activeVideo) return [];
    return videos
      .filter((v) => v.id !== activeVideo.id)
      .sort((a, b) => {
        const aScore =
          (a.region === activeVideo.region ? 2 : 0) +
          (a.protein === activeVideo.protein ? 1 : 0) +
          (a.category === activeVideo.category ? 1 : 0);
        const bScore =
          (b.region === activeVideo.region ? 2 : 0) +
          (b.protein === activeVideo.protein ? 1 : 0) +
          (b.category === activeVideo.category ? 1 : 0);
        return bScore - aScore;
      })
      .slice(0, 3);
  }, [videos, activeVideo]);

  return (
    <div className="min-h-screen flex flex-col bg-cream dark:bg-espresso text-charcoal dark:text-cream transition-colors">
      <Header
        onHome={() => {
          resetFilters();
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        }}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={(val) => {
          setCommittedQuery(val);
          recordSearchTerm(val);
        }}
        recentSearches={recentSearches}
        onSelectSuggestion={(term) => {
          setSearchQuery(term);
          setCommittedQuery(term);
          recordSearchTerm(term);
        }}
        onClearRecentSearches={() => setRecentSearches([])}
        isLoggedIn={Boolean(user)}
        userName={userName}
        onOpenProfile={openProfile}
        notifications={notifications}
        onSelectVideo={openVideoTheater}
        activeFilterCount={
          (selectedTopic ? 1 : 0) +
          (selectedProtein !== 'All' ? 1 : 0) +
          (selectedLanguage !== 'All' ? 1 : 0) +
          (selectedDuration !== 'all' ? 1 : 0) +
          (selectedChef ? 1 : 0) +
          (sortBy !== DEFAULT_SORT ? 1 : 0)
        }
        onOpenFilters={() => setFilterPanelOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-7">
        {/* What to watch (photo plates) and "Not sure what to make?" */}
        <BrowseMenu
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          videos={videos}
          canCountAsk={
            // Its button starts fresh, so only count when the plain list is loaded
            activeCategory === 'All' && !effectiveSearchQuery && !Object.values(liveOptions).some(Boolean)
          }
          onAskShow={showAskedBiryanis}
          pantryActive={pantryActive}
          onOpenPantryMatcher={() => setPantryOpen(true)}
          onOpenDuel={() => setDuelOpen(true)}
          onOpenAtlas={() => setAtlasOpen(true)}
        />

        <QuickFilterBar
          selectedTopic={selectedTopic}
          onTopicChange={setSelectedTopic}
          selectedProtein={selectedProtein}
          onProteinChange={setSelectedProtein}
          selectedDuration={selectedDuration}
          onDurationChange={setSelectedDuration}
          mild={selectedMild}
          onMildChange={setSelectedMild}
          moreFilterCount={
            (selectedLanguage !== 'All' ? 1 : 0) +
            (sortBy !== DEFAULT_SORT ? 1 : 0) +
            (selectedChef ? 1 : 0)
          }
          onOpenFilters={() => setFilterPanelOpen(true)}
        />

        {/* Editorial Hero Spotlight Card (shown when browsing unfiltered main feed) */}
        {!hasActiveFilters && featuredVideo && (
          <HeroSpotlight
            video={featuredVideo}
            todayKey={todayKey}
            hotTopicChannelCount={hotTopicChannelCount}
            isSaved={savedIds.includes(featuredVideo.id)}
            isWatched={watchedIds.includes(featuredVideo.id)}
            onToggleSave={handleToggleSave}
            onSelectChef={(chef) => setSelectedChef(chef)}
            onWatch={openVideoTheater}
          />
        )}

        {!hasOtherFilters && (
          <OccasionCollections
            videos={videos}
            activeId={selectedCollection}
            onSelect={setSelectedCollection}
          />
        )}

        <div ref={resultsRef} className="scroll-mt-28 md:scroll-mt-20 empty:hidden">
          <ActiveFilterChips
            filterState={filterState}
            onClearFilter={applyFilterPatch}
            onResetAll={resetFilters}
          />
        </div>

        {filteredVideos.length > 0 && (
          <ResultsBar
            count={filteredVideos.length}
            hasMore={!liveExhausted}
            sort={sortBy}
            onSortChange={setSortBy}
          />
        )}

        {loading || searching ? (
          <VideoGridSkeleton />
        ) : filteredVideos.length === 0 ? (
          <FeedEmptyState
            searchQuery={searchQuery}
            suggestions={emptyStateSuggestions}
            onApplySuggestion={applyFilterPatch}
            onResetAll={resetFilters}
          />
        ) : (
          <>
            <VideoGrid
              videos={visibleVideos}
              viewMode={viewMode}
              savedIds={savedIds}
              watchedIds={watchedIds}
              cookedIds={cookedIds}
              onToggleSave={handleToggleSave}
              onSelectChef={setSelectedChef}
              onWatch={openVideoTheater}
              onOpenDuel={() => setDuelOpen(true)}
            />
            <FeedFooter
              sentinelRef={loadMoreSentinelRef}
              visibleCount={visibleVideos.length}
              totalCount={filteredVideos.length}
              showingAll={showingAll}
              liveLoading={liveLoading}
              liveExhausted={liveExhausted}
              loadingMore={loadingMore}
              onLoadMore={loadMore}
            />
          </>
        )}
      </main>

      <Footer
        onCategoryChange={setActiveCategory}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenPantryMatcher={() => setPantryOpen(true)}
        onOpenDuel={() => setDuelOpen(true)}
        onOpenSaved={openSaved}
        onOpenPassport={openPassport}
        canInstallPwa={Boolean(deferredInstallPrompt) && !pwaInstalled}
        onInstallPwa={async () => {
          if (!deferredInstallPrompt) return;
          await deferredInstallPrompt.prompt();
          setDeferredInstallPrompt(null);
        }}
      />

      <Presence show={savedDrawerOpen}>
        <SavedVideosDrawer
          isOpen={savedDrawerOpen}
          onClose={() => setSavedDrawerOpen(false)}
          savedVideos={savedVideos}
          watchedIds={watchedIds}
          onSelectVideo={openVideoTheater}
          onRemoveSaved={handleToggleSave}
        />
      </Presence>

      <FilterPanel
        isOpen={filterPanelOpen}
        onClose={() => setFilterPanelOpen(false)}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        selectedTopic={selectedTopic}
        onTopicChange={setSelectedTopic}
        selectedProtein={selectedProtein}
        onProteinChange={setSelectedProtein}
        selectedLanguage={selectedLanguage}
        onLanguageChange={setSelectedLanguage}
        selectedDuration={selectedDuration}
        onDurationChange={setSelectedDuration}
        sortBy={sortBy}
        onSortChange={setSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        resultCount={filteredVideos.length}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={resetFilters}
      />

      <Presence show={Boolean(activeVideo)}>
        <TheaterModal
          video={activeVideo}
          relatedVideos={relatedVideos}
          isSaved={activeVideo ? savedIds.includes(activeVideo.id) : false}
          isCooked={activeVideo ? cookedIds.includes(activeVideo.id) : false}
          journalEntry={activeVideo ? journalMap[activeVideo.id] : null}
          onToggleSave={handleToggleSave}
          onToggleCooked={toggleCooked}
          onSaveJournal={saveJournalEntry}
          onSelectChef={(chef) => setSelectedChef(chef)}
          onSearchPairing={(query) => {
            resetFilters();
            setSearchQuery(query);
            setCommittedQuery(query);
            recordSearchTerm(query);
          }}
          onSelectVideo={openVideoTheater}
          onClose={() => setActiveVideo(null)}
          defaultServings={getOccasion(selectedCollection)?.servings}
          shoppingServings={
            activeVideo ? shoppingList.find((e) => e.id === activeVideo.id)?.servings : undefined
          }
          onAddToShoppingList={addToShoppingList}
          onOpenShoppingList={withLogin('Log in to see your shopping list', () => {
            setActiveVideo(null);
            setShoppingOpen(true);
          })}
        />
      </Presence>

      <Presence show={shoppingOpen}>
        <ShoppingListDrawer
          isOpen={shoppingOpen}
          onClose={() => setShoppingOpen(false)}
          entries={shoppingList}
          haveKeys={shoppingHave}
          onToggleHave={toggleShoppingHave}
          onSetHave={setShoppingHaveMany}
          onRemoveEntry={removeShoppingEntry}
          onClearAll={clearShoppingList}
        />
      </Presence>

      <Presence show={atlasOpen}>
        <BiryaniAtlasModal
          isOpen={atlasOpen}
          onClose={() => setAtlasOpen(false)}
          onSelectRegion={(topic) => {
            setActiveCategory('Regional Styles');
            setSelectedTopic(topic);
          }}
        />
      </Presence>

      <Presence show={duelOpen}>
        <StyleDuelModal
          isOpen={duelOpen}
          onClose={() => setDuelOpen(false)}
          videos={videos}
          onWatch={(video) => {
            setDuelOpen(false);
            openVideoTheater(video);
          }}
          onSearch={(query) => {
            setDuelOpen(false);
            resetFilters();
            setSearchQuery(query);
            setCommittedQuery(query);
            recordSearchTerm(query);
          }}
        />
      </Presence>

      <Presence show={pantryOpen}>
        <PantryMatcherModal
          isOpen={pantryOpen}
          onClose={() => setPantryOpen(false)}
          onApplyMatch={(match) => {
            setActiveCategory('All');
            setSelectedTopic(match.topic || '');
            setSelectedDuration(match.duration || 'all');
            if (!match.topic && match.query) {
              setSearchQuery(match.query);
              setCommittedQuery(match.query);
            } else {
              setSearchQuery('');
              setCommittedQuery('');
            }
            setPantryActive(true);
          }}
        />
      </Presence>

      <BiryaniPassportDrawer
        isOpen={passportOpen}
        onClose={() => setPassportOpen(false)}
        cookedVideos={cookedVideos}
        journalEntries={journalEntries}
        watchedVideos={watchedVideos}
        onSelectVideo={openVideoTheater}
        focusSection={passportFocus}
        onExploreRegion={(pin) => {
          resetFilters();
          setActiveCategory('Regional Styles');
          setSelectedTopic(pin.topicFilter);
        }}
      />

      <MobileBottomNav
        pantryActive={pantryActive}
        isLoggedIn={Boolean(user)}
        userName={userName}
        onOpenAtlas={() => setAtlasOpen(true)}
        onOpenPantryMatcher={() => setPantryOpen(true)}
        onOpenDuel={() => setDuelOpen(true)}
        onOpenProfile={openProfile}
      />

      <Presence show={profileOpen && Boolean(user)}>
        <ProfileDrawer
          isOpen={profileOpen}
          onClose={() => setProfileOpen(false)}
          user={user}
          name={userName}
          syncState={userData.syncState}
          level={getChefRank(cookedIds.length)}
          counts={{
            saved: savedIds.length,
            cooked: cookedIds.length,
            notes: Object.values(journalMap).filter((e) => e?.note || e?.rating).length,
            shopping: shoppingList.length,
          }}
          onOpenSaved={() => setSavedDrawerOpen(true)}
          onOpenCooking={() => {
            setPassportFocus('');
            setPassportOpen(true);
          }}
          onOpenNotes={() => {
            setPassportFocus('notes');
            setPassportOpen(true);
          }}
          onOpenShopping={() => setShoppingOpen(true)}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          recentSearchCount={recentSearches.length}
          onClearSearches={() => setRecentSearches([])}
          canInstallApp={Boolean(deferredInstallPrompt) && !pwaInstalled}
          onInstallApp={async () => {
            if (!deferredInstallPrompt) return;
            await deferredInstallPrompt.prompt();
            setDeferredInstallPrompt(null);
          }}
          onUpdateName={auth.updateName}
          onSignOut={handleSignOut}
        />
      </Presence>

      <Presence show={login.open}>
        <LoginScreen
          isOpen={login.open}
          initialMode={login.mode}
          reason={login.reason}
          auth={auth}
          onClose={cancelLogin}
          onSuccess={finishLogin}
        />
      </Presence>

      <InstallPwaBanner
        deferredPrompt={deferredInstallPrompt}
        onPromptConsumed={() => setDeferredInstallPrompt(null)}
        isInstalled={pwaInstalled}
      />

      <PushInvite center={notifications} />

      <SaveToast
        toast={saveToast}
        onUndo={undoSaveToggle}
        onDismiss={dismissSaveToast}
        onOpenSaved={() => {
          setSaveToast(null);
          setSavedDrawerOpen(true);
        }}
      />

      {/* Floating Back to Top Button (hidden while the save toast is up) */}
      <Reveal
        show={showBackToTop && !saveToast}
        className="anim-toast fixed bottom-20 md:bottom-6 right-4 md:right-6 z-30"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
          aria-label="Back to top"
          className="p-3 rounded-full bg-charcoal dark:bg-saffron text-cream shadow-lg hover:scale-105 transition-transform cursor-pointer border border-saffron/40"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      </Reveal>
    </div>
  );
}
