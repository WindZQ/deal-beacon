// HTML for every page of Deal Beacon, built from the deal data. Every value
// that comes from data is escaped before it goes into the page.

import { VERDICT_LABEL } from "./data.js";
import { percentOff, saved } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export function verdictBadge(d) {
  return `<span class="verdict verdict-${d.verdict}">${escape(VERDICT_LABEL[d.verdict])}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p>${verdictBadge(d)}</p>
  <p class="note">${escape(d.note)}</p>
  <p class="checked">Checked ${when(d.checked)} · ${escape(d.source)}</p>
  <p><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function boardPage(all, shown, state, cats, stores) {
  const catOptions = ["All", ...cats].map((c) => `<option${state.category === c ? " selected" : ""}>${escape(c)}</option>`).join("");
  const storeOptions = ["All", ...stores].map((s) => `<option${state.store === s ? " selected" : ""}>${escape(s)}</option>`).join("");
  const minOptions = [0, 20, 30, 40, 50, 60]
    .map((m) => `<option value="${m}"${state.minOff === m ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`)
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount first"],
    ["savings", "Biggest saving ($) first"],
    ["price", "Lowest price first"],
    ["newest", "New lows first"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  const cards = shown.map(dealCard).join("\n") || `<p class="empty">No deal matches those filters. Loosen one and try again.</p>`;
  return `<section class="hero">
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">${all.length} deals at 4 stores, each price read on Nov 28, 2026 from the source named on the deal. Every card says whether it is really a deal — a new low, a strong price, or a routine sale — and why.</p>
</section>
<form class="controls" id="controls">
  <label>Search <input id="q" type="search" placeholder="AirPods, TV, Dyson…" value="${escape(state.query)}"></label>
  <label>Category <select id="cat">${catOptions}</select></label>
  <label>Store <select id="store">${storeOptions}</select></label>
  <label>Discount <select id="minoff">${minOptions}</select></label>
  <label>Sort <select id="sort">${sortOptions}</select></label>
</form>
<p class="count" id="count">Showing ${shown.length} of ${all.length} deals · ${shown.filter((d) => d.verdict === "new-low").length} new low${shown.filter((d) => d.verdict === "new-low").length === 1 ? "" : "s"}</p>
<div class="grid" id="grid">${cards}</div>`;
}

export function dealPage(d, windowNote) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <h1>${escape(d.title)}</h1>
  <p class="meta"><span class="store">${escape(d.store)}</span> · <span class="cat">${escape(d.category)}</span></p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} — ${percentOff(d)}% off the usual ${usd(d.was)}.</p>
  <p>${verdictBadge(d)}</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(d.note)}</p>
  <h2>Act on it</h2>
  <p><a class="buy" href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} ↗</a></p>
  <p class="fine">${escape(windowNote)}</p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Checked</dt><dd>${when(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="fine">Prices move hourly on Black Friday weekend — open the store link and confirm the price before you buy. This page lists what the source showed when it was read.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
