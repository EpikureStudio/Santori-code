// =====================================================
// SEVEN-DAYS-MINIMUM.JS – Product pages: 7-night minimum
// =====================================================
// On product (product.js) pages: if selected dates are < 7 days,
// hide the booking button and show the minimum-booking message.
(function () {
  "use strict";

  var MIN_NIGHTS = 7;

  function getNightsFromPage() {
    var checkinEl = document.getElementById("checkin");
    var checkoutEl = document.getElementById("checkout");
    if (!checkinEl) return null;

    var checkinVal = (checkinEl.value || "").trim();
    var checkoutVal = checkoutEl ? (checkoutEl.value || "").trim() : "";

    var startStr, endStr;
    if (checkinVal.indexOf("|") >= 0) {
      var parts = checkinVal.split("|").map(function (s) { return s.trim(); });
      startStr = parts[0];
      endStr = parts[1];
    } else if (checkinVal && checkoutVal) {
      startStr = checkinVal;
      endStr = checkoutVal;
    } else {
      return null;
    }

    if (!startStr || !endStr) return null;
    var start = new Date(startStr);
    var end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
    var nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return nights;
  }

  function applyVisibility(nights) {
    var btnWrapper = document.querySelector(".contact--btn-wrapper.is--bookingbtn") ||
                     document.querySelector(".contact--btn-wrapper");
    var minimumEl = document.getElementById("minimumbooking");

    if (!btnWrapper && !minimumEl) return;

    if (nights !== null && nights < MIN_NIGHTS) {
      if (btnWrapper) btnWrapper.style.display = "none";
      if (minimumEl) minimumEl.style.display = "flex";
    } else {
      if (btnWrapper) btnWrapper.style.display = "";
      if (minimumEl) minimumEl.style.display = "none";
    }
  }

  function updateFromDates() {
    var nights = getNightsFromPage();
    applyVisibility(nights);
  }

  function init() {
    if (!window.location.pathname.includes("/checkout")) {
      var checkinEl = document.getElementById("checkin");
      var minimumEl = document.getElementById("minimumbooking");
      var btnWrapper = document.querySelector(".contact--btn-wrapper.is--bookingbtn") ||
                       document.querySelector(".contact--btn-wrapper");
      if (!checkinEl || (!minimumEl && !btnWrapper)) return;
    } else {
      return;
    }

    updateFromDates();

    var checkinEl = document.getElementById("checkin");
    if (checkinEl) {
      checkinEl.addEventListener("change", updateFromDates);
      checkinEl.addEventListener("input", updateFromDates);
    }

    setTimeout(updateFromDates, 1200);
    setInterval(updateFromDates, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
