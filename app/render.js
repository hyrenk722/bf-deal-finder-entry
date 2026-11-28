/* DealSieve rendering: the deal grid and the per-deal detail page.
   Routes live in the hash: "#/" is the list, "#/deal/<id>" is one deal.
   Filter state lives in the query string (?q=&category=&store=&mind=&sort=)
   so a filtered view has its own shareable address. */

const SORT_LABELS = {
  best: "Best true deals first",
  pct: "Biggest % off",
  price: "Lowest price",
  newest: "Newest checked"
};

function money(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "$–";
  return "$" + value.toFixed(2).replace(/\.00$/, "");
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function signalClass(signal) {
  if (signal === "TRUE LOW") return "sig-low";
  if (signal === "STRONG DEAL") return "sig-strong";
  return "sig-routine";
}

function readState() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get("q") || "",
    category: params.get("category") || "All",
    store: params.get("store") || "All",
    minPct: parseInt(params.get("mind") || "0", 10) || 0,
    sort: params.get("sort") || "best"
  };
}

function stateToQuery(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category && state.category !== "All") params.set("category", state.category);
  if (state.store && state.store !== "All") params.set("store", state.store);
  if (state.minPct) params.set("mind", String(state.minPct));
  if (state.sort && state.sort !== "best") params.set("sort", state.sort);
  const text = params.toString();
  return text ? "?" + text : "";
}

function fillSelect(select, values, current) {
  select.innerHTML = "";
  // A value from the URL that is not on the menu still gets an option
  // carrying exactly that value (selected), so the control never shows a
  // filter different from the one actually applied.
  if (current !== "" && values.indexOf(current) === -1) {
    const temp = document.createElement("option");
    temp.value = current;
    temp.textContent = current;
    temp.selected = true;
    select.appendChild(temp);
  }
  values.forEach(function (value) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    if (value === current) option.selected = true;
    select.appendChild(option);
  });
}

function dealCard(deal) {
  const card = document.createElement("article");
  card.className = "card";
  const pct = dealDiscount(deal);
  card.innerHTML =
    '<a class="card-link" href="#/deal/' + deal.id + '">' +
    '<span class="card-store">' + escapeHtml(deal.store) + '</span>' +
    '<span class="card-cat">' + escapeHtml(deal.category) + '</span>' +
    '<h3>' + escapeHtml(deal.name) + '</h3>' +
    '<p class="card-price"><strong>' + money(deal.sale) + '</strong> ' +
    '<s>' + money(deal.usual) + '</s> ' +
    '<span class="pct">-' + pct + '%</span></p>' +
    '<p><span class="signal ' + signalClass(deal.signal) + '">' + escapeHtml(deal.signal) + '</span></p>' +
    '<p class="checked">Checked ' + deal.checkedAt + ' ' + (deal.checkedDay || CHECK_DAY) + ' &middot; ' +
    escapeHtml(deal.source) + '</p>' +
    '</a>' +
    '<a class="store-btn" href="' + escapeHtml(deal.link) + '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) + ' &rarr;</a>';
  return card;
}

function renderList(state) {
  const grid = document.getElementById("grid");
  const detail = document.getElementById("detail");
  const count = document.getElementById("count");
  detail.hidden = true;
  grid.hidden = false;
  const filtered = sortDeals(applyFilters(DEALS, state), state.sort);
  grid.innerHTML = "";
  if (filtered.length === 0) {
    grid.innerHTML = "<p class=\"empty\">No deals match those filters. Clear the search or lower the minimum discount.</p>";
  } else {
    filtered.forEach(function (deal) { grid.appendChild(dealCard(deal)); });
  }
  count.textContent = "Showing " + filtered.length + " of " + DEALS.length + " deals";
}

function renderDetail(deal) {
  const grid = document.getElementById("grid");
  const detail = document.getElementById("detail");
  const count = document.getElementById("count");
  grid.hidden = true;
  detail.hidden = false;
  count.textContent = "";
  const pct = dealDiscount(deal);
  const others = sameProductElsewhere(deal, DEALS);
  let compare = "";
  if (others.length > 0) {
    const rows = others.map(function (other) {
      const better = other.sale < deal.sale;
      return "<li><strong>" + escapeHtml(other.store) + ":</strong> " + money(other.sale) +
        " (" + dealDiscount(other) + "% off)" + (better ? " &mdash; cheaper here" : "") + "</li>";
    }).join("");
    compare = "<h3>Same product at other stores</h3><ul class=\"compare\">" + rows + "</ul>";
  }
  detail.innerHTML =
    '<p><a class="back" href="' + stateToQuery(readState()) + '#/">&larr; All deals</a></p>' +
    '<article class="detail-card">' +
    '<p><span class="card-store">' + escapeHtml(deal.store) + '</span> ' +
    '<span class="card-cat">' + escapeHtml(deal.category) + '</span></p>' +
    '<h2>' + escapeHtml(deal.name) + '</h2>' +
    '<p class="detail-price"><strong>' + money(deal.sale) + '</strong> ' +
    '<s>' + money(deal.usual) + '</s> ' +
    '<span class="pct big">-' + pct + '%</span></p>' +
    '<p>You save ' + money(deal.usual - deal.sale) + ' off the usual price.</p>' +
    '<p><span class="signal ' + signalClass(deal.signal) + '">' + escapeHtml(deal.signal) + '</span></p>' +
    '<p class="why">' + escapeHtml(deal.signalWhy) + '</p>' +
    (deal.window ? '<p class="window">On sale: ' + escapeHtml(deal.window) + '</p>' : '') +
    compare +
    '<p class="checked">Price checked ' + deal.checkedAt + ' ' + (deal.checkedDay || CHECK_DAY) +
    ' at ' + escapeHtml(deal.source) + '. Prices can change; the store page is the final word.</p>' +
    '<a class="store-btn big" href="' + escapeHtml(deal.link) + '" target="_blank" rel="noopener">View at ' +
    escapeHtml(deal.store) + ' &rarr;</a>' +
    '</article>';
}

function route() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)/);
  if (match) {
    const deal = DEALS.find(function (d) { return d.id === match[1]; });
    if (deal) { renderDetail(deal); return; }
  }
  renderList(readState());
}

function bindControls() {
  const state = readState();
  const q = document.getElementById("q");
  const category = document.getElementById("category");
  const store = document.getElementById("store");
  const mind = document.getElementById("mind");
  const sort = document.getElementById("sort");
  q.value = state.q;
  fillSelect(category, ["All"].concat(distinctValues(DEALS, "category")), state.category);
  fillSelect(store, ["All"].concat(distinctValues(DEALS, "store")), state.store);
  fillSelect(mind, ["0", "15", "25", "40", "50"], String(state.minPct));
  mind.querySelectorAll("option").forEach(function (option) {
    option.textContent = option.value === "0" ? "Any discount" : option.value + "% off or more";
  });
  fillSelect(sort, Object.keys(SORT_LABELS), state.sort);
  sort.querySelectorAll("option").forEach(function (option) {
    option.textContent = SORT_LABELS[option.value] || option.value;
  });
  document.getElementById("controls").addEventListener("submit", function (event) {
    event.preventDefault();
    const next = {
      q: q.value,
      category: category.value,
      store: store.value,
      minPct: parseInt(mind.value, 10) || 0,
      sort: sort.value
    };
    window.location.search = stateToQuery(next).slice(1);
  });
  const counts = countBySignal(DEALS);
  document.getElementById("stats").textContent =
    DEALS.length + " deals · " + distinctValues(DEALS, "store").length +
    " stores · " + counts["TRUE LOW"] + " true lows · " +
    counts["STRONG DEAL"] + " strong deals · prices checked 27–28 Nov 2026";
  window.addEventListener("hashchange", route);
}

bindControls();
route();
