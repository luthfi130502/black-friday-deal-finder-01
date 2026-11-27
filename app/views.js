// HTML for every DealHound page, built from the deal data in data.js. Every value
// from the data is escaped before it reaches the page, and every price shown is
// computed from the deal's own numbers so the math always adds up.

import { SIGNAL_LABEL, discountOf, savingOf } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;

const checkedOn = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const endsOn = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  });

function signalChip(d) {
  const label = SIGNAL_LABEL[d.signal] ?? "Checked deal";
  return `<span class="signal signal-${escape(d.signal)}" title="${escape(
    d.signalNote,
  )}">${escape(label)}</span>`;
}

function badgeChip(d) {
  return d.badge
    ? `<span class="badge">${escape(d.badge)}</span>`
    : "";
}

export function dealCard(d, watched) {
  const off = discountOf(d);
  return `<article class="card" data-id="${escape(d.id)}">
  <div class="card-top">
    <span class="off">-${off}%</span>
    ${badgeChip(d)}
    <button class="watch ${watched ? "on" : ""}" data-watch="${escape(
      d.id,
    )}" aria-label="Watch this deal">${watched ? "★ Watching" : "☆ Watch"}</button>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta">${escape(d.store)} · ${escape(d.category)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(
    d.was,
  )}</s> <span class="save">save ${usd(savingOf(d))}</span></p>
  <p class="signal-row">${signalChip(d)}</p>
  <p class="checked">Checked ${checkedOn(d.checked)}</p>
  <a class="cta" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(
    d.store,
  )} ↗</a>
</article>`;
}

export function dealRows(list, watchedIds) {
  if (list.length === 0) {
    return `<p class="empty">No deals match those filters. Try clearing the search or picking another category.</p>`;
  }
  return `<div class="grid">${list
    .map((d) => dealCard(d, watchedIds.has(d.id)))
    .join("")}</div>`;
}

export function heroSection(biggest, totalSaving) {
  const top = biggest.slice(0, 3);
  return `<section class="hero">
  <p class="kicker">Black Friday 2026 · prices checked today</p>
  <h1>Every real Black Friday deal,<br>in one place.</h1>
  <p class="lede">25 deals checked by hand today at Amazon, Best Buy, Walmart, Target and Kate Spade Outlet — each with its store link, its usual price, and an honest call on whether it is really a deal. Total saving across the board: <strong>${usd(
    totalSaving,
  )}</strong>.</p>
  <p class="countdown" id="countdown" data-ends="${escape(
    biggest[0]?.ends ?? "",
  )}">Sale ends in …</p>
  <h2>Biggest drops</h2>
  <ol class="biggest">
    ${top
      .map(
        (d) => `<li><a href="#/deal/${encodeURIComponent(d.id)}">${escape(
          d.title,
        )}</a> <span class="drop">−${discountOf(d)}% · ${usd(d.price)} <s>${usd(
          d.was,
        )}</s> · ${escape(d.store)}</span></li>`,
      )
      .join("")}
  </ol>
</section>`;
}

export function controlsHtml(state, categories, stores) {
  const catOptions = ["All categories", ...categories]
    .map(
      (c) =>
        `<option value="${escape(c)}" ${
          state.category === c ? "selected" : ""
        }>${escape(c)}</option>`,
    )
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map(
      (s) =>
        `<option value="${escape(s)}" ${
          state.store === s ? "selected" : ""
        }>${escape(s)}</option>`,
    )
    .join("");
  const minOptions = [0, 30, 50, 60]
    .map(
      (m) =>
        `<option value="${m}" ${
          state.minDiscount === m ? "selected" : ""
        }>${m === 0 ? "Any discount" : `${m}% off or more`}</option>`,
    )
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount first"],
    ["saving", "Biggest saving ($) first"],
    ["price-asc", "Price: low to high"],
    ["price-desc", "Price: high to low"],
    ["rating", "Best signal first"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}" ${
          state.sort === v ? "selected" : ""
        }>${label}</option>`,
    )
    .join("");
  return `<section class="controls" aria-label="Search and filter deals">
  <label class="search-label">Search deals
    <input id="q" type="search" placeholder="Try “airpods”, “TV”, “Dyson”…" value="${escape(
      state.q,
    )}">
  </label>
  <label>Category <select id="cat">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="min">${minOptions}</select></label>
  <label>Sort by <select id="sort">${sortOptions}</select></label>
  <p class="count" id="result-count" aria-live="polite"></p>
</section>`;
}

export function listPage(state, categories, stores, hero, gridHtml) {
  return `${hero}
${controlsHtml(state, categories, stores)}
<div id="results">${gridHtml}</div>
<p class="method">How we check: every price above was read today, 27 Nov 2026, in a deals source that names the store. Each deal page shows its source and check time. “New low” means no tracker had seen it cheaper; “Strong price” is a deep cut on a real list price; “Routine sale” is a good price that has been matched before. Prices can move — the store link is the final word.</p>`;
}

export function dealPage(d, watched, similar) {
  const off = discountOf(d);
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="detail-head">
    <p class="meta">${escape(d.store)} · ${escape(d.category)} ${badgeChip(d)}</p>
    <h1>${escape(d.title)}</h1>
    <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(
      d.was,
    )}</s> <span class="off">−${off}%</span> <span class="save">you save ${usd(
      savingOf(d),
    )}</span></p>
  </div>
  <dl class="facts">
    <dt>Deal signal</dt><dd>${signalChip(d)} — ${escape(d.signalNote)}</dd>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Sale ends</dt><dd>${endsOn(d.ends)} (Cyber Monday)</dd>
    <dt>Price checked</dt><dd>${checkedOn(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="cta big-cta" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(
    d.store,
  )} ↗</a>
  <button class="watch ${watched ? "on" : ""}" data-watch="${escape(
    d.id,
  )}">${watched ? "★ Watching this deal" : "☆ Watch this deal"}</button></p>
  <h2>More deals like this</h2>
  ${dealRows(similar, new Set())}
</article>`;
}

export function watchlistPage(list, watchedIds) {
  return `<h1>Your watchlist</h1>
<p class="lede">Deals you starred are saved in this browser, so you can come back before they end on 30 Nov.</p>
${dealRows(list, watchedIds)}
<p><a href="#/">&larr; Back to all deals</a></p>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1>
<p>There is no deal at that address. <a href="#/">See all Black Friday deals</a>.</p>`;
}
