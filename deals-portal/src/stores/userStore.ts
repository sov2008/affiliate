export interface SavedDealItem {
  dealSlug: string;
  merchantSlug: string;
}

export interface UserState {
  user: {
    id: string;
    email: string;
    display_name: string | null;
    avatar_url: string | null;
    theme: 'system' | 'light' | 'dark';
    digest_freq: 'instant' | 'weekly' | 'off';
  } | null;
  savedDeals: SavedDealItem[];
  watchlistStores: string[];
}

const LS_DEALS_KEY = 'pr_guest_saved_deals';
const LS_WATCHLIST_KEY = 'pr_guest_watchlist';

type Listener = (state: UserState) => void;
const listeners = new Set<Listener>();

let state: UserState = {
  user: null,
  savedDeals: [],
  watchlistStores: []
};

function notify() {
  for (const fn of listeners) fn(state);
}

export function subscribeUserStore(fn: Listener): () => void {
  listeners.add(fn);
  fn(state);
  return () => listeners.delete(fn);
}

export function initUserStore(ssrUser: UserState['user'] = null): void {
  state.user = ssrUser;
  if (typeof window === 'undefined') return;

  try {
    const rawDeals = localStorage.getItem(LS_DEALS_KEY);
    const rawWatch = localStorage.getItem(LS_WATCHLIST_KEY);
    if (rawDeals) state.savedDeals = JSON.parse(rawDeals);
    if (rawWatch) state.watchlistStores = JSON.parse(rawWatch);
  } catch {
    // ignore storage parse errors
  }

  if (state.user && (state.savedDeals.length > 0 || state.watchlistStores.length > 0)) {
    syncGuestDataToServer();
  }
  notify();
}

export async function syncGuestDataToServer(): Promise<void> {
  if (!state.user) return;
  try {
    const res = await fetch('/api/user/sync/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        savedDeals: state.savedDeals,
        watchlistStores: state.watchlistStores
      })
    });
    if (res.ok) {
      const data = await res.json();
      state.savedDeals = (data.savedDeals || []).map((d: any) => ({
        dealSlug: d.deal_slug,
        merchantSlug: d.merchant_slug
      }));
      state.watchlistStores = (data.watchlistStores || []).map((w: any) => w.merchant_slug);
      localStorage.removeItem(LS_DEALS_KEY);
      localStorage.removeItem(LS_WATCHLIST_KEY);
      notify();
    }
  } catch {
    // keep local data on transient network failure
  }
}

export async function toggleSavedDeal(dealSlug: string, merchantSlug: string): Promise<boolean> {
  const exists = state.savedDeals.some((d) => d.dealSlug === dealSlug);
  state.savedDeals = exists
    ? state.savedDeals.filter((d) => d.dealSlug !== dealSlug)
    : [...state.savedDeals, { dealSlug, merchantSlug }];
  notify();

  if (state.user) {
    await fetch('/api/user/deals/toggle/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealSlug, merchantSlug })
    }).catch(() => {});
  } else {
    localStorage.setItem(LS_DEALS_KEY, JSON.stringify(state.savedDeals));
  }
  return !exists;
}

export async function toggleWatchlistStore(merchantSlug: string): Promise<boolean> {
  const exists = state.watchlistStores.includes(merchantSlug);
  state.watchlistStores = exists
    ? state.watchlistStores.filter((s) => s !== merchantSlug)
    : [...state.watchlistStores, merchantSlug];
  notify();

  if (state.user) {
    await fetch('/api/user/watchlist/toggle/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ merchantSlug })
    }).catch(() => {});
  } else {
    localStorage.setItem(LS_WATCHLIST_KEY, JSON.stringify(state.watchlistStores));
  }
  return !exists;
}

export function getUserState(): UserState {
  return state;
}

