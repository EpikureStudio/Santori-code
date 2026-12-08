// =====================================================
// PRICE-CALCULATOR.JS – Prorate weekly price by nights
// =====================================================
// Used on checkout and product pages. Price is per week;
// total = (pricePerWeek * nights) / 7.
// Load this before checkout.js and (if needed) product.js.
(function () {
  "use strict";

  var CURRENCY_MAP = { "€": "eur", "£": "gbp", "$": "usd" };
  var CURRENCY_SYMBOLS = { eur: "€", gbp: "£", usd: "$" };

  /**
   * Parse price string (e.g. "€7,920 — €25,200" or "€7,920").
   * Returns { amount: number (min), amountMax: number or null (max if range), currency: string }.
   */
  function parsePrice(priceText) {
    if (!priceText || typeof priceText !== "string") return { amount: null, amountMax: null, currency: null };
    var currency = null;
    for (var sym in CURRENCY_MAP) {
      if (priceText.indexOf(sym) >= 0) {
        currency = CURRENCY_MAP[sym];
        break;
      }
    }
    if (!currency) return { amount: null, amountMax: null, currency: null };
    var cleaned = priceText.replace(/[€£$]/g, "").replace(/\s/g, "");
    var parts = cleaned.split(/\u2014|[—\-–]/).map(function (s) {
      var n = parseFloat(s.replace(/,/g, ""));
      return isNaN(n) ? null : n;
    }).filter(function (n) { return n != null; });
    var minAmount = parts.length ? Math.min.apply(null, parts) : null;
    var maxAmount = parts.length >= 2 ? Math.max.apply(null, parts) : null;
    if (minAmount != null && maxAmount != null && minAmount === maxAmount) maxAmount = null;
    return { amount: minAmount, amountMax: maxAmount, currency: currency };
  }

  /**
   * Total for stay: (pricePerWeek * nights) / 7.
   * Rounds to 2 decimals.
   */
  function calculateTotalFromWeekly(weeklyAmount, nights) {
    if (weeklyAmount == null || nights == null || nights <= 0) return null;
    var total = (weeklyAmount * nights) / 7;
    return Math.round(total * 100) / 100;
  }

  /**
   * Nights between checkin and checkout (YYYY-MM-DD strings).
   */
  function getNightsFromDates(checkin, checkout) {
    if (!checkin || !checkout) return null;
    var start = new Date(checkin);
    var end = new Date(checkout);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }

  /**
   * Format amount with currency for display (e.g. "€1,234.56").
   */
  function formatPrice(amount, currencyCode) {
    if (amount == null || !currencyCode) return "";
    var sym = CURRENCY_SYMBOLS[currencyCode] || currencyCode;
    return sym + Math.round(amount).toLocaleString();
  }

  window.PriceCalculator = {
    parsePrice: parsePrice,
    calculateTotalFromWeekly: calculateTotalFromWeekly,
    getNightsFromDates: getNightsFromDates,
    formatPrice: formatPrice
  };
})();
