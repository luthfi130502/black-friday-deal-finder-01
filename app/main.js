// DealHound's front end: hash routes, live search and filters, sorting, a
// countdown to the end of the sale, and a watchlist saved in localStorage.
// Routes: #/ the board, #/deal/<id> one deal, #/watchlist starred deals.
// List filters can also be set from the address, e.g. #/?cat=TVs&sort=discount.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, SALE_ENDS, STORES, deals, discountOf, savingOf } from "./data.js";
import {
  dealPage,
  dealRows,
  heroSection,
  listPage,
  missingPage,
  watchlistPage,
} from "./views.js";

const app = document.getElementById("app");
const WATCH_KEY = "dealhound-watchlist-v1";

function loadWatched() {
  try {
    const raw = localStorage.getItem(WATCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveWatched(set) {
  try {
    localStorage.setItem(WATCH_KEY, JSON.stringify([...set]));
  } catch {
    // Private mode or storage off: the watchlist just does not persist.
  }
}

let watched = loadWatched();

function readState() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [path, query] = hash.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path: path || "",
    q: params.get("q") ?? "",
    category: params.get("cat") ?? "All categories",
    store: params.get("store") ?? "All stores",
    minDiscount: Number(params.get("min") ?? 0) || 0,
    sort: params.get("sort") ?? "discount",
  };
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== "All categories" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (discountOf(d) < state.minDiscount) return false;
    return true;
  });
  const signalRank = { "new-low": 0, strong: 1, routine: 2 };
  const by = {
    discount: (a, b) => discountOf(b) - discountOf(a),
    saving: (a, b) => savingOf(b) - savingOf(a),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => signalRank[a.signal] - signalRank[b.signal] || discountOf(b) - discountOf(a),
  };
  list = [...list].sort(by[state.sort] ?? by.discount);
  return list;
}

function tickCountdown() {
  const el = document.getElementById("countdown");
  if (!el) return;
  const end = new Date(SALE_ENDS).getTime();
  const left = end - Date.now();
  if (left <= 0) {
    el.textContent = "The Black Friday sale has ended — see you next year.";
    return;
  }
  const days = Math.floor(left / 86400000);
  const hours = Math.floor((left % 86400000) / 3600000);
  const mins = Math.floor((left % 3600000) / 60000);
  const secs = Math.floor((left % 60000) / 1000);
  el.textContent = `Sale ends in ${days}d ${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m ${String(secs).padStart(2, "0")}s · Cyber Monday 30 Nov`;
}

function setHashParams(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All categories") params.set("cat", state.category);
  if (state.store !== "All stores") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", `#/${query ? `?${query}` : ""}`);
}

function renderList(state) {
  const filtered = applyFilters(state);
  const biggest = [...deals].sort((a, b) => discountOf(b) - discountOf(a));
  const totalSaving = deals.reduce((sum, d) => sum + savingOf(d), 0);
  app.innerHTML = listPage(
    state,
    CATEGORIES,
    STORES,
    heroSection(biggest, totalSaving),
    dealRows(filtered, watched),
  );
  const count = document.getElementById("result-count");
  if (count) {
    count.textContent = `Showing ${filtered.length} of ${deals.length} deals · ${watched.size} on your watchlist`;
  }
  tickCountdown();
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const min = document.getElementById("min");
  const sort = document.getElementById("sort");
  const refresh = () => {
    state.q = q.value;
    state.category = cat.value;
    state.store = store.value;
    state.minDiscount = Number(min.value);
    state.sort = sort.value;
    setHashParams(state);
    const next = applyFilters(state);
    document.getElementById("results").innerHTML = dealRows(next, watched);
    const c = document.getElementById("result-count");
    if (c) c.textContent = `Showing ${next.length} of ${deals.length} deals · ${watched.size} on your watchlist`;
  };
  q.addEventListener("input", refresh);
  for (const el of [cat, store, min, sort]) el.addEventListener("change", refresh);
}

function render() {
  window.__shotReady = false;
  const state = readState();
  const dealMatch = state.path.match(/^deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    if (!found) {
      document.title = "Deal not found | DealHound";
      app.innerHTML = missingPage();
    } else {
      document.title = `${found.title} | DealHound`;
      const sameCategory = deals
        .filter((d) => d.category === found.category && d.id !== found.id)
        .sort((a, b) => discountOf(b) - discountOf(a));
      const similar = [...sameCategory];
      if (similar.length < 3) {
        // Fill with the board's biggest drops so the section is never empty
        // for a category with only one or two deals.
        const fillers = [...deals]
          .filter((d) => d.id !== found.id && !similar.includes(d))
          .sort((a, b) => discountOf(b) - discountOf(a));
        similar.push(...fillers.slice(0, 3 - similar.length));
      }
      app.innerHTML = dealPage(found, watched.has(found.id), similar);
    }
  } else if (state.path === "watchlist") {
    document.title = "Your watchlist | DealHound";
    const list = deals.filter((d) => watched.has(d.id));
    app.innerHTML = watchlistPage(list, watched);
  } else {
    document.title = "DealHound · Black Friday Deal Finder 2026";
    renderList(state);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-watch]");
  if (!button) return;
  const id = button.getAttribute("data-watch");
  if (watched.has(id)) watched.delete(id);
  else watched.add(id);
  saveWatched(watched);
  render();
});

window.addEventListener("hashchange", render);
setInterval(tickCountdown, 1000);
render();
