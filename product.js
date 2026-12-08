// --------------------- Memberstack 2.0 Profile Data Population --------------------- //
console.log("Product.js - Memberstack v2 code loaded");

// Function to populate form with member data (Memberstack 2.0 API)
async function populateMemberData() {
  console.log("Starting populateMemberData function for Memberstack v2");

  try {
    // Wait for Memberstack v2 to be ready using $memberstackReady
    console.log("Waiting for $memberstackReady...");
    await window.$memberstackReady;
    console.log("Memberstack v2 is ready!");

    // Get the current logged-in member using $memberstackDom
    console.log("Getting current member from $memberstackDom...");
    const memberData = await window.$memberstackDom.getCurrentMember();
    console.log("Member data response:", memberData);

    const member = memberData.data;
    console.log("Current member:", member);

    if (member) {
      console.log("Member email:", member.auth?.email);
      console.log("Member customFields:", member.customFields);

      // Populate email field
      const emailField = document.getElementById("email");
      console.log("Email field found:", emailField);
      if (emailField && member.auth?.email) {
        emailField.value = member.auth.email;
        console.log("Email populated:", member.auth.email);
      }

      // Populate custom fields from Memberstack
      if (member.customFields) {
        console.log("All custom fields:", member.customFields);

        // First name field
        const firstnameField = document.getElementById("firstname");
        console.log("Firstname field found:", firstnameField);
        const firstName = member.customFields["first-name"];
        console.log("First name value:", firstName);
        if (firstnameField) {
          firstnameField.value = firstName || "";
          console.log("First name populated:", firstName);
        }

        // Last name field
        const lastnameField = document.getElementById("lastname");
        console.log("Lastname field found:", lastnameField);
        const lastName = member.customFields["last-name"];
        console.log("Last name value:", lastName);
        if (lastnameField) {
          lastnameField.value = lastName || "";
          console.log("Last name populated:", lastName);
        }

        // Phone field
        const phoneField = document.getElementById("phone");
        console.log("Phone field found:", phoneField);
        const phone = member.customFields.phone;
        console.log("Phone value:", phone);
        if (phoneField) {
          phoneField.value = phone || "";
          console.log("Phone populated:", phone);
        }
      }

      console.log("Profile data loaded successfully!");
    } else {
      console.log("No member logged in");
    }
  } catch (error) {
    console.log("Error fetching member data:", error);
    console.log("Error details:", error.message);
  }
}

// Run when DOM is ready (handles both cases: before and after DOMContentLoaded)
if (document.readyState === "loading") {
  console.log("DOM still loading, waiting for DOMContentLoaded");
  document.addEventListener("DOMContentLoaded", populateMemberData);
} else {
  console.log("DOM already loaded, running immediately");
  populateMemberData();
}

// --------------------- Price Range Management --------------------- //
// Store base weekly prices for dynamic calculation
let basePrices = {
  usd: { low: 0, high: 0 },
  euro: { low: 0, high: 0 },
  gbp: { low: 0, high: 0 },
};

// Store ORIGINAL weekly prices (never modified, used for price input)
let originalWeeklyPrices = {
  usd: { low: 0, high: 0, text: "" },
  euro: { low: 0, high: 0, text: "" },
  gbp: { low: 0, high: 0, text: "" },
};

// Function to extract and store base prices from the page
function storeBasePrices() {
  console.log("=== STORING BASE PRICES ===");

  const priceRangeSection = document.querySelector(".relative.is--price-range");
  if (!priceRangeSection) {
    console.log("❌ Price range section not found");
    return;
  }

  console.log("✅ Price range section found");

  const currencies = [
    { class: "is--gbp", key: "gbp" }, // Index 0: £ Pound
    { class: "is--euro", key: "euro" }, // Index 1: € Euro
    { class: "is--usd", key: "usd" }, // Index 2: $ Dollar
  ];

  // Get OLD price elements (these should contain the original base prices)
  const oldPriceElements = priceRangeSection.querySelectorAll(
    ".heading-style-10.is--price-old",
  );

  console.log(`Found ${oldPriceElements.length} OLD price elements`);

  // If no OLD price elements, try NEW price elements as fallback
  let priceElements = oldPriceElements;
  if (oldPriceElements.length === 0) {
    console.log("No OLD price elements, trying NEW price elements...");
    priceElements = priceRangeSection.querySelectorAll(
      ".heading-style-12.is--price",
    );
    console.log(`Found ${priceElements.length} NEW price elements`);
  }

  currencies.forEach((currency, index) => {
    console.log(`\n--- Storing ${currency.key} prices (index ${index}) ---`);

    const priceElement = priceElements[index];

    if (!priceElement) {
      console.log(`❌ Price element not found at index ${index}`);
      return;
    }

    const priceText = priceElement.textContent.trim();
    console.log(`Price text: "${priceText}"`);

    // Try to match price RANGE first (e.g., "$23,000 — $40,000")
    let priceRangeMatch = priceText.match(
      /[\$€£]?([\d,]+)\s*[—\-]\s*[\$€£]?([\d,]+)/,
    );

    let lowPrice, highPrice;

    if (priceRangeMatch) {
      // Price range found
      lowPrice = parseFloat(priceRangeMatch[1].replace(/,/g, ""));
      highPrice = parseFloat(priceRangeMatch[2].replace(/,/g, ""));
      console.log(`Parsed RANGE: ${lowPrice} - ${highPrice}`);
    } else {
      // Try to match SINGLE price (e.g., "$23,000")
      const singlePriceMatch = priceText.match(/[\$€£]?([\d,]+)/);

      if (singlePriceMatch) {
        const price = parseFloat(singlePriceMatch[1].replace(/,/g, ""));
        lowPrice = price;
        highPrice = price;
        console.log(`Parsed SINGLE price: ${price}`);
      } else {
        console.log(`❌ Could not parse price format`);
        return;
      }
    }

    // Validate prices are reasonable (not zero, high >= low)
    if (lowPrice > 0 && highPrice >= lowPrice) {
      basePrices[currency.key].low = lowPrice;
      basePrices[currency.key].high = highPrice;

      // ALSO store original weekly prices that NEVER get modified
      originalWeeklyPrices[currency.key].low = lowPrice;
      originalWeeklyPrices[currency.key].high = highPrice;
      originalWeeklyPrices[currency.key].text = priceText;

      console.log(
        `✅ Base ${currency.key} prices stored:`,
        basePrices[currency.key].low,
        highPrice > lowPrice ? `- ${basePrices[currency.key].high}` : "",
      );
    } else {
      console.log(`❌ Invalid price: ${lowPrice} - ${highPrice}`);
    }
  });

  console.log("\n=== FINAL BASE PRICES ===");
  console.log("GBP (£):", basePrices.gbp);
  console.log("EUR (€):", basePrices.euro);
  console.log("USD ($):", basePrices.usd);
}

// Function to calculate number of days between two dates (same as nights for a stay)
function calculateDays(startDate, endDate) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const diffTime = Math.abs(endDate - startDate);
  const diffDays = Math.ceil(diffTime / millisecondsPerDay);
  return Math.max(1, diffDays); // Minimum 1 day
}

// Get nights between checkin and checkout (YYYY-MM-DD strings). Uses PriceCalculator if available.
function getNightsForStay(checkinStr, checkoutStr) {
  if (!checkinStr || !checkoutStr) return null;
  if (
    typeof window.PriceCalculator !== "undefined" &&
    window.PriceCalculator.getNightsFromDates
  ) {
    return window.PriceCalculator.getNightsFromDates(checkinStr, checkoutStr);
  }
  const start = new Date(checkinStr);
  const end = new Date(checkoutStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}

// Prorate weekly amount by nights: (weekly * nights) / 7
function prorateWeeklyForNights(weeklyAmount, nights) {
  if (weeklyAmount == null || nights == null || nights <= 0) return null;
  if (
    typeof window.PriceCalculator !== "undefined" &&
    window.PriceCalculator.calculateTotalFromWeekly
  ) {
    return window.PriceCalculator.calculateTotalFromWeekly(
      weeklyAmount,
      nights,
    );
  }
  return Math.round(((weeklyAmount * nights) / 7) * 100) / 100;
}

// Restore visible price elements to weekly display: new = discounted (basePrices), old = original (originalWeeklyPrices)
function restoreWeeklyPriceDisplay() {
  const priceRangeSection = document.querySelector(".relative.is--price-range");
  if (!priceRangeSection) return;
  const currencyKeys = ["gbp", "euro", "usd"];
  const currencySymbols = ["£", "€", "$"];
  var newPriceEls = priceRangeSection.querySelectorAll(
    ".heading-style-12.is--price",
  );
  var oldPriceEls = priceRangeSection.querySelectorAll(
    ".heading-style-10.is--price-old",
  );
  currencyKeys.forEach(function (key, index) {
    var sym = currencySymbols[index];
    // NEW line: discounted weekly (basePrices)
    if (
      basePrices &&
      basePrices[key] &&
      (basePrices[key].low > 0 || basePrices[key].high > 0)
    ) {
      var low = basePrices[key].low;
      var high =
        basePrices[key].high != null && basePrices[key].high > low
          ? basePrices[key].high
          : low;
      var text =
        low === high
          ? sym + low.toLocaleString()
          : sym + low.toLocaleString() + " — " + sym + high.toLocaleString();
      var el = priceRangeSection.querySelector(
        ".heading-style-12.is--price.is--" + key,
      );
      if (!el && newPriceEls.length > index) el = newPriceEls[index];
      if (el) el.textContent = text;
    }
    // OLD line: original weekly (originalWeeklyPrices)
    if (originalWeeklyPrices[key] && originalWeeklyPrices[key].text) {
      var oldEl = priceRangeSection.querySelector(
        ".heading-style-10.is--price-old.is--" + key,
      );
      if (!oldEl && oldPriceEls.length > index) oldEl = oldPriceEls[index];
      if (oldEl) oldEl.textContent = originalWeeklyPrices[key].text;
    }
  });
}

// Function to update price displays based on selected dates (shows total for stay, not per week)
function updatePricesForDates(checkinDate, checkoutDate) {
  const savedCurrencyIndex = parseInt(
    localStorage.getItem("selectedCurrency") || "0",
  );
  const currencyKeys = ["gbp", "euro", "usd"];
  const currencySymbols = ["£", "€", "$"];
  const currencyKey = currencyKeys[savedCurrencyIndex];
  const symbol = currencySymbols[savedCurrencyIndex] || "£";

  // Budget and price inputs always carry WEEKLY rate so checkout can prorate
  updateCurrencyAndBudgetInputs(savedCurrencyIndex);
  updatePriceInput(savedCurrencyIndex);

  // If no valid date range, show weekly prices
  if (!checkinDate || !checkoutDate) {
    restoreWeeklyPriceDisplay();
    console.log("No dates selected, showing weekly prices");
    return;
  }

  const nights = getNightsForStay(checkinDate, checkoutDate);
  if (nights == null || nights <= 0) {
    restoreWeeklyPriceDisplay();
    console.log("Invalid dates, showing weekly prices");
    return;
  }

  const priceRangeSection = document.querySelector(".relative.is--price-range");
  if (!priceRangeSection) {
    console.log("Price range section not found");
    return;
  }

  var newPriceEls = priceRangeSection.querySelectorAll(
    ".heading-style-12.is--price",
  );
  var oldPriceEls = priceRangeSection.querySelectorAll(
    ".heading-style-10.is--price-old",
  );

  // Update both OLD (pre-discount) and NEW (discounted) lines – prorated for selected dates
  currencyKeys.forEach(function (key, index) {
    const sym = currencySymbols[index];

    // NEW price (.heading-style-12.is--price): use basePrices (discounted weekly)
    const newWeekly = basePrices[key];
    if (newWeekly && (newWeekly.low > 0 || newWeekly.high > 0)) {
      const low = newWeekly.low;
      const high =
        newWeekly.high != null && newWeekly.high > low ? newWeekly.high : low;
      const totalLow = prorateWeeklyForNights(low, nights);
      const totalHigh = prorateWeeklyForNights(high, nights);
      let displayText;
      if (totalLow != null && totalHigh != null && totalHigh > totalLow) {
        displayText =
          sym +
          Math.round(totalLow).toLocaleString() +
          " — " +
          sym +
          Math.round(totalHigh).toLocaleString();
      } else if (totalLow != null) {
        displayText = sym + Math.round(totalLow).toLocaleString();
      } else {
        displayText = null;
      }
      if (displayText) {
        var el = priceRangeSection.querySelector(
          ".heading-style-12.is--price.is--" + key,
        );
        if (!el && newPriceEls.length > index) el = newPriceEls[index];
        if (el) el.textContent = displayText;
      }
    }

    // OLD price (.heading-style-10.is--price-old): use originalWeeklyPrices (pre-discount weekly)
    const oldWeekly = originalWeeklyPrices[key];
    if (oldWeekly && (oldWeekly.low > 0 || oldWeekly.text)) {
      const low = oldWeekly.low;
      const high =
        oldWeekly.high != null && oldWeekly.high > low ? oldWeekly.high : low;
      const totalLow = prorateWeeklyForNights(low, nights);
      const totalHigh = prorateWeeklyForNights(high, nights);
      let displayText;
      if (totalLow != null && totalHigh != null && totalHigh > totalLow) {
        displayText =
          sym +
          Math.round(totalLow).toLocaleString() +
          " — " +
          sym +
          Math.round(totalHigh).toLocaleString();
      } else if (totalLow != null) {
        displayText = sym + Math.round(totalLow).toLocaleString();
      } else {
        displayText = null;
      }
      if (displayText) {
        var oldEl = priceRangeSection.querySelector(
          ".heading-style-10.is--price-old.is--" + key,
        );
        if (!oldEl && oldPriceEls.length > index) oldEl = oldPriceEls[index];
        if (oldEl) oldEl.textContent = displayText;
      }
    }
  });

  console.log(
    "Prices updated for selected dates:",
    checkinDate,
    "to",
    checkoutDate,
    "(" + nights + " nights), showing total for stay",
  );
}

// Function to restore dates from localStorage
function restoreSavedDates() {
  console.log("=== RESTORING DATES FROM LOCALSTORAGE ===");

  const savedCheckin = localStorage.getItem("savedCheckinDate");
  const savedCheckout = localStorage.getItem("savedCheckoutDate");

  console.log("Saved checkin:", savedCheckin);
  console.log("Saved checkout:", savedCheckout);

  if (savedCheckin && savedCheckout) {
    console.log("Found saved dates, attempting to restore...");

    const checkinField = document.getElementById("checkin");
    const checkoutField = document.getElementById("checkout");

    if (checkinField && checkinField._flatpickr) {
      console.log("Flatpickr instance found, setting dates...");
      checkinField._flatpickr.setDate([savedCheckin, savedCheckout], true);
      console.log("✅ Dates restored to flatpickr");

      // Update prices with saved dates
      updatePricesForDates(savedCheckin, savedCheckout);
    } else {
      console.log("⚠️ Flatpickr not ready yet, trying manual population...");

      // Fallback: set input values directly
      if (checkinField) {
        checkinField.value = savedCheckin;
      }
      if (checkoutField) {
        checkoutField.value = savedCheckout;
      }

      // Update prices
      updatePricesForDates(savedCheckin, savedCheckout);
    }
  } else {
    console.log("No saved dates found in localStorage");
  }
}

// Function to check for existing dates and update prices
function checkAndUpdatePricesOnLoad() {
  console.log("Checking for existing dates on page load...");

  const checkinField = document.getElementById("checkin");
  const checkoutField = document.getElementById("checkout");

  if (!checkinField) {
    console.log("Check-in field not found");
    return;
  }

  // Wait a bit for URL parameters and flatpickr to populate
  setTimeout(() => {
    var checkinValue = checkinField.value
      ? String(checkinField.value).trim()
      : "";
    var checkoutValue = checkoutField
      ? checkoutField.value
        ? String(checkoutField.value).trim()
        : ""
      : "";

    // Single-field mode: checkin holds "YYYY-MM-DD | YYYY-MM-DD"
    if (checkinValue && checkinValue.indexOf("|") !== -1) {
      var parts = checkinValue.split("|").map(function (s) {
        return s.trim();
      });
      if (parts.length >= 2 && parts[0] && parts[1]) {
        checkinValue = parts[0];
        checkoutValue = parts[1];
      }
    }

    console.log("Checkin value on load:", checkinValue);
    console.log("Checkout value on load:", checkoutValue);

    if (checkinValue && checkoutValue) {
      console.log("Found existing dates, updating prices...");
      updatePricesForDates(checkinValue, checkoutValue);
    } else {
      console.log("No existing dates, showing base weekly prices");
    }
  }, 800); // Wait for URL params and flatpickr to initialize
}

// --------------------- Date Restoration Logic --------------------- //
// Function to run restoration logic after date picker initialization
function runDateRestorationLogic() {
  console.log("=== DATE RESTORATION CHECK ===");

  // Check if URL has date parameters
  const urlParams = new URLSearchParams(window.location.search);
  const hasUrlDates = urlParams.has("checkin") && urlParams.has("checkout");

  console.log("URL params present:", hasUrlDates);
  console.log("Current localStorage dates:", {
    checkin: localStorage.getItem("savedCheckinDate"),
    checkout: localStorage.getItem("savedCheckoutDate"),
  });

  // Store base prices EARLY, before any other operations
  // This ensures we capture the original HTML prices
  setTimeout(() => {
    console.log("EARLY: Storing initial base prices from HTML...");
    storeBasePrices();
  }, 100);

  // Restore dates after a delay
  setTimeout(() => {
    if (hasUrlDates) {
      console.log(
        "URL params found, they will be processed by populateFromURLParams()",
      );
      // URL params will be handled by populateFromURLParams() function
      // which runs separately and saves to localStorage
    } else {
      // No URL dates, restore from localStorage
      console.log("No URL params, attempting to restore from localStorage");
      console.log("localStorage contents:", {
        checkin: localStorage.getItem("savedCheckinDate"),
        checkout: localStorage.getItem("savedCheckoutDate"),
      });
      restoreSavedDates();
    }
  }, 1500);

  // Check for existing dates and update prices if found
  setTimeout(() => {
    checkAndUpdatePricesOnLoad();
  }, 1800);
}

// --------------------- Date Range Helpers for Flatpickr --------------------- //
/** Parse .reservations-list on this product page into ranges to disable in flatpickr. Returns [{ from, to }] in YYYY-MM-DD. */
function getReservedDateRangesForProduct() {
  const list = document.querySelector(".reservations-list");
  if (!list) return [];
  const items = list.querySelectorAll(".w-dyn-item");
  const ranges = [];
  items.forEach((node) => {
    const checkinEl = node.querySelector('[reservation="checkin"]');
    const checkoutEl = node.querySelector('[reservation="checkout"]');
    const checkin = checkinEl?.textContent?.trim();
    const checkout = checkoutEl?.textContent?.trim();
    if (checkin && checkout) {
      ranges.push({ from: checkin, to: checkout });
    }
  });
  if (ranges.length) {
    console.log("Reserved date ranges (disabled in picker):", ranges);
  }
  return ranges;
}

// Parse date ranges from richtext--dates element
function parseAvailableDateRanges() {
  const richtextDates = document.querySelector(".richtext--dates");

  if (!richtextDates) {
    console.log("No .richtext--dates element found, all dates available");
    return null;
  }

  const dateRangesText = richtextDates.textContent || "";
  const rangePattern = /(\d{2})\/(\d{2})\s*-\s*(\d{2})\/(\d{2})/g;
  const ranges = [];
  let match;

  while ((match = rangePattern.exec(dateRangesText)) !== null) {
    ranges.push({
      startMonth: parseInt(match[1]),
      startDay: parseInt(match[2]),
      endMonth: parseInt(match[3]),
      endDay: parseInt(match[4]),
    });
  }

  console.log("Parsed date ranges from .richtext--dates:", ranges);
  return ranges.length > 0 ? ranges : null;
}

// Generate enabled date ranges for flatpickr (multiple years)
function generateEnabledDates(ranges) {
  if (!ranges) return null;

  const enabledRanges = [];
  const currentYear = new Date().getFullYear();

  // Generate date ranges for current year and next 2 years
  for (let year = currentYear; year <= currentYear + 2; year++) {
    ranges.forEach((range) => {
      const fromDate = new Date(year, range.startMonth - 1, range.startDay);
      const toDate = new Date(year, range.endMonth - 1, range.endDay);

      // Handle year wrapping (e.g., 12/20 - 01/15)
      if (range.startMonth > range.endMonth) {
        // Split into two ranges
        const endOfYear = new Date(year, 11, 31); // Dec 31
        const startOfNextYear = new Date(year + 1, 0, 1); // Jan 1
        const toDateNextYear = new Date(
          year + 1,
          range.endMonth - 1,
          range.endDay,
        );

        enabledRanges.push({ from: fromDate, to: endOfYear });
        enabledRanges.push({ from: startOfNextYear, to: toDateNextYear });
      } else {
        enabledRanges.push({ from: fromDate, to: toDate });
      }
    });
  }

  console.log("Generated enabled date ranges for flatpickr:", enabledRanges);
  return enabledRanges;
}

// --------------------- Flatpickr Date Pickers --------------------- //
// Initialize date pickers for check-in and check-out fields
function initializeDatePickers() {
  console.log("Initializing Flatpickr date pickers...");

  // Check if Flatpickr is loaded
  if (typeof flatpickr === "undefined") {
    console.error(
      "Flatpickr is not loaded! Please add Flatpickr script to your page.",
    );
    return;
  }

  const checkinField = document.getElementById("checkin");
  const checkoutField = document.getElementById("checkout");

  console.log("Looking for fields...");
  console.log("Check-in field:", checkinField);
  console.log("Check-out field:", checkoutField);

  if (!checkinField) {
    console.log("Check-in field not found on this page, skipping.");
    return;
  }

  // Parse available date ranges from .richtext--dates
  const availableRanges = parseAvailableDateRanges();
  const enabledDates = generateEnabledDates(availableRanges);

  // Reserved ranges from .reservations-list (this product only) — disable these in the picker
  const reservedRanges = getReservedDateRangesForProduct();

  // Base flatpickr configuration
  const baseFlatpickrConfig = {
    mode: "range",
    minDate: "today",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "m/d/Y",
    locale: {
      rangeSeparator: " | ",
    },
  };

  // Add enable option if we have restricted dates
  if (enabledDates) {
    baseFlatpickrConfig.enable = enabledDates;
    console.log("Date picker restricted to available ranges");
  } else {
    console.log("No date restrictions, all dates after today are available");
  }

  // Disable reserved date ranges so users cannot select booked dates
  if (reservedRanges.length) {
    baseFlatpickrConfig.disable = reservedRanges;
    console.log("Date picker: reserved ranges disabled", reservedRanges.length);
  }

  // If only check-in exists, initialize just that one
  if (!checkoutField) {
    console.log(
      "Check-out field not found. Initializing check-in only with range mode.",
    );

    const singleFieldConfig = {
      ...baseFlatpickrConfig,
      onChange: function (selectedDates, dateStr, instance) {
        console.log("Date range selected:", dateStr);

        if (selectedDates.length === 2) {
          const checkin = instance.formatDate(selectedDates[0], "Y-m-d");
          const checkout = instance.formatDate(selectedDates[1], "Y-m-d");

          checkinField.value = checkin + " | " + checkout;

          localStorage.setItem("savedCheckinDate", checkin);
          localStorage.setItem("savedCheckoutDate", checkout);
          console.log("Saved dates to localStorage:", checkin, checkout);

          updatePricesForDates(checkin, checkout);
        } else {
          // Cleared or incomplete range: show weekly prices
          updatePricesForDates("", "");
        }
      },
    };

    flatpickr(checkinField, singleFieldConfig);
    console.log("Check-in range picker initialized!");

    // Run restoration logic for single field mode
    runDateRestorationLogic();
    return;
  }

  console.log("Both fields found, initializing range picker...");

  // Initialize range date picker (one calendar for both fields)
  const rangePickerConfig = {
    ...baseFlatpickrConfig,
    onChange: function (selectedDates, dateStr, instance) {
      console.log("Date range selected:", selectedDates);
      console.log("Date string:", dateStr);

      if (selectedDates.length === 2) {
        const checkin = instance.formatDate(selectedDates[0], "Y-m-d");
        const checkout = instance.formatDate(selectedDates[1], "Y-m-d");

        checkinField.value = checkin;
        checkoutField.value = checkout;

        console.log("Check-in:", checkin);
        console.log("Check-out:", checkout);

        localStorage.setItem("savedCheckinDate", checkin);
        localStorage.setItem("savedCheckoutDate", checkout);
        console.log("✅ SAVED dates to localStorage:", checkin, checkout);

        updatePricesForDates(checkin, checkout);
      } else {
        // Cleared or incomplete: show weekly prices
        updatePricesForDates("", "");
      }
    },
  };

  const rangePicker = flatpickr(checkinField, rangePickerConfig);

  console.log("Date pickers initialized successfully!");

  // Run restoration logic for two-field mode
  runDateRestorationLogic();
}

// Run date picker initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeDatePickers);
} else {
  initializeDatePickers();
}

// --------------------- Departure Date Picker (Single Date) --------------------- //
function initializeDeparturePicker() {
  console.log("Initializing departure date picker...");

  if (typeof flatpickr === "undefined") {
    console.log("Flatpickr not loaded, skipping departure picker");
    return;
  }

  const departureField = document.getElementById("departure");

  if (!departureField) {
    console.log("Departure field not found on this page, skipping");
    return;
  }

  console.log("Departure field found, initializing single date picker...");

  // Initialize single date picker
  flatpickr(departureField, {
    mode: "single", // Single date selection
    minDate: "today", // Can't select past dates
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "m/d/Y",
    onChange: function (selectedDates, dateStr, instance) {
      console.log("Departure date selected:", dateStr);
      departureField.value = dateStr;
    },
  });

  console.log("Departure date picker initialized!");
}

// Run departure picker initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeDeparturePicker);
} else {
  initializeDeparturePicker();
}

// --------------------- Time Picker --------------------- //
function initializeTimePicker() {
  console.log("Initializing time picker...");

  if (typeof flatpickr === "undefined") {
    console.log("Flatpickr not loaded, skipping time picker");
    return;
  }

  const timeField = document.getElementById("time");

  if (!timeField) {
    console.log("Time field not found on this page, skipping");
    return;
  }

  console.log("Time field found, initializing time picker...");

  // Initialize time picker
  flatpickr(timeField, {
    enableTime: true, // Enable time selection
    noCalendar: true, // Hide calendar, only show time
    dateFormat: "H:i", // 24-hour format (HH:MM)
    altInput: true,
    altFormat: "h:i K", // 12-hour format with AM/PM for display
    time_24hr: false, // Use 12-hour format with AM/PM
    onChange: function (selectedDates, dateStr, instance) {
      console.log("Time selected:", dateStr);
      timeField.value = dateStr;
    },
  });

  console.log("Time picker initialized!");
}

// Run time picker initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeTimePicker);
} else {
  initializeTimePicker();
}

// --------------------- Populate from URL Parameters --------------------- //
// Function to populate form fields from URL parameters
function populateFromURLParams() {
  console.log("Checking URL parameters...");

  const urlParams = new URLSearchParams(window.location.search);
  const checkin = urlParams.get("checkin");
  const checkout = urlParams.get("checkout");
  const departure = urlParams.get("departure");
  const time = urlParams.get("time");
  const guests = urlParams.get("guests");
  const children = urlParams.get("children");
  const luggages = urlParams.get("luggages");
  const from = urlParams.get("from");
  const to = urlParams.get("to");

  console.log(
    "URL params - checkin:",
    checkin,
    "checkout:",
    checkout,
    "departure:",
    departure,
    "time:",
    time,
    "guests:",
    guests,
    "children:",
    children,
    "luggages:",
    luggages,
    "from:",
    from,
    "to:",
    to,
  );

  // Populate guests (doesn't require flatpickr)
  if (guests) {
    const guestsInput = document.getElementById("guests");
    if (guestsInput) {
      guestsInput.value = guests;
      console.log("Guests populated:", guests);
    }
  }

  // Populate children
  if (children) {
    const childrenInput = document.getElementById("children");
    if (childrenInput) {
      childrenInput.value = children;
      console.log("Children populated:", children);
    }
  }

  // Populate luggages
  if (luggages) {
    const luggagesInput = document.getElementById("luggages");
    if (luggagesInput) {
      luggagesInput.value = luggages;
      console.log("Luggages populated:", luggages);
    }
  }

  // Populate from dropdown and hidden input
  if (from) {
    // Update hidden input
    const fromInput = document.getElementById("from");
    if (fromInput) {
      fromInput.value = from;
    }

    // Update dropdown display
    setTimeout(() => {
      const fromDropdown = document.querySelector(
        '.filter--dropdown[data-filter="from"]',
      );
      if (fromDropdown) {
        const trigger = fromDropdown.querySelector(".filter--dropdown-trigger");
        const triggerText = trigger
          ? trigger.querySelector("div") || trigger
          : null;
        if (triggerText) {
          triggerText.textContent = from;
        }

        // Mark the option as selected
        const selectedItem = fromDropdown.querySelector(
          `[data-value="${from}"]`,
        );
        if (selectedItem) {
          fromDropdown
            .querySelectorAll(".filter--dropdown-list-item")
            .forEach((item) => {
              item.classList.remove("is--selected");
            });
          selectedItem.classList.add("is--selected");
        }

        console.log("From dropdown populated:", from);
      }
    }, 100); // Wait for dropdown to be initialized
  }

  // Populate to dropdown and hidden input
  if (to) {
    // Update hidden input
    const toInput = document.getElementById("to");
    if (toInput) {
      toInput.value = to;
    }

    // Update dropdown display
    setTimeout(() => {
      const toDropdown = document.querySelector(
        '.filter--dropdown[data-filter="to"]',
      );
      if (toDropdown) {
        const trigger = toDropdown.querySelector(".filter--dropdown-trigger");
        const triggerText = trigger
          ? trigger.querySelector("div") || trigger
          : null;
        if (triggerText) {
          triggerText.textContent = to;
        }

        // Mark the option as selected
        const selectedItem = toDropdown.querySelector(`[data-value="${to}"]`);
        if (selectedItem) {
          toDropdown
            .querySelectorAll(".filter--dropdown-list-item")
            .forEach((item) => {
              item.classList.remove("is--selected");
            });
          selectedItem.classList.add("is--selected");
        }

        console.log("To dropdown populated:", to);
      }
    }, 100); // Wait for dropdown to be initialized
  }

  // Populate dates (wait for flatpickr to be initialized)
  if (checkin || checkout) {
    // Save URL params to localStorage immediately
    if (checkin && checkout) {
      localStorage.setItem("savedCheckinDate", checkin);
      localStorage.setItem("savedCheckoutDate", checkout);
      console.log("Saved URL param dates to localStorage:", checkin, checkout);
    }

    // Wait a bit for flatpickr to initialize
    setTimeout(() => {
      const checkinField = document.getElementById("checkin");

      if (checkinField && checkinField._flatpickr) {
        console.log("Flatpickr found, setting dates...");

        if (checkin && checkout) {
          // Set date range
          checkinField._flatpickr.setDate([checkin, checkout], true);
          console.log("Date range set:", checkin, "to", checkout);
        } else if (checkin) {
          // Set only checkin
          checkinField._flatpickr.setDate(checkin, true);
          console.log("Check-in date set:", checkin);
        }
      } else {
        console.log(
          "Flatpickr not initialized yet, trying manual population...",
        );
        // Fallback: set input values directly
        if (checkin && checkinField) {
          checkinField.value = checkin;
        }
        const checkoutField = document.getElementById("checkout");
        if (checkout && checkoutField) {
          checkoutField.value = checkout;
        }
      }

      // Clear URL parameters after using them so localStorage takes over on refresh
      if (checkin || checkout) {
        const cleanUrl = window.location.pathname + window.location.hash;
        window.history.replaceState({}, document.title, cleanUrl);
        console.log(
          "Cleared URL parameters, localStorage will be used on next load",
        );
      }
    }, 500); // Wait 500ms for flatpickr initialization
  }

  // Populate departure date
  if (departure) {
    setTimeout(() => {
      const departureField = document.getElementById("departure");

      if (departureField && departureField._flatpickr) {
        departureField._flatpickr.setDate(departure, true);
        console.log("Departure date set:", departure);
      } else if (departureField) {
        departureField.value = departure;
        console.log("Departure date populated (fallback):", departure);
      }
    }, 500);
  }

  // Populate time
  if (time) {
    setTimeout(() => {
      const timeField = document.getElementById("time");

      if (timeField && timeField._flatpickr) {
        timeField._flatpickr.setDate(time, true);
        console.log("Time set:", time);
      } else if (timeField) {
        timeField.value = time;
        console.log("Time populated (fallback):", time);
      }
    }, 500);
  }
}

// Run URL parameter population when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", populateFromURLParams);
} else {
  populateFromURLParams();
}

// --------------------- Form Validation --------------------- //
// Function to populate price input with currently displayed price
function populatePriceInput() {
  console.log("========== POPULATING PRICE INPUT ==========");

  // Find the price input field
  const priceInput =
    document.getElementById("price") ||
    document.querySelector('input[name="price"]');

  if (!priceInput) {
    console.log("❌ Price input field not found");
    return;
  }

  console.log("✅ Price input field found:", priceInput);

  // Get the currently selected currency index from localStorage
  const savedCurrencyIndex = parseInt(
    localStorage.getItem("selectedCurrency") || "0",
  );

  console.log("Selected currency index:", savedCurrencyIndex);

  // Find which currency trigger is active (as a backup to localStorage)
  const currencyTriggers = document.querySelectorAll(".currency-trigger");
  let activeCurrencyIndex = savedCurrencyIndex;

  currencyTriggers.forEach((trigger, index) => {
    if (trigger.classList.contains("is--active")) {
      activeCurrencyIndex = index;
      console.log(`Active currency trigger found at index: ${index}`);
    }
  });

  console.log("Using currency index:", activeCurrencyIndex);

  // Map index to currency key
  const currencyKeys = ["gbp", "euro", "usd"]; // Order: £, €, $
  const currencyKey = currencyKeys[activeCurrencyIndex];

  // Use the stored ORIGINAL weekly prices (these never change)
  if (
    originalWeeklyPrices &&
    originalWeeklyPrices[currencyKey] &&
    originalWeeklyPrices[currencyKey].text
  ) {
    const priceText = originalWeeklyPrices[currencyKey].text;

    priceInput.value = priceText;
    console.log(
      `✅ Price input populated with ORIGINAL WEEKLY price: "${priceText}"`,
    );
    console.log("==========================================");
    return;
  }

  console.log("⚠️ Original weekly prices not stored, trying DOM fallback...");

  // Fallback: Get OLD price elements (strikethrough prices)
  const oldPriceElements = document.querySelectorAll(
    ".heading-style-10.is--price-old",
  );

  console.log(`Found ${oldPriceElements.length} OLD price elements`);

  if (oldPriceElements.length > activeCurrencyIndex) {
    const priceText = oldPriceElements[activeCurrencyIndex].textContent.trim();
    priceInput.value = priceText;
    console.log(
      `✅ Price input populated with OLD price from DOM: "${priceText}"`,
    );
    console.log("==========================================");
    return;
  }

  console.log("❌ Could not find OLD price element");
  console.log("==========================================");
}

// Custom validation for booking form
function initializeFormValidation() {
  console.log("Initializing form validation...");

  // Find the form (try multiple selectors)
  const form =
    document.querySelector('form[data-name="Yacht reservation"]') ||
    document.querySelector('form[data-name="Booking Form"]') ||
    document.querySelector("form.booking-form") ||
    document.querySelector("form");

  if (!form) {
    console.log("Form not found, skipping validation");
    return;
  }

  console.log("Form found:", form);

  // Intercept form submission
  form.addEventListener("submit", function (e) {
    console.log("Form submit triggered, validating...");

    // Clear any existing error messages
    clearErrorMessages();

    // Populate price input with current displayed price
    populatePriceInput();

    let hasErrors = false;

    // Validate date fields
    const checkinField =
      document.getElementById("checkin") ||
      document.querySelector('input[name="checkin"]');
    const checkoutField =
      document.getElementById("checkout") ||
      document.querySelector('input[name="checkout"]');

    // Get the visible flatpickr input (altInput)
    const visibleDateInput = document.querySelector(
      ".input--field.is--checkout",
    );

    if (checkinField) {
      const checkinValue = checkinField.value;
      const checkoutValue = checkoutField ? checkoutField.value : "";

      console.log("Checkin value:", checkinValue);
      console.log("Checkout value:", checkoutValue);

      // Check if dates are filled
      // In single field mode, checkinValue contains the range (e.g., "2025-12-18 | 2025-12-25")
      // In dual field mode, both checkinValue and checkoutValue must be filled
      const hasValidDates = checkoutField
        ? checkinValue && checkoutValue
        : checkinValue && checkinValue.includes("|");

      if (!hasValidDates) {
        e.preventDefault();
        e.stopPropagation();

        // Show error message below the visible input
        if (visibleDateInput) {
          showErrorMessage(
            visibleDateInput,
            "Please select check-in and check-out dates",
          );
        }

        hasErrors = true;
        console.log("Validation failed: Missing dates");
      }
    }

    // Validate guests
    const guestsInput =
      document.getElementById("guests") ||
      document.querySelector('input[name="guests"]');

    if (
      guestsInput &&
      (!guestsInput.value || parseInt(guestsInput.value) < 1)
    ) {
      e.preventDefault();
      e.stopPropagation();

      showErrorMessage(guestsInput, "Please enter number of guests");

      hasErrors = true;
      console.log("Validation failed: Invalid guests");
    }

    if (hasErrors) {
      console.log("Form submission prevented due to validation errors");
    } else {
      console.log("Form validation passed");
    }
  });

  console.log("Form validation initialized!");
}

// Show error message below a field
function showErrorMessage(field, message) {
  // Check if error message already exists
  let errorDiv = field.parentElement.querySelector(".form-error-message");

  if (!errorDiv) {
    // Create error message div
    errorDiv = document.createElement("div");
    errorDiv.className = "form-error-message";
    errorDiv.style.color = "#ff0000";
    errorDiv.style.fontSize = "14px";
    errorDiv.style.marginTop = "8px";
    errorDiv.style.fontWeight = "500";

    // Insert after the field
    field.parentElement.appendChild(errorDiv);
  }

  errorDiv.textContent = message;

  // Add red border to the field
  field.style.borderColor = "#ff0000";

  // Remove error on input
  const removeError = () => {
    if (errorDiv && errorDiv.parentElement) {
      errorDiv.remove();
    }
    field.style.borderColor = "";
    field.removeEventListener("input", removeError);
    field.removeEventListener("change", removeError);
  };

  field.addEventListener("input", removeError);
  field.addEventListener("change", removeError);
}

// Clear all error messages
function clearErrorMessages() {
  const errorMessages = document.querySelectorAll(".form-error-message");
  errorMessages.forEach((msg) => msg.remove());

  // Reset border colors
  const inputs = document.querySelectorAll('input[style*="border-color"]');
  inputs.forEach((input) => {
    input.style.borderColor = "";
  });
}

// Run form validation initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFormValidation);
} else {
  initializeFormValidation();
}

// --------------------- Guest Counter --------------------- //
/** Max guests from the item's [data="guests"] element (e.g. <div data="guests" class="gold--font">4</div>). Returns null if not set. */
function getMaxGuestsFromItem() {
  const el = document.querySelector('[data="guests"]');
  if (!el) return null;
  const n = parseInt(el.textContent?.trim(), 10);
  return isNaN(n) || n < 1 ? null : n;
}

// Initialize guest increment/decrement functionality
function initializeGuestCounter() {
  console.log("Initializing guest counter...");

  const guestsInput = document.getElementById("guests");
  const plusButton = document.querySelector(".guest_plus");
  const minusButton = document.querySelector(".guest_moins");

  if (!guestsInput || !plusButton || !minusButton) {
    console.log("Guest counter elements not found on this page.");
    return;
  }

  const maxGuests = getMaxGuestsFromItem();
  if (maxGuests) {
    console.log('Guest counter max from [data="guests"]:', maxGuests);
  }

  // Clamp current value to [1, maxGuests]
  function clampGuests(value) {
    let n = parseInt(value, 10);
    if (isNaN(n) || n < 1) n = 1;
    if (maxGuests != null && n > maxGuests) n = maxGuests;
    return n;
  }

  // Set initial value to 1 if empty or 0; respect max
  let initial = parseInt(guestsInput.value, 10);
  if (isNaN(initial) || initial < 1) {
    guestsInput.value = "1";
  } else if (maxGuests != null && initial > maxGuests) {
    guestsInput.value = String(maxGuests);
  }

  // Plus button - increment guests, cap at max
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(guestsInput.value, 10) || 1;
    currentValue++;
    if (maxGuests != null && currentValue > maxGuests) {
      currentValue = maxGuests;
    }
    guestsInput.value = currentValue;
    console.log("Guests incremented to:", currentValue);
  });

  // Minus button - decrement guests (minimum 1)
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(guestsInput.value, 10) || 1;
    if (currentValue > 1) {
      currentValue--;
      guestsInput.value = currentValue;
      console.log("Guests decremented to:", currentValue);
    } else {
      console.log("Cannot go below 1 guest");
    }
  });

  // Prevent manual input: clamp to 1..max
  guestsInput.addEventListener("input", function () {
    const n = clampGuests(guestsInput.value);
    if (String(guestsInput.value) !== String(n)) {
      guestsInput.value = n;
    }
  });

  guestsInput.addEventListener("blur", function () {
    const n = clampGuests(guestsInput.value);
    guestsInput.value = n;
  });

  console.log("Guest counter initialized successfully!");
}

// Run guest counter initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeGuestCounter);
} else {
  initializeGuestCounter();
}

// --------------------- Children Counter --------------------- //
// Initialize children increment/decrement functionality
function initializeChildrenCounter() {
  console.log("Initializing children counter...");

  const childrenInput = document.getElementById("children");

  if (!childrenInput) {
    console.log("Children input not found on this page.");
    return;
  }

  // Find the parent container and get the + and - buttons within it
  const container =
    childrenInput.closest(".relative.is--guests") ||
    childrenInput.closest(".relative");
  if (!container) {
    console.log("Children counter container not found");
    return;
  }

  const plusButton = container.querySelector(".guest_plus");
  const minusButton = container.querySelector(".guest_moins");

  if (!plusButton || !minusButton) {
    console.log("Children counter buttons not found");
    return;
  }

  console.log("Children counter elements found, initializing...");

  // Set initial value to 0 if empty or negative
  if (!childrenInput.value || parseInt(childrenInput.value) < 0) {
    childrenInput.value = "0";
  }

  // Plus button - increment children
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(childrenInput.value) || 0;
    currentValue++;
    childrenInput.value = currentValue;
    console.log("Children incremented to:", currentValue);
  });

  // Minus button - decrement children (minimum 0)
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(childrenInput.value) || 0;
    if (currentValue > 0) {
      currentValue--;
      childrenInput.value = currentValue;
      console.log("Children decremented to:", currentValue);
    } else {
      console.log("Cannot go below 0 children");
    }
  });

  // Prevent manual input of negative numbers
  childrenInput.addEventListener("input", function () {
    let value = parseInt(childrenInput.value);
    if (isNaN(value) || value < 0) {
      childrenInput.value = "0";
    }
  });

  childrenInput.addEventListener("blur", function () {
    let value = parseInt(childrenInput.value);
    if (isNaN(value) || value < 0) {
      childrenInput.value = "0";
    }
  });

  console.log("Children counter initialized successfully!");
}

// Run children counter initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeChildrenCounter);
} else {
  initializeChildrenCounter();
}

// --------------------- Luggages Counter --------------------- //
// Initialize luggages increment/decrement functionality
function initializeLuggagesCounter() {
  console.log("Initializing luggages counter...");

  const luggagesInput = document.getElementById("luggages");

  if (!luggagesInput) {
    console.log("Luggages input not found on this page.");
    return;
  }

  // Find the parent container and get the + and - buttons within it
  const container =
    luggagesInput.closest(".relative.is--guests") ||
    luggagesInput.closest(".relative");
  if (!container) {
    console.log("Luggages counter container not found");
    return;
  }

  const plusButton = container.querySelector(".guest_plus");
  const minusButton = container.querySelector(".guest_moins");

  if (!plusButton || !minusButton) {
    console.log("Luggages counter buttons not found");
    return;
  }

  console.log("Luggages counter elements found, initializing...");

  // Set initial value to 0 if empty or negative
  if (!luggagesInput.value || parseInt(luggagesInput.value) < 0) {
    luggagesInput.value = "0";
  }

  // Plus button - increment luggages
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(luggagesInput.value) || 0;
    currentValue++;
    luggagesInput.value = currentValue;
    console.log("Luggages incremented to:", currentValue);
  });

  // Minus button - decrement luggages (minimum 0)
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(luggagesInput.value) || 0;
    if (currentValue > 0) {
      currentValue--;
      luggagesInput.value = currentValue;
      console.log("Luggages decremented to:", currentValue);
    } else {
      console.log("Cannot go below 0 luggages");
    }
  });

  // Prevent manual input of negative numbers
  luggagesInput.addEventListener("input", function () {
    let value = parseInt(luggagesInput.value);
    if (isNaN(value) || value < 0) {
      luggagesInput.value = "0";
    }
  });

  luggagesInput.addEventListener("blur", function () {
    let value = parseInt(luggagesInput.value);
    if (isNaN(value) || value < 0) {
      luggagesInput.value = "0";
    }
  });

  console.log("Luggages counter initialized successfully!");
}

// Run luggages counter initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeLuggagesCounter);
} else {
  initializeLuggagesCounter();
}

// --------------------- FAQ Accordion --------------------- //
// Initialize FAQ accordion functionality
function initializeFAQAccordion() {
  console.log("Initializing FAQ accordion...");

  const faqQuestions = document.querySelectorAll(".faq--question");

  if (!faqQuestions.length) {
    console.log("No FAQ questions found on this page.");
    return;
  }

  console.log(`Found ${faqQuestions.length} FAQ items, initializing...`);

  // Helper function to animate height
  function animateHeight(element, targetHeight, duration, callback) {
    const startHeight = element.offsetHeight;
    const heightDiff = targetHeight - startHeight;
    const startTime = performance.now();

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      element.style.height = startHeight + heightDiff * progress + "px";

      if (progress < 1) {
        requestAnimationFrame(step);
      } else if (callback) {
        callback();
      }
    }

    requestAnimationFrame(step);
  }

  faqQuestions.forEach((question) => {
    const response = question.querySelector(".faq--response");

    if (!response) {
      console.log("FAQ question missing response, skipping.");
      return;
    }

    // Set initial state
    response.style.height = "0px";
    response.style.overflow = "hidden";

    question.addEventListener("click", function () {
      const animationDuration = 300;

      // Close other accordions when opening new one
      if (!this.classList.contains("open")) {
        const openQuestions = document.querySelectorAll(".faq--question.open");
        openQuestions.forEach((openQuestion) => {
          if (openQuestion !== this) {
            openQuestion.click();
          }
        });
      }

      // Toggle current accordion
      if (this.classList.contains("open")) {
        // Close the content div if already open
        animateHeight(response, 0, animationDuration);
      } else {
        // Open the content div if already closed
        // Get auto height
        response.style.height = "auto";
        const autoHeight = response.offsetHeight;
        response.style.height = "0px";

        // Animate to auto height
        animateHeight(response, autoHeight, animationDuration, () => {
          response.style.height = "auto";
        });
      }

      // Toggle open class
      this.classList.toggle("open");
    });
  });

  console.log("FAQ accordion initialized successfully!");
}

// Run FAQ accordion initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFAQAccordion);
} else {
  initializeFAQAccordion();
}

// --------------------- Radio Button Active State (.is--active on .radio--btn) --------------------- //
function initializeRadioButtonActiveState() {
  var containers = new Set();
  document.querySelectorAll("label.radio--btn").forEach(function (label) {
    var parent = label.parentElement;
    if (parent) containers.add(parent);
  });
  containers.forEach(function (container) {
    var labels = container.querySelectorAll("label.radio--btn");
    labels.forEach(function (label) {
      var input = label.querySelector('input[type="radio"]');
      if (!input) return;
      input.addEventListener("change", function () {
        labels.forEach(function (l) {
          l.classList.remove("is--active");
        });
        if (input.checked) label.classList.add("is--active");
      });
    });
    // On load: set first radio as active (and checked so form state matches)
    var firstLabel = labels[0];
    if (firstLabel) {
      var firstInput = firstLabel.querySelector('input[type="radio"]');
      if (firstInput) {
        firstInput.checked = true;
        firstLabel.classList.add("is--active");
      }
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeRadioButtonActiveState,
  );
} else {
  initializeRadioButtonActiveState();
}

// --------------------- Populate Property from Title --------------------- //
// Function to copy title content to property input when page loads
function populatePropertyFromTitle() {
  console.log("Checking for #title element...");

  const titleElement = document.getElementById("title");

  if (titleElement) {
    console.log("Title element found:", titleElement);

    // Try to find property input by id or name
    const propertyInput =
      document.getElementById("property") ||
      document.querySelector('input[name="property"]');

    if (propertyInput) {
      // Copy the text content from title to property input
      propertyInput.value = titleElement.textContent.trim();
      console.log(
        "Property field populated with:",
        titleElement.textContent.trim(),
      );
    } else {
      console.log("Property input field not found");
    }
  } else {
    console.log("Title element not found on this page");
  }
}

// Run property population when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", populatePropertyFromTitle);
} else {
  populatePropertyFromTitle();
}

// --------------------- Disable Google Maps Clickthrough --------------------- //
function disableGoogleMapsEmbeds() {
  const mapIframes = document.querySelectorAll(
    'iframe[src*="google.com/maps"], iframe[src*="maps.google.com"], iframe[src*="google.com/maps/embed"]',
  );

  if (!mapIframes.length) {
    console.log("No Google Maps embeds found on this page");
    return;
  }

  mapIframes.forEach((iframe) => {
    iframe.style.pointerEvents = "none";
    iframe.setAttribute("tabindex", "-1");
    iframe.setAttribute("aria-hidden", "true");
  });

  console.log(`Disabled clickthrough on ${mapIframes.length} Google Maps embed(s)`);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", disableGoogleMapsEmbeds);
} else {
  disableGoogleMapsEmbeds();
}

// --------------------- From/To Dropdowns --------------------- //
// Store original options for restoration
const originalFromToOptions = {
  from: [],
  to: [],
};

// Function to initialize and populate from/to dropdowns
function initializeFromToDropdowns() {
  console.log("Initializing from/to dropdowns...");

  // Collect all from locations from data attributes
  const fromElements = document.querySelectorAll('[data="from"]');
  const fromLocations = Array.from(fromElements)
    .map((el) => el.textContent?.trim())
    .filter(Boolean);

  // Collect all to locations from data attributes
  const toElements = document.querySelectorAll('[data="to"]');
  const toLocations = Array.from(toElements)
    .map((el) => el.textContent?.trim())
    .filter(Boolean);

  console.log("From locations found:", fromLocations);
  console.log("To locations found:", toLocations);

  // Get unique values and store them
  originalFromToOptions.from = [...new Set(fromLocations)];
  originalFromToOptions.to = [...new Set(toLocations)];

  // Populate from dropdown if it exists
  const fromDropdown = document.querySelector(
    '.filter--dropdown[data-filter="from"]',
  );
  if (fromDropdown && originalFromToOptions.from.length > 0) {
    populateDropdown(fromDropdown, originalFromToOptions.from, "from");
    initializeDropdownBehavior(fromDropdown);
  }

  // Populate to dropdown if it exists
  const toDropdown = document.querySelector(
    '.filter--dropdown[data-filter="to"]',
  );
  if (toDropdown && originalFromToOptions.to.length > 0) {
    populateDropdown(toDropdown, originalFromToOptions.to, "to");
    initializeDropdownBehavior(toDropdown);
  }

  console.log("From/To dropdowns initialized!");
}

// Populate a dropdown with options
function populateDropdown(dropdown, options, filterType) {
  const listInner = dropdown.querySelector(".filter--dropdown-list-inner");

  if (!listInner) {
    console.log(`List inner not found for: ${filterType}`);
    return;
  }

  // Clear existing content
  listInner.innerHTML = "";

  // Sort options alphabetically
  const sortedOptions = options.sort((a, b) => a.localeCompare(b));

  // Create option elements
  sortedOptions.forEach((option) => {
    const optionDiv = document.createElement("div");
    optionDiv.className = "filter--dropdown-list-item";
    optionDiv.dataset.value = option;
    optionDiv.textContent = option;

    // Add click handler
    optionDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      selectDropdownOption(dropdown, option, filterType);
    });

    listInner.appendChild(optionDiv);
  });

  console.log(`Populated ${sortedOptions.length} options for ${filterType}`);
}

// Handle dropdown option selection
function selectDropdownOption(dropdown, value, filterType) {
  console.log(`Selected ${filterType}: ${value}`);

  // Update trigger text
  const trigger = dropdown.querySelector(".filter--dropdown-trigger");
  const triggerText = trigger.querySelector("div") || trigger;
  triggerText.textContent = value;

  // Remove selected class from all items
  dropdown.querySelectorAll(".filter--dropdown-list-item").forEach((item) => {
    item.classList.remove("is--selected");
  });

  // Add selected class to clicked item
  const selectedItem = dropdown.querySelector(`[data-value="${value}"]`);
  if (selectedItem) {
    selectedItem.classList.add("is--selected");
  }

  // Close dropdown
  closeDropdown(dropdown);

  // Update hidden input if exists
  const hiddenInput = document.getElementById(filterType);
  if (hiddenInput) {
    hiddenInput.value = value;
  }

  // Update the opposite dropdown to exclude the selected value
  if (filterType === "from") {
    updateToDropdownOptions(value);
  } else if (filterType === "to") {
    updateFromDropdownOptions(value);
  }
}

// Update "to" dropdown when "from" is selected
function updateToDropdownOptions(selectedFrom) {
  console.log(`Updating "to" options, excluding: ${selectedFrom}`);

  const toDropdown = document.querySelector(
    '.filter--dropdown[data-filter="to"]',
  );
  if (!toDropdown) return;

  const listInner = toDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) return;

  // Use original options and filter out the selected "from" value
  const filteredOptions = originalFromToOptions.to.filter(
    (opt) => opt !== selectedFrom,
  );

  // Re-populate the dropdown
  listInner.innerHTML = "";
  filteredOptions.forEach((option) => {
    const optionDiv = document.createElement("div");
    optionDiv.className = "filter--dropdown-list-item";
    optionDiv.dataset.value = option;
    optionDiv.textContent = option;

    optionDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      selectDropdownOption(toDropdown, option, "to");
    });

    listInner.appendChild(optionDiv);
  });

  console.log(`"To" dropdown updated with ${filteredOptions.length} options`);
}

// Update "from" dropdown when "to" is selected
function updateFromDropdownOptions(selectedTo) {
  console.log(`Updating "from" options, excluding: ${selectedTo}`);

  const fromDropdown = document.querySelector(
    '.filter--dropdown[data-filter="from"]',
  );
  if (!fromDropdown) return;

  const listInner = fromDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) return;

  // Use original options and filter out the selected "to" value
  const filteredOptions = originalFromToOptions.from.filter(
    (opt) => opt !== selectedTo,
  );

  // Re-populate the dropdown
  listInner.innerHTML = "";
  filteredOptions.forEach((option) => {
    const optionDiv = document.createElement("div");
    optionDiv.className = "filter--dropdown-list-item";
    optionDiv.dataset.value = option;
    optionDiv.textContent = option;

    optionDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      selectDropdownOption(fromDropdown, option, "from");
    });

    listInner.appendChild(optionDiv);
  });

  console.log(`"From" dropdown updated with ${filteredOptions.length} options`);
}

// Initialize dropdown toggle behavior
function initializeDropdownBehavior(dropdown) {
  const trigger = dropdown.querySelector(".filter--dropdown-trigger");
  const list = dropdown.querySelector(".filter--dropdown-list");

  if (!trigger || !list) {
    return;
  }

  // Set initial state
  list.style.display = "none";
  list.style.height = "0";
  list.style.overflow = "hidden";

  // Click on trigger toggles dropdown
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleDropdown(dropdown);
  });
}

// Toggle dropdown open/close
function toggleDropdown(dropdown) {
  const isOpen = dropdown.classList.contains("is--open");

  // Close all other dropdowns first
  document.querySelectorAll(".filter--dropdown.is--open").forEach((d) => {
    if (d !== dropdown) closeDropdown(d);
  });

  if (isOpen) {
    closeDropdown(dropdown);
  } else {
    openDropdown(dropdown);
  }
}

// Open dropdown with animation
function openDropdown(dropdown) {
  const list = dropdown.querySelector(".filter--dropdown-list");
  const icon = dropdown.querySelector(".filter--dropdown-trigger-icon");

  dropdown.classList.add("is--open");

  if (icon) {
    icon.style.transition = "transform 0.2s ease-in-out";
    icon.style.transform = "rotate(180deg)";
  }

  list.style.display = "flex";
  list.style.overflow = "visible";

  list.style.height = "auto";
  const autoHeight = list.scrollHeight;
  list.style.height = "0";

  list.offsetHeight; // Force reflow

  setTimeout(() => {
    list.style.transition = "height 0.2s ease-in-out";
    list.style.height = autoHeight + "px";
  }, 10);

  setTimeout(() => {
    list.style.height = "auto";
  }, 210);
}

// Close dropdown with animation
function closeDropdown(dropdown) {
  const list = dropdown.querySelector(".filter--dropdown-list");
  const icon = dropdown.querySelector(".filter--dropdown-trigger-icon");

  if (icon) {
    icon.style.transition = "transform 0.2s ease-in-out";
    icon.style.transform = "rotate(0deg)";
  }

  const currentHeight = list.scrollHeight;
  list.style.height = currentHeight + "px";

  list.offsetHeight; // Force reflow

  setTimeout(() => {
    list.style.transition = "height 0.2s ease-in-out";
    list.style.height = "0";
  }, 10);

  setTimeout(() => {
    list.style.display = "none";
    dropdown.classList.remove("is--open");
  }, 210);
}

// Close dropdowns when clicking outside
document.addEventListener("click", (e) => {
  if (!e.target.closest(".filter--dropdown")) {
    document
      .querySelectorAll(".filter--dropdown.is--open")
      .forEach((dropdown) => {
        closeDropdown(dropdown);
      });
  }
});

// Run from/to dropdown initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFromToDropdowns);
} else {
  initializeFromToDropdowns();
}

// --------------------- Hero Swiper --------------------- //

// Hero Swiper Configuration
const heroSwiper = new Swiper(".is--heroswiper", {
  // Show one slide at a time
  slidesPerView: 1,

  // 2px gap between slides
  spaceBetween: 2,

  // No loop
  loop: true,
  loopedSlides: 3, // Set this to the total number of slides you have
  loopAdditionalSlides: 1,
  // Transition speed (600ms = 0.6s to match CSS)
  speed: 600,

  // Easing to match CSS transition

  effect: "slide",

  // Navigation buttons
  navigation: {
    nextEl: ".btn--swiper.is--next",
    prevEl: ".btn--swiper.is--prev",
  },

  // Events
  on: {
    init: function () {
      // Set transition easing to match CSS
      const wrapper = this.wrapperEl;
      wrapper.style.transitionTimingFunction = "ease-in-out";
    },
  },
});

// --------------------- Currency Switcher --------------------- //
// Function to initialize currency switcher
function initializeCurrencySwitcher() {
  console.log("Initializing currency switcher...");

  const currencyTriggers = document.querySelectorAll(".currency-trigger");

  if (!currencyTriggers.length) {
    console.log("No currency triggers found on this page");
    return;
  }

  console.log(`Found ${currencyTriggers.length} currency triggers`);

  // Get saved currency preference from localStorage (default to 0 for £)
  const savedCurrencyIndex = parseInt(
    localStorage.getItem("selectedCurrency") || "0",
  );

  console.log("Saved currency index:", savedCurrencyIndex);

  // Function to switch currency
  function switchCurrency(index, animate = true) {
    console.log(`Switching to currency index: ${index}`);

    // Remove is--active from all triggers
    currencyTriggers.forEach((trigger) => {
      trigger.classList.remove("is--active");
    });

    // Add is--active to selected trigger
    if (currencyTriggers[index]) {
      currencyTriggers[index].classList.add("is--active");
    }

    // Calculate Y offset: 0, -1.6em, -3.2em
    const yOffset = index === 0 ? 0 : -1.6 * index;
    const yValue = yOffset === 0 ? "0" : `${yOffset}em`;

    console.log(`Animating Y transform to: ${yValue}`);

    // Update all price wrappers on the page
    const oldPriceWrappers = document.querySelectorAll(
      ".heading-style-10.is--price-old",
    );
    const newPriceWrappers = document.querySelectorAll(
      ".heading-style-12.is--price",
    );

    if (animate) {
      // Animate with GSAP
      gsap.to(oldPriceWrappers, {
        y: yValue,
        duration: 0.4,
        ease: "power2.out",
      });

      gsap.to(newPriceWrappers, {
        y: yValue,
        duration: 0.4,
        ease: "power2.out",
      });
    } else {
      // Set instantly without animation (for initial page load)
      gsap.set(oldPriceWrappers, { y: yValue });
      gsap.set(newPriceWrappers, { y: yValue });
    }

    // Update currency and budget input fields
    updateCurrencyAndBudgetInputs(index);

    // Also update price input field
    updatePriceInput(index);

    // Save preference to localStorage
    localStorage.setItem("selectedCurrency", index.toString());
    console.log("Currency preference saved:", index);
  }

  // Set initial currency on page load (without animation)
  switchCurrency(savedCurrencyIndex, false);

  // Also update price input on page load
  setTimeout(() => {
    updatePriceInput(savedCurrencyIndex);
  }, 500);

  // Add click handlers to currency triggers (with animation)
  currencyTriggers.forEach((trigger, index) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      switchCurrency(index, true);
    });
  });

  console.log("Currency switcher initialized successfully!");
}

// Run currency switcher initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeCurrencySwitcher);
} else {
  initializeCurrencySwitcher();
}

// --------------------- Membership-Based Pricing --------------------- //
// Shared map for plan ID -> display class (used for advantages and pricing)
const MEMBERSHIP_MAP = {
  gold: { name: "Gold Membership", class: "gold" },
  Gold: { name: "Gold Membership", class: "gold" },
  platinum: { name: "Platinium Membership", class: "platinium" },
  Platinum: { name: "Platinium Membership", class: "platinium" },
  platinium: { name: "Platinium Membership", class: "platinium" },
  Platinium: { name: "Platinium Membership", class: "platinium" },
  titanium: { name: "Titanium Membership", class: "titanium" },
  Titanium: { name: "Titanium Membership", class: "titanium" },
  odyssey: { name: "Odyssey Membership", class: "odyssey" },
  Odyssey: { name: "Odyssey Membership", class: "odyssey" },
  waitlist: { name: "Waitlist", class: "waitlist" },
  Waitlist: { name: "Waitlist", class: "waitlist" },
};

// Get current membership and return { name, class } for advantages display (used even when pricing fails)
async function getMembershipInfoForAdvantages() {
  let membership = localStorage.getItem("userMembership");
  if (!membership) {
    try {
      await window.$memberstackReady;
      const memberData = await window.$memberstackDom.getCurrentMember();
      const member = memberData?.data;
      if (member?.planConnections?.length > 0) {
        const activePlan = member.planConnections.find(
          (p) => p.active === true,
        );
        if (activePlan?.planId) {
          membership = activePlan.planId;
          localStorage.setItem("userMembership", membership);
        }
      }
    } catch (e) {
      console.log("Could not fetch membership for advantages:", e);
    }
  }
  if (!membership) return null;
  for (const [key, value] of Object.entries(MEMBERSHIP_MAP)) {
    if (membership.toLowerCase().includes(key.toLowerCase())) {
      return value;
    }
  }
  return null;
}

// Function to apply membership pricing
async function applyMembershipPricing() {
  console.log("\n========== APPLYING MEMBERSHIP PRICING ==========");

  // CRITICAL: Store base prices FIRST before applying any discounts
  // Wait for DOM to be fully ready
  await new Promise((resolve) => setTimeout(resolve, 200));

  console.log("Step 1: Storing base prices before discount...");
  storeBasePrices();

  // Check if base prices were stored successfully
  if (basePrices.usd.low === 0 || basePrices.usd.high === 0) {
    console.log("⚠️ Base prices not loaded, retrying in 500ms...");
    await new Promise((resolve) => setTimeout(resolve, 500));
    storeBasePrices();
  }

  if (basePrices.usd.low === 0 || basePrices.usd.high === 0) {
    console.log("❌ Failed to load base prices, aborting membership pricing");
    // Still show only the current plan's advantages (don't leave all tiers visible)
    const earlyMembershipInfo = await getMembershipInfoForAdvantages();
    if (earlyMembershipInfo) {
      showMembershipAdvantages(earlyMembershipInfo.class);
    }
    return;
  }

  console.log("Step 2: Getting membership information...");

  // Get membership from localStorage (set by script.js)
  let membership = localStorage.getItem("userMembership");

  // If not in localStorage yet, try to get it from Memberstack
  if (!membership) {
    try {
      await window.$memberstackReady;
      const memberData = await window.$memberstackDom.getCurrentMember();
      const member = memberData.data;

      if (
        member &&
        member.planConnections &&
        member.planConnections.length > 0
      ) {
        const activePlan = member.planConnections.find(
          (plan) => plan.active === true,
        );
        if (activePlan && activePlan.planId) {
          membership = activePlan.planId;
          localStorage.setItem("userMembership", membership);
        }
      }
    } catch (error) {
      console.log("Could not fetch membership:", error);
    }
  }

  console.log("Current membership:", membership);

  if (!membership) {
    console.log("No membership found, showing base pricing without discount");
    return;
  }

  console.log("Step 3: Applying membership discount...");

  // Find matching membership (case-insensitive)
  let membershipInfo = null;
  for (const [key, value] of Object.entries(MEMBERSHIP_MAP)) {
    if (membership.toLowerCase().includes(key.toLowerCase())) {
      membershipInfo = value;
      break;
    }
  }

  if (!membershipInfo) {
    console.log("Membership not recognized:", membership);
    return;
  }

  console.log("Membership info:", membershipInfo);

  // Update membership label
  const membershipLabel = document.querySelector(".label.is--membership");
  if (membershipLabel) {
    membershipLabel.textContent = membershipInfo.name;
    console.log("Membership label updated:", membershipInfo.name);
  }

  // Find all price range sections on the page
  const priceRangeSections = document.querySelectorAll(
    ".relative.is--price-range",
  );

  priceRangeSections.forEach((section) => {
    console.log("Processing price range section:", section);

    // Get the percentage discount for this membership
    let percentageElement = section.querySelector(
      `.percentage.is--${membershipInfo.class}`,
    );

    // Try alternate selector without 'is--' prefix
    if (!percentageElement) {
      console.log(
        `Trying alternate selector: .percentage.${membershipInfo.class}`,
      );
      percentageElement = section.querySelector(
        `.percentage.${membershipInfo.class}`,
      );
    }

    // Try finding by index (Gold=0, Platinum=1, Titanium=2)
    if (!percentageElement) {
      console.log("Trying to find percentage by index...");
      const allPercentages = section.querySelectorAll(".percentage");
      console.log(`Found ${allPercentages.length} percentage elements`);

      const membershipIndex = {
        gold: 0,
        platinium: 1,
        titanium: 2,
        odyssey: 3,
      };

      const index = membershipIndex[membershipInfo.class];
      if (index !== undefined && allPercentages[index]) {
        percentageElement = allPercentages[index];
        console.log(`Found percentage at index ${index}`);
      }
    }

    if (!percentageElement) {
      console.log(
        `❌ No percentage element found for: .percentage.is--${membershipInfo.class}`,
      );
      console.log(
        "Available percentage elements:",
        section.querySelectorAll(".percentage"),
      );
      return;
    }

    const percentageText = percentageElement.textContent.trim();
    console.log(`Percentage text found: "${percentageText}"`);

    // Try to extract just the number (handle "20%", "20", etc.)
    const percentageMatch = percentageText.match(/(\d+)/);
    const discountPercent = percentageMatch
      ? parseFloat(percentageMatch[1])
      : parseFloat(percentageText);

    if (isNaN(discountPercent)) {
      console.log("❌ Could not parse discount percentage:", percentageText);
      return;
    }

    console.log(`✅ Applying ${discountPercent}% discount`);

    // Process each currency (GBP, Euro, USD)
    const currencies = [
      { class: "is--gbp", index: 0 }, // Index 0: £ Pound
      { class: "is--euro", index: 1 }, // Index 1: € Euro
      { class: "is--usd", index: 2 }, // Index 2: $ Dollar
    ];

    currencies.forEach((currency) => {
      console.log(
        `\n=== Processing ${currency.class} (index ${currency.index}) ===`,
      );

      // Try multiple methods to find the old price element
      let oldPriceElement = section.querySelector(
        `.heading-style-10.is--price-old.${currency.class}`,
      );

      // Method 2: Try without 'is--' prefix
      if (!oldPriceElement) {
        const className = currency.class.replace("is--", "");
        oldPriceElement = section.querySelector(
          `.heading-style-10.is--price-old.${className}`,
        );
        console.log(
          `Tried alternate selector: .heading-style-10.is--price-old.${className}`,
        );
      }

      // Method 3: Get by index from all old price elements in section
      if (!oldPriceElement) {
        const allOldPrices = section.querySelectorAll(
          ".heading-style-10.is--price-old",
        );
        console.log(
          `Found ${allOldPrices.length} old price elements, getting index ${currency.index}`,
        );
        oldPriceElement = allOldPrices[currency.index];
      }

      // Method 4: Get by index globally
      if (!oldPriceElement) {
        const globalOldPrices = document.querySelectorAll(
          ".heading-style-10.is--price-old",
        );
        console.log(
          `Found ${globalOldPrices.length} global old price elements`,
        );
        oldPriceElement = globalOldPrices[currency.index];
      }

      if (!oldPriceElement) {
        console.log(`❌ Old price element not found for: ${currency.class}`);
        return;
      }

      const oldPriceText = oldPriceElement.textContent.trim();
      console.log(`Old price text: "${oldPriceText}"`);

      // Try to match price RANGE first (e.g., "$23,000 — $40,000")
      let priceRangeMatch = oldPriceText.match(
        /[\$€£]?([\d,]+)\s*[—\-]\s*[\$€£]?([\d,]+)/,
      );

      let lowPrice, highPrice;

      if (priceRangeMatch) {
        // Price range found
        lowPrice = parseFloat(priceRangeMatch[1].replace(/,/g, ""));
        highPrice = parseFloat(priceRangeMatch[2].replace(/,/g, ""));
        console.log(`Parsed RANGE: $${lowPrice} - $${highPrice}`);
      } else {
        // Try to match SINGLE price (e.g., "$23,000")
        const singlePriceMatch = oldPriceText.match(/[\$€£]?([\d,]+)/);

        if (singlePriceMatch) {
          const price = parseFloat(singlePriceMatch[1].replace(/,/g, ""));
          lowPrice = price;
          highPrice = price;
          console.log(`Parsed SINGLE price: $${price}`);
        } else {
          console.log("❌ Could not parse price:", oldPriceText);
          return;
        }
      }

      // Validate prices
      if (
        isNaN(lowPrice) ||
        isNaN(highPrice) ||
        lowPrice <= 0 ||
        highPrice < lowPrice
      ) {
        console.log(`❌ Invalid prices: ${lowPrice} - ${highPrice}`);
        return;
      }

      // Calculate discounted prices
      const discountMultiplier = 1 - discountPercent / 100;
      const newLowPrice = Math.round(lowPrice * discountMultiplier);
      const newHighPrice = Math.round(highPrice * discountMultiplier);

      console.log(
        `Discounted prices (${discountPercent}% off): $${newLowPrice} - $${newHighPrice}`,
      );

      // Format with commas
      const formattedLowPrice = newLowPrice.toLocaleString();
      const formattedHighPrice = newHighPrice.toLocaleString();

      // Get currency symbol from original text
      const currencySymbol = oldPriceText.match(/^[\$€£]/)?.[0] || "$";

      // Create the new price text
      // If low and high are the same, show single price, otherwise show range
      let newPriceText;
      if (newLowPrice === newHighPrice) {
        newPriceText = `${currencySymbol}${formattedLowPrice}`;
        console.log(`New SINGLE price: "${newPriceText}"`);
      } else {
        newPriceText = `${currencySymbol}${formattedLowPrice} — ${currencySymbol}${formattedHighPrice}`;
        console.log(`New RANGE price: "${newPriceText}"`);
      }

      // Update the corresponding .heading-style-12.is--price element
      let newPriceElement = null;

      // Try with currency class first
      newPriceElement = section.querySelector(
        `.heading-style-12.is--price.${currency.class}`,
      );

      // Try by index in section
      if (!newPriceElement) {
        const newPriceElements = section.querySelectorAll(
          ".heading-style-12.is--price",
        );
        console.log(
          `Found ${newPriceElements.length} new price elements in section`,
        );
        newPriceElement = newPriceElements[currency.index];
      }

      // Try by index globally
      if (!newPriceElement) {
        const globalNewPrices = document.querySelectorAll(
          ".heading-style-12.is--price",
        );
        console.log(
          `Found ${globalNewPrices.length} new price elements globally`,
        );
        newPriceElement = globalNewPrices[currency.index];
      }

      if (newPriceElement) {
        const oldText = newPriceElement.textContent;
        newPriceElement.textContent = newPriceText;
        console.log(
          `✅ Updated NEW price from "${oldText}" to "${newPriceText}"`,
        );

        // Update base prices with the discounted values
        const currencyKeys = ["gbp", "euro", "usd"]; // Order: £, €, $
        const currencyKey = currencyKeys[currency.index];
        if (currencyKey) {
          basePrices[currencyKey].low = newLowPrice;
          basePrices[currencyKey].high = newHighPrice;
          console.log(
            `✅ Updated base ${currencyKey} prices:`,
            newLowPrice,
            "-",
            newHighPrice,
          );
        }
      } else {
        console.log(
          `❌ Could not find NEW price element for ${currency.class}`,
        );
      }
    });
  });

  console.log("\n========== MEMBERSHIP PRICING COMPLETE ==========");
  console.log("Final discounted base prices:");
  console.log("GBP (£):", basePrices.gbp);
  console.log("EUR (€):", basePrices.euro);
  console.log("USD ($):", basePrices.usd);
  console.log("=================================================\n");

  console.log("Membership pricing applied successfully!");

  // Update currency inputs after pricing is complete
  const savedCurrencyIndex = parseInt(
    localStorage.getItem("selectedCurrency") || "0",
  );
  updateCurrencyAndBudgetInputs(savedCurrencyIndex);

  // Also update price input after membership pricing
  updatePriceInput(savedCurrencyIndex);

  // Show/hide advantages sections based on membership
  showMembershipAdvantages(membershipInfo.class);

  // Check if dates are selected and update prices accordingly (supports single field "date | date" or two fields)
  const checkinField = document.getElementById("checkin");
  const checkoutField = document.getElementById("checkout");
  var checkinValue = checkinField
    ? checkinField.value
      ? String(checkinField.value).trim()
      : ""
    : "";
  var checkoutValue = checkoutField
    ? checkoutField.value
      ? String(checkoutField.value).trim()
      : ""
    : "";
  if (checkinValue && checkinValue.indexOf("|") !== -1) {
    var parts = checkinValue.split("|").map(function (s) {
      return s.trim();
    });
    if (parts.length >= 2 && parts[0] && parts[1]) {
      checkinValue = parts[0];
      checkoutValue = parts[1];
    }
  }
  if (checkinValue && checkoutValue) {
    console.log("Applying date multiplier after membership pricing...");
    updatePricesForDates(checkinValue, checkoutValue);
  }
}

// Run pricing when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", applyMembershipPricing);
} else {
  applyMembershipPricing();
}

// Global function to update currency inputs (can be called from anywhere)
function updateCurrencyAndBudgetInputs(index) {
  const currencyInput = document.getElementById("currency");
  const budgetInput = document.getElementById("budget");

  if (!currencyInput || !budgetInput) {
    console.log("Currency or budget inputs not found on this page");
    return;
  }

  // Map index to currency symbol and key
  const currencySymbols = ["£", "€", "$"]; // Order: Pound, Euro, Dollar
  const currencyKeys = ["gbp", "euro", "usd"]; // Order: Pound, Euro, Dollar

  const currencySymbol = currencySymbols[index] || "£";
  const currencyKey = currencyKeys[index];

  // Update currency input
  currencyInput.value = currencySymbol;
  console.log("Currency input updated to:", currencySymbol);

  // Use the stored base prices (weekly price with membership discount applied)
  // These are NOT affected by date selections
  if (basePrices && basePrices[currencyKey]) {
    const lowPrice = basePrices[currencyKey].low;
    const highPrice = basePrices[currencyKey].high;

    // Format with commas
    const formattedLowPrice = lowPrice.toLocaleString();
    const formattedHighPrice = highPrice.toLocaleString();

    let priceText;
    if (lowPrice === highPrice) {
      // Single price
      priceText = `${currencySymbol}${formattedLowPrice}`;
    } else {
      // Price range
      priceText = `${currencySymbol}${formattedLowPrice} — ${currencySymbol}${formattedHighPrice}`;
    }

    // Update budget input with the WEEKLY price (not date-adjusted)
    budgetInput.value = priceText;
    console.log("Budget input updated to (WEEKLY):", priceText);
  } else {
    console.log("Base prices not available for:", currencyKey);
  }
}

// Function to update price input field
function updatePriceInput(index) {
  const priceInput =
    document.getElementById("price") ||
    document.querySelector('input[name="price"]');

  if (!priceInput) {
    console.log("Price input not found on this page");
    return;
  }

  // Map index to currency key
  const currencyKeys = ["gbp", "euro", "usd"]; // Order: £, €, $
  const currencyKey = currencyKeys[index];

  // Use the stored ORIGINAL weekly prices (these never change regardless of dates)
  if (
    originalWeeklyPrices &&
    originalWeeklyPrices[currencyKey] &&
    originalWeeklyPrices[currencyKey].text
  ) {
    const priceText = originalWeeklyPrices[currencyKey].text;

    // Update price input with the original weekly price
    priceInput.value = priceText;
    console.log(
      "✅ Price input updated to (ORIGINAL WEEKLY price):",
      priceText,
    );
  } else {
    console.log("❌ Original weekly price not available for:", currencyKey);
    console.log("Trying to read from DOM as fallback...");

    // Fallback: try to read from OLD price elements
    const oldPriceElements = document.querySelectorAll(
      ".heading-style-10.is--price-old",
    );

    if (oldPriceElements.length > index) {
      const priceText = oldPriceElements[index].textContent.trim();
      priceInput.value = priceText;
      console.log("✅ Price input updated to (OLD price from DOM):", priceText);
    } else {
      console.log("❌ Old price element not found for index:", index);
    }
  }
}

// --------------------- Show/Hide Membership Advantages --------------------- //
// Function to show only the advantages section for the user's membership
function showMembershipAdvantages(membershipClass) {
  console.log("Showing advantages for membership:", membershipClass);

  // Find all elements with data-advantages attribute
  const advantageSections = document.querySelectorAll("[data-advantages]");

  if (!advantageSections.length) {
    console.log("No advantage sections found on this page");
    return;
  }

  console.log(`Found ${advantageSections.length} advantage sections`);

  // Hide all sections first
  advantageSections.forEach((section) => {
    section.style.display = "none";
    console.log(
      `Hidden section with data-advantages="${section.getAttribute(
        "data-advantages",
      )}"`,
    );
  });

  // Show only the section matching the user's membership
  const matchingSection = document.querySelector(
    `[data-advantages="${membershipClass}"]`,
  );

  if (matchingSection) {
    matchingSection.style.display = "block";
    console.log(`Showing section for: ${membershipClass}`);
  } else {
    console.log(`No matching advantage section found for: ${membershipClass}`);
  }
}
