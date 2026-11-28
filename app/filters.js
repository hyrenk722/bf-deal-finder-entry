/* DealSieve filter, sort and signal logic.
   Kept apart from rendering so the rules for "what counts as a good deal"
   live in exactly one place. */

const SIGNAL_WEIGHT = {
  "TRUE LOW": 300,
  "STRONG DEAL": 200,
  "ROUTINE SALE": 100
};

/* Discount worked out from the two prices, so a stored pct can never drift
   away from what the card shows. */
function dealDiscount(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

/* Ranking for "Best true deals first": the honesty signal matters most,
   then the size of the cut, then the lower sale price. */
function rankDeal(deal) {
  const base = SIGNAL_WEIGHT[deal.signal] || 0;
  return base + dealDiscount(deal) * 10 - Math.min(deal.sale, 9999) / 10000;
}

function dealMatches(deal, state) {
  if (state.q) {
    const needle = state.q.trim().toLowerCase();
    const hay = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
    if (!hay.includes(needle)) return false;
  }
  if (state.category && state.category !== "All" && deal.category !== state.category) {
    return false;
  }
  if (state.store && state.store !== "All" && deal.store !== state.store) {
    return false;
  }
  if (state.minPct && dealDiscount(deal) < state.minPct) return false;
  return true;
}

function applyFilters(deals, state) {
  return deals.filter(function (deal) { return dealMatches(deal, state); });
}

function sortDeals(deals, sortKey) {
  const list = deals.slice();
  if (sortKey === "pct") {
    list.sort(function (a, b) { return dealDiscount(b) - dealDiscount(a); });
  } else if (sortKey === "price") {
    list.sort(function (a, b) { return a.sale - b.sale; });
  } else if (sortKey === "newest") {
    list.sort(function (a, b) {
      if (a.checkedAt !== b.checkedAt) return a.checkedAt < b.checkedAt ? 1 : -1;
      return rankDeal(b) - rankDeal(a);
    });
  } else {
    list.sort(function (a, b) {
      const byRank = rankDeal(b) - rankDeal(a);
      if (byRank !== 0) return byRank;
      return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
    });
  }
  return list;
}

/* Other stores carrying the same product (same "group"), cheapest first. */
function sameProductElsewhere(deal, deals) {
  if (!deal.group) return [];
  return deals
    .filter(function (other) { return other.group === deal.group && other.id !== deal.id; })
    .sort(function (a, b) { return a.sale - b.sale; });
}

function distinctValues(deals, field) {
  const seen = [];
  deals.forEach(function (deal) {
    if (seen.indexOf(deal[field]) === -1) seen.push(deal[field]);
  });
  return seen.sort();
}

/* How many deals carry each honesty signal, for the header summary. */
function countBySignal(deals) {
  const counts = { "TRUE LOW": 0, "STRONG DEAL": 0, "ROUTINE SALE": 0 };
  deals.forEach(function (deal) {
    if (counts[deal.signal] !== undefined) counts[deal.signal] += 1;
  });
  return counts;
}
