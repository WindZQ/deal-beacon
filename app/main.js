// Deal Beacon's router and wiring. The board lives at #/ and each deal at
// #/deal/<id>; the filter controls re-render the grid in place, so search,
// category, store, discount and sort all work without a reload. The board's
// state also lives in the URL hash (#/cat=Audio&store=Amazon…) so a filtered
// view can be linked and the screenshots can show a filter working.
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { SALE_WINDOWS, deals } from "./data.js";
import { applyFilters, counts } from "./filters.js";
import { boardPage, dealPage, dealCard, missingPage } from "./views.js";

const app = document.getElementById("app");
const { byCategory, byStore } = counts(deals);
const categories = Object.keys(byCategory).sort();
const stores = Object.keys(byStore).sort();

function readState() {
  const params = new URLSearchParams(location.hash.replace(/^#\/?/, "").split("?")[1] ?? "");
  return {
    query: params.get("q") ?? "",
    category: categories.includes(params.get("cat") ?? "") ? params.get("cat") : "All",
    store: stores.includes(params.get("store") ?? "") ? params.get("store") : "All",
    minOff: [0, 20, 30, 40, 50, 60].includes(Number(params.get("min"))) ? Number(params.get("min")) : 0,
    sort: ["discount", "savings", "price", "newest"].includes(params.get("sort") ?? "") ? params.get("sort") : "discount",
  };
}

function writeState(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minOff) params.set("min", String(state.minOff));
  if (state.sort !== "discount") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", query ? `#/?${query}` : "#/");
}

function renderBoard() {
  const state = readState();
  const shown = applyFilters(deals, state);
  document.title = "Deal Beacon — Real Black Friday deals, checked Nov 28";
  app.innerHTML = boardPage(deals, shown, state, categories, stores);
  const grid = app.querySelector("#grid");
  const count = app.querySelector("#count");
  const refresh = () => {
    const next = {
      query: app.querySelector("#q").value,
      category: app.querySelector("#cat").value,
      store: app.querySelector("#store").value,
      minOff: Number(app.querySelector("#minoff").value),
      sort: app.querySelector("#sort").value,
    };
    const list = applyFilters(deals, next);
    grid.innerHTML = list.map(dealCard).join("\n") || `<p class="empty">No deal matches those filters. Loosen one and try again.</p>`;
    const lows = list.filter((d) => d.verdict === "new-low").length;
    count.textContent = `Showing ${list.length} of ${deals.length} deals · ${lows} new low${lows === 1 ? "" : "s"}`;
    writeState(next);
  };
  for (const id of ["q", "cat", "store", "minoff", "sort"]) {
    app.querySelector(`#${id}`).addEventListener("input", refresh);
    app.querySelector(`#${id}`).addEventListener("change", refresh);
  }
  app.querySelector("#controls").addEventListener("submit", (e) => e.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Deal Beacon`;
    app.innerHTML = found ? dealPage(found, SALE_WINDOWS[found.store]) : missingPage();
  } else {
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
