// =====================================================
// CHECKOUT.JS - Form Interception & Checkout Population
// =====================================================
console.log("Checkout.js loaded");

// Prevent duplicate CMS submit when success=1 (e.g. script runs twice or init fires twice)
var reservationSubmittedThisPageLoad = false;

// --------------------- Form Interception (Product Pages) --------------------- //
// Function to intercept specific reservation forms
function interceptReservationForms() {
  console.log("Intercepting reservation forms...");

  // Find all forms that need to redirect to checkout
  const formsToIntercept = [
    { name: "properties reservation", id: "wf-form-properties-reservation" },
    { name: "collections reservation", id: "wf-form-collections-reservation" },
    { name: "Yacht reservation", id: "wf-form-Yacht-reservation" },
    { name: "Private Jet reservation", id: "wf-form-Private-Jet-reservation" },
    { name: "cruise Form", id: "wf-form-cruise-Form" },
    { name: "Hotel reservation", id: "wf-form-Hotel-reservation" },
  ];

  formsToIntercept.forEach((formConfig) => {
    // Try to find the form by ID or by data-name attribute
    let form = document.getElementById(formConfig.id);

    if (!form) {
      form = document.querySelector(`form[data-name="${formConfig.name}"]`);
    }

    if (form) {
      console.log(`Found form: ${formConfig.name}`);

      // Check if this form should be intercepted or work normally
      // If it has certain fields, intercept it; otherwise let it work normally
      const shouldIntercept = checkIfShouldIntercept(form, formConfig.name);

      if (shouldIntercept) {
        console.log(`Intercepting form: ${formConfig.name}`);

        // Remove existing submit handlers
        form.removeEventListener("submit", handleFormSubmit);

        // Add our custom submit handler
        form.addEventListener("submit", function (e) {
          handleFormSubmit(e, formConfig.name);
        });
      } else {
        console.log(
          `Form ${formConfig.name} will work normally (not intercepted)`,
        );
      }
    } else {
      console.log(`Form not found: ${formConfig.name}`);
    }
  });

  console.log("Form interception setup complete");
}

// Check if form should be intercepted or work normally
function checkIfShouldIntercept(form, formName) {
  // If the form contains "Price on demand", submit natively (Webflow) instead of redirecting to checkout
  const formWrapper = form.closest(".contact--form") || form;
  if (formWrapper.querySelector(".priceondemand")) {
    return false;
  }
  return true;
}

// Handle form submission
function handleFormSubmit(e, formName) {
  e.preventDefault();
  e.stopPropagation();

  console.log(`Form submitted: ${formName}`);

  const form = e.target;

  // Validate form before proceeding
  if (!form.checkValidity()) {
    console.log("Form validation failed");
    form.reportValidity();
    return;
  }

  // Collect form data
  const formData = collectFormData(form, formName);
  console.log("Collected form data:", formData);

  // Get active currency from localStorage or detect from page
  const activeCurrency = getActiveCurrency();
  console.log("Active currency:", activeCurrency);

  // Add currency to form data
  formData.currency = activeCurrency;

  // Redirect to checkout with data
  redirectToCheckout(formData);
}

// Collect all form data
function collectFormData(form, formName) {
  const data = {
    formType: formName,
  };

  // Common fields across all forms
  const commonFields = [
    "property", // Property name
    "yacht", // Yacht name
    "hotel", // Hotel name
    "date", // Check-in date field (for checkout form)
    "firstname",
    "lastname",
    "email",
    "Email", // Alternative email field
    "phone",
    "checkin",
    "checkout",
    "departure", // For jets/cruises
    "time", // For jets
    "guests",
    "children",
    "luggages",
    "from",
    "to",
    "price",
    "currency",
    "budget",
    "cabins", // Yacht specific
    "length", // Yacht specific
    "Message", // Message field
    "Have-you-chartered-a-yacht-before", // Yacht specific
    "pay", // Pay in full vs pre-auth (value "pay in full" = charge full amount)
  ];

  // Collect all common fields
  commonFields.forEach((fieldName) => {
    const input =
      form.querySelector(`#${fieldName}`) ||
      form.querySelector(`[name="${fieldName}"]`);

    if (input && input.value) {
      data[fieldName] = input.value;
    }
  });

  // Special handling for email field (could be "email" or "Email")
  if (!data.email && data.Email) {
    data.email = data.Email;
  }

  // Get product name from hidden property field, yacht field, or hotel field
  if (data.property) {
    data.productName = data.property;
  } else if (data.yacht) {
    data.productName = data.yacht;
  } else if (data.hotel) {
    data.productName = data.hotel;
  }

  // Prefer image-hover (main product picture) from collection item, then hero/main image.
  // In Webflow: bind this image to the "Image hover" field and add class "product-image-for-checkout".
  const productImage =
    document.querySelector("img.product-image-for-checkout") ||
    document.querySelector('[data-wf-bindings*="image-hover"] img') ||
    document.querySelector('img[data-wf-bindings*="image-hover"]') ||
    document.querySelector(".is--heroswiper .swiper-slide-active img") ||
    document.querySelector(".is--heroswiper img") ||
    document.querySelector(".image-absolute-100") ||
    document.querySelector('[data-wf-bindings*="image"]');

  if (productImage && productImage.src) {
    data.productImage = productImage.src;
    console.log(
      "Product image found (image-hover preferred):",
      productImage.src,
    );
  }

  // Copy max guests from item's [data="guests"] so checkout can cap the adults counter
  const maxGuestsEl = document.querySelector('[data="guests"]');
  if (maxGuestsEl) {
    const n = parseInt(maxGuestsEl.textContent?.trim(), 10);
    if (!isNaN(n) && n >= 1) {
      data.maxGuests = n;
    }
  }

  // Copy reserved date ranges from .reservations-list so checkout date picker can disable them
  const reservationsList = document.querySelector(".reservations-list");
  if (reservationsList) {
    const items = reservationsList.querySelectorAll(".w-dyn-item");
    const ranges = [];
    items.forEach(function (node) {
      const checkinEl = node.querySelector('[reservation="checkin"]');
      const checkoutEl = node.querySelector('[reservation="checkout"]');
      const checkin =
        checkinEl && checkinEl.textContent ? checkinEl.textContent.trim() : "";
      const checkout =
        checkoutEl && checkoutEl.textContent
          ? checkoutEl.textContent.trim()
          : "";
      if (checkin && checkout) {
        ranges.push({ from: checkin, to: checkout });
      }
    });
    if (ranges.length) {
      try {
        data.reservedDates = encodeURIComponent(JSON.stringify(ranges));
      } catch (err) {
        console.warn("Could not serialize reserved dates:", err);
      }
    }
  }

  // Calculate number of nights if checkin and checkout are available
  if (data.checkin && data.checkout) {
    const checkinDate = new Date(data.checkin);
    const checkoutDate = new Date(data.checkout);
    const nightsCount = Math.ceil(
      (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24),
    );
    data.nights = nightsCount;
  }

  // If only checkin field exists with a range (e.g., "2025-12-18 | 2025-12-25")
  if (data.checkin && data.checkin.includes("|")) {
    const [checkin, checkout] = data.checkin.split("|").map((d) => d.trim());
    data.checkin = checkin;
    data.checkout = checkout;

    const checkinDate = new Date(checkin);
    const checkoutDate = new Date(checkout);
    const nightsCount = Math.ceil(
      (checkoutDate - checkinDate) / (1000 * 60 * 60 * 24),
    );
    data.nights = nightsCount;
  }

  return data;
}

// Get active currency from page
function getActiveCurrency() {
  // Try to get from localStorage first
  const savedCurrencyIndex = parseInt(
    localStorage.getItem("selectedCurrency") || "0",
  );

  // Map index to currency symbol
  const currencySymbols = ["£", "€", "$"]; // Order: Pound, Euro, Dollar

  // Also check which currency trigger is active
  const activeTrigger = document.querySelector(".currency-trigger.is--active");
  if (activeTrigger) {
    const symbol = activeTrigger.textContent.trim();
    console.log("Active currency trigger:", symbol);
    return symbol;
  }

  // Fallback to localStorage index
  return currencySymbols[savedCurrencyIndex] || "$";
}

// Redirect to checkout page with form data as URL parameters
function redirectToCheckout(formData) {
  console.log("Redirecting to checkout with data:", formData);

  // Build URL with query parameters
  const checkoutUrl = new URL("/checkout", window.location.origin);

  // Add all form data as query parameters
  Object.keys(formData).forEach((key) => {
    if (formData[key]) {
      checkoutUrl.searchParams.append(key, formData[key]);
    }
  });

  console.log("Checkout URL:", checkoutUrl.toString());

  // Redirect to checkout page
  window.location.href = checkoutUrl.toString();
}

// Initialize form interception when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", interceptReservationForms);
} else {
  interceptReservationForms();
}

// --------------------- Checkout Page Population --------------------- //
// Function to populate checkout page from URL parameters
function populateCheckoutPage() {
  console.log("Checking if this is the checkout page...");

  // Check if we're on the checkout page
  if (!window.location.pathname.includes("/checkout")) {
    console.log("Not on checkout page, skipping population");
    return;
  }

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);

  // If no selection (no product/form/booking params), redirect to homepage
  const hasProduct =
    urlParams.get("productName") ||
    urlParams.get("property") ||
    urlParams.get("yacht");
  const hasFormType = urlParams.get("formType");
  const hasSelection = hasProduct || hasFormType;
  if (!hasSelection) {
    console.log("Checkout: no selection, redirecting to homepage");
    window.location.replace(window.location.origin + "/");
    return;
  }

  console.log("On checkout page, populating from URL parameters...");

  console.log("URL parameters:", urlParams.toString());

  // Extract all data from URL
  const data = {
    formType: urlParams.get("formType"),
    productName:
      urlParams.get("productName") ||
      urlParams.get("property") ||
      urlParams.get("yacht") ||
      urlParams.get("hotel"),
    productImage: urlParams.get("productImage"),
    property: urlParams.get("property"),
    yacht: urlParams.get("yacht"),
    hotel: urlParams.get("hotel"),
    firstname: urlParams.get("firstname"),
    lastname: urlParams.get("lastname"),
    email: urlParams.get("email") || urlParams.get("Email"),
    phone: urlParams.get("phone"),
    checkin: urlParams.get("checkin"),
    checkout: urlParams.get("checkout"),
    departure: urlParams.get("departure"),
    time: urlParams.get("time"),
    guests: urlParams.get("guests"),
    children: urlParams.get("children"),
    luggages: urlParams.get("luggages"),
    from: urlParams.get("from"),
    to: urlParams.get("to"),
    price: urlParams.get("price"),
    currency: urlParams.get("currency"),
    budget: urlParams.get("budget"),
    nights: urlParams.get("nights"),
    cabins: urlParams.get("cabins"),
    length: urlParams.get("length"),
    Message: urlParams.get("Message"),
    pay: urlParams.get("pay"),
    maxGuests: urlParams.get("maxGuests"),
    reservedDates: (function () {
      const raw = urlParams.get("reservedDates");
      if (!raw) return null;
      try {
        return JSON.parse(decodeURIComponent(raw));
      } catch (e) {
        return null;
      }
    })(),
  };

  console.log("Extracted data:", data);

  // Wait a bit for page to fully load
  setTimeout(() => {
    populateCheckoutFields(data);
    // If returned from Stripe after successful payment: show thanks, hide form/price, send reservation to Webflow CMS (once per page load)
    if (urlParams.get("success") === "1") {
      document.querySelectorAll(".checkout-thanks").forEach((el) => {
        el.style.display = "flex";
      });
      document.querySelectorAll(".checkout-confirmation").forEach((el) => {
        el.style.display = "none";
      });
      const formFilterCheckout = document.querySelector(
        ".form-filter.is--checkout",
      );
      const priceAvailable = document.getElementById("price-available");
      if (formFilterCheckout) formFilterCheckout.style.display = "none";
      if (priceAvailable) priceAvailable.style.display = "none";
      console.log(
        "✅ Payment success: showing checkout-thanks, hiding form and price",
      );
      if (!reservationSubmittedThisPageLoad) {
        reservationSubmittedThisPageLoad = true;
        var displayedPriceEl = document.querySelector(
          '[data-checkout="price"]',
        );
        if (displayedPriceEl && displayedPriceEl.textContent.trim()) {
          data.price = displayedPriceEl.textContent.trim();
          data.priceIsTotal = true;
        }
        submitReservationToCms(data);
      }
    }
  }, 500);
}

/**
 * On payment success, create a new item in the Webflow CMS collection
 * that matches the original form type (residences, collections, yachts, jets, cruises, etc.).
 * Uses sessionStorage to avoid duplicate submissions when script runs twice or page loads twice.
 */
function submitReservationToCms(data) {
  var idempotencyKey =
    "reservation_submit_" +
    [data.productName, data.checkin, data.checkout, data.email]
      .filter(Boolean)
      .join("_")
      .replace(/\s+/g, "-");
  try {
    if (sessionStorage.getItem(idempotencyKey)) {
      console.log(
        "✅ Reservation already submitted for this checkout, skipping duplicate.",
      );
      return;
    }
    sessionStorage.setItem(idempotencyKey, "1");
  } catch (e) {
    // sessionStorage not available (e.g. private mode), rely on in-memory flag only
  }

  var netlifyBase = "https://santori-codes.netlify.app";
  var url = netlifyBase + "/.netlify/functions/create-reservation";

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then(function (res) {
      return res.json();
    })
    .then(function (result) {
      if (result.ok) {
        console.log(
          "✅ Reservation added to CMS collection:",
          result.formType,
          result.id,
        );
      } else {
        console.warn(
          "Reservation not added to CMS:",
          result.reason || result.error,
          result.detail ? "\nDetail: " + result.detail : "",
        );
      }
    })
    .catch(function (err) {
      console.warn("Failed to submit reservation to CMS:", err.message);
    });
}

// Populate checkout form fields using data-checkout attributes
function populateCheckoutFields(data) {
  console.log("Populating checkout fields with data:", data);

  // 1. POPULATE PRODUCT IMAGE (main and confirmation use same product image / image-hover)
  if (data.productImage) {
    const imageElement = document.querySelector(
      ".image-absolute-100.is--checkout",
    );
    if (imageElement) {
      imageElement.src = data.productImage;
      imageElement.removeAttribute("srcset");
      imageElement.alt = data.productName || "Product image";
      console.log("✅ Product image updated:", data.productImage);
    }
    const confirmationImage = document.querySelector(".image-confirmation");
    if (confirmationImage) {
      confirmationImage.src = data.productImage;
      confirmationImage.removeAttribute("srcset");
      confirmationImage.alt = data.productName || "Product image";
      console.log("✅ Confirmation image updated:", data.productImage);
    }
  }

  // 2. POPULATE PRODUCT NAME using data-checkout="name"
  if (data.productName) {
    const nameElement = document.querySelector('[data-checkout="name"]');
    if (nameElement) {
      nameElement.textContent = data.productName;
      console.log("✅ Product name updated:", data.productName);
    }
  }

  // 3. POPULATE DATES - Check-in and Check-out
  if (data.checkin && data.checkout) {
    const checkinDate = new Date(data.checkin);
    const checkoutDate = new Date(data.checkout);

    const formatDate = (date) => {
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    };

    // Update .checkin-date (check-in) and .checkout-date (check-out)
    const checkinElement = document.querySelector(".checkin-date");
    const checkoutElement = document.querySelector(".checkout-date");

    if (checkinElement) {
      checkinElement.textContent = formatDate(checkinDate);
      console.log("✅ Check-in date:", formatDate(checkinDate));
    }

    if (checkoutElement) {
      checkoutElement.textContent = formatDate(checkoutDate);
      console.log("✅ Check-out date:", formatDate(checkoutDate));
    }

    // Calculate stay duration (nights)
    if (data.nights) {
      const stayDurationElement = document.querySelector(
        '[data-checkout="stay_duration"]',
      );
      if (stayDurationElement) {
        stayDurationElement.textContent = data.nights;
        console.log("✅ Stay duration:", data.nights, "nights");
      } else {
        console.log(
          "⚠️ Stay duration element not found ([data-checkout='stay_duration'])",
        );
        console.log(
          "   Add this attribute to an element to show number of nights",
        );
      }
    }

    // Populate "date" field with both checkin and checkout
    const dateField =
      document.getElementById("date") ||
      document.querySelector('input[name="date"]');
    if (dateField) {
      dateField.value = `${data.checkin} | ${data.checkout}`;
      console.log(
        "✅ Date field populated with both dates:",
        `${data.checkin} | ${data.checkout}`,
      );
    }

    // Setup date picker on .date-link and .form-filter-item.is--date
    setupDatePicker(data.checkin, data.checkout, data.reservedDates);
  } else if (data.departure) {
    // For jet/cruise forms - show departure date
    const departureDate = new Date(data.departure);
    const formatDate = (date) => {
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    };

    const checkinElement = document.querySelector(".checkin-date");
    if (checkinElement) {
      checkinElement.textContent = `Departure: ${formatDate(departureDate)}`;
      console.log("✅ Departure date:", formatDate(departureDate));
    }
  }

  // 4. POPULATE ADULTS using data-checkout="adults" (cap at maxGuests from product)
  if (data.guests) {
    const adultsElement = document.querySelector('[data-checkout="adults"]');
    if (adultsElement) {
      let guestsNum = parseInt(data.guests, 10) || 1;
      const maxGuests = data.maxGuests ? parseInt(data.maxGuests, 10) : null;
      if (maxGuests != null && guestsNum > maxGuests) {
        guestsNum = maxGuests;
      }
      adultsElement.textContent = guestsNum;
      console.log(
        "✅ Adults count:",
        guestsNum,
        maxGuests != null ? "(max " + maxGuests + ")" : "",
      );

      setupCounterButtons(adultsElement, "adults", maxGuests);
    }
  }

  // 5. POPULATE CHILDREN using data-checkout="kids"
  const childrenCount = data.children || "0";
  const kidsElement = document.querySelector('[data-checkout="kids"]');
  if (kidsElement) {
    // Update textContent (it's a DIV, not an input)
    kidsElement.textContent = childrenCount;
    console.log("✅ Children count:", childrenCount);

    // Make sure +/- buttons work with this element
    setupCounterButtons(kidsElement, "kids");
  }

  // 6. POPULATE PRICE using data-checkout="price" and .relative.is--price-range (weekly → prorated by nights)
  // Use budget or price from product page (sometimes reduced/membership price, sometimes full)
  if (data.budget || data.price) {
    const priceText = data.budget || data.price;
    const priceElement = document.querySelector('[data-checkout="price"]');
    var parsed =
      typeof window.PriceCalculator !== "undefined" &&
      window.PriceCalculator.parsePrice
        ? window.PriceCalculator.parsePrice(priceText)
        : parsePriceForStripe(priceText);
    var weeklyMin = parsed.amount;
    var weeklyMax = parsed.amountMax != null ? parsed.amountMax : null;
    var currencyCode = parsed.currency;
    var nightsNum = data.nights ? parseInt(data.nights, 10) : null;
    var displayText = priceText;
    if (
      weeklyMin != null &&
      currencyCode &&
      nightsNum != null &&
      nightsNum > 0
    ) {
      var calc =
        window.PriceCalculator &&
        window.PriceCalculator.calculateTotalFromWeekly;
      var totalMin = calc
        ? window.PriceCalculator.calculateTotalFromWeekly(weeklyMin, nightsNum)
        : calculateTotalFromWeekly(weeklyMin, nightsNum);
      var formatOne =
        window.PriceCalculator && window.PriceCalculator.formatPrice
          ? function (a, c) {
              return window.PriceCalculator.formatPrice(a, c);
            }
          : formatPriceForDisplay;
      if (weeklyMax != null) {
        var totalMax = calc
          ? window.PriceCalculator.calculateTotalFromWeekly(
              weeklyMax,
              nightsNum,
            )
          : calculateTotalFromWeekly(weeklyMax, nightsNum);
        displayText =
          formatOne(totalMin, currencyCode) +
          " — " +
          formatOne(totalMax, currencyCode);
      } else {
        displayText = formatOne(totalMin, currencyCode);
      }
    }
    if (priceElement) {
      if (
        weeklyMin != null &&
        currencyCode &&
        nightsNum != null &&
        nightsNum > 0
      ) {
        if (weeklyMax != null)
          priceElement.setAttribute("data-weekly-max", String(weeklyMax));
        priceElement.setAttribute("data-weekly", String(weeklyMin));
        priceElement.setAttribute("data-currency", currencyCode || "");
      }
      priceElement.textContent = displayText;
      console.log(
        "✅ Price updated (prorated for " + (nightsNum || "?") + " nights):",
        displayText,
      );
    }
    // Also update .relative.is--price-range: .heading-style-12.is--price (and .heading-style-10.is--price-old) by currency
    updatePriceRangeBlock(displayText, currencyCode);
  }

  // 7. POPULATE CHECKOUT FORM FIELDS (First Name, Last Name, Email, Phone, Message)
  populateUserDetailsForm(data);

  // 8. MINIMUM BOOKING & PRICE VISIBILITY (7 days minimum)
  const nights = data.nights ? parseInt(data.nights, 10) : null;
  if (nights !== null) {
    updateMinimumBookingVisibility(nights);
  } else {
    // Default: show price, hide minimum booking message
    updateMinimumBookingVisibility(99);
  }

  // 9. INITIAL STATE: hide all confirmation sections until form is submitted
  document.querySelectorAll(".checkout-confirmation").forEach((el) => {
    el.style.display = "none";
  });

  // 10. CHECK OUT FORM: on submit → custom response (no Webflow native), show confirmation
  setupCheckoutFormSubmit();

  // 11. STRIPE PRE-AUTH: #stripe click → redirect with name, first/last name, calculated amount
  setupStripeRedirect();

  console.log("✅ Checkout page population complete!");
}

// ----- Proration helpers (used when price-calculator.js is not loaded) -----
function getNightsFromDates(checkin, checkout) {
  if (!checkin || !checkout) return null;
  var start = new Date(checkin);
  var end = new Date(checkout);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}
function calculateTotalFromWeekly(weeklyAmount, nights) {
  if (weeklyAmount == null || nights == null || nights <= 0) return null;
  return Math.round(((weeklyAmount * nights) / 7) * 100) / 100;
}
function formatPriceForDisplay(amount, currencyCode) {
  if (amount == null || !currencyCode) return "";
  var sym = { eur: "€", gbp: "£", usd: "$" }[currencyCode] || currencyCode;
  return sym + Math.round(Number(amount)).toLocaleString();
}

// Update .relative.is--price-range block so displayed price is for selected dates (not per week).
// HTML: .heading-style-10.is--price-old.is--gbp|is--euro|is--usd (old), .heading-style-12.is--price (3 divs, order: gbp, euro, usd)
function updatePriceRangeBlock(displayText, currencyCode) {
  var block = document.querySelector(".relative.is--price-range");
  if (!block) return;
  var currencyIndex = { gbp: 0, eur: 1, usd: 2 }[currencyCode];
  if (currencyIndex === undefined) return;
  var newPrices = block.querySelectorAll(".heading-style-12.is--price");
  if (newPrices.length > currencyIndex) {
    newPrices[currencyIndex].textContent = displayText;
  }
}

// Update the checkout page URL params (e.g. after date change) so return from Stripe / refresh keeps state
function updateCheckoutUrlParams(updates) {
  if (!updates || typeof updates !== "object") return;
  try {
    const params = new URLSearchParams(window.location.search);
    Object.keys(updates).forEach(function (key) {
      const val = updates[key];
      if (val !== undefined && val !== null && val !== "") {
        params.set(key, String(val));
      }
    });
    const newSearch = params.toString();
    const newUrl =
      window.location.pathname +
      (newSearch ? "?" + newSearch : "") +
      window.location.hash;
    window.history.replaceState(null, "", newUrl);
  } catch (e) {
    console.warn("Could not update checkout URL params:", e);
  }
}

// Update #minimumbooking and #price-available based on nights (min 7 days)
function updateMinimumBookingVisibility(nights) {
  const MIN_DAYS = 7;
  const minimumBooking = document.getElementById("minimumbooking");
  const priceAvailable = document.getElementById("price-available");

  if (minimumBooking) {
    minimumBooking.style.display = nights < MIN_DAYS ? "flex" : "none";
    console.log(
      nights < MIN_DAYS
        ? "⚠️ Showing minimum booking message (< 7 days)"
        : "✅ Hiding minimum booking (>= 7 days)",
    );
  }
  if (priceAvailable) {
    priceAvailable.style.display = nights < MIN_DAYS ? "none" : "";
    console.log(
      nights < MIN_DAYS ? "✅ Hiding price (need 7+ days)" : "✅ Showing price",
    );
  }
}

// When Check out Form is submitted: no Webflow native response; hide form + price, show confirmation
function setupCheckoutFormSubmit() {
  const form =
    document.getElementById("wf-form-Check-out-Form") ||
    document.querySelector('form[data-name="Check out Form"]');

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    // Hide .form-filter.is--checkout, #price-available; show all .checkout-confirmation
    const formFilterCheckout = document.querySelector(
      ".form-filter.is--checkout",
    );
    const priceAvailable = document.getElementById("price-available");

    if (formFilterCheckout) {
      formFilterCheckout.style.display = "none";
    }
    if (priceAvailable) {
      priceAvailable.style.display = "none";
    }
    document.querySelectorAll(".checkout-confirmation").forEach((el) => {
      el.style.display = "flex";
    });

    // Optional: submit form in background so Webflow still receives the data
    const formAction = form.getAttribute("action") || window.location.href;
    const formMethod = (form.getAttribute("method") || "get").toLowerCase();
    const formData = new FormData(form);
    if (formAction && formAction !== "#") {
      const params = new URLSearchParams(formData);
      const url = formMethod === "get" ? `${formAction}?${params}` : formAction;
      fetch(url, {
        method: formMethod,
        body: formMethod === "get" ? undefined : formData,
        mode: "no-cors",
      }).catch(function () {});
    }

    console.log(
      "✅ Checkout form submitted: showing confirmation, hiding form and price",
    );
  });

  console.log("✅ Check out Form submit handler attached");
}

// Redirect to Stripe with product name, first/last name, and calculated amount (30% or full)
function setupStripeRedirect() {
  const stripeLink = document.getElementById("stripe");
  if (!stripeLink) return;

  stripeLink.addEventListener("click", function (e) {
    e.preventDefault();

    const productNameEl = document.querySelector('[data-checkout="name"]');
    const productName = productNameEl ? productNameEl.textContent.trim() : "";

    const form =
      document.getElementById("wf-form-Check-out-Form") ||
      document.querySelector('form[data-name="Check out Form"]');
    const firstName = form
      ? (
          form.querySelector('[name="First-Name"]') ||
          document.getElementById("First-Name")
        )?.value?.trim() || ""
      : "";
    const lastName = form
      ? (
          form.querySelector('[name="Last-name"]') ||
          document.getElementById("Last-name")
        )?.value?.trim() || ""
      : "";
    const email = form
      ? (
          form.querySelector('[name="Email-address"]') ||
          form.querySelector('[name="email"]') ||
          document.getElementById("Email-address")
        )?.value?.trim() || ""
      : "";

    const dateField =
      document.getElementById("date") ||
      document.querySelector('input[name="date"]');
    let checkin = "";
    let checkout = "";
    if (dateField && dateField.value) {
      const parts = dateField.value.split("|").map(function (s) {
        return s.trim();
      });
      if (parts.length >= 2) {
        checkin = parts[0];
        checkout = parts[1];
      }
    }

    const priceEl = document.querySelector('[data-checkout="price"]');
    const priceText = priceEl ? priceEl.textContent.trim() : "";
    var weeklyAmount = null;
    var currencyCode = null;
    if (
      priceEl &&
      priceEl.getAttribute("data-weekly") != null &&
      priceEl.getAttribute("data-currency")
    ) {
      weeklyAmount = parseFloat(priceEl.getAttribute("data-weekly"), 10);
      currencyCode = priceEl.getAttribute("data-currency");
    }
    if (weeklyAmount == null || !currencyCode) {
      var parsed =
        typeof window.PriceCalculator !== "undefined" &&
        window.PriceCalculator.parsePrice
          ? window.PriceCalculator.parsePrice(priceText)
          : parsePriceForStripe(priceText);
      weeklyAmount = parsed.amount;
      currencyCode = parsed.currency;
    }
    if (weeklyAmount == null || !currencyCode) {
      console.warn("Could not parse price for Stripe:", priceText);
      return;
    }

    var nights =
      checkin && checkout
        ? window.PriceCalculator && window.PriceCalculator.getNightsFromDates
          ? window.PriceCalculator.getNightsFromDates(checkin, checkout)
          : getNightsFromDates(checkin, checkout)
        : null;
    var totalForStay = weeklyAmount;
    if (nights != null && nights > 0) {
      totalForStay =
        window.PriceCalculator &&
        window.PriceCalculator.calculateTotalFromWeekly
          ? window.PriceCalculator.calculateTotalFromWeekly(
              weeklyAmount,
              nights,
            )
          : calculateTotalFromWeekly(weeklyAmount, nights);
      if (totalForStay != null) {
        console.log(
          "✅ Prorated total for " +
            nights +
            " nights: " +
            totalForStay +
            " (" +
            currencyCode +
            ")",
        );
      }
    }

    const payField = form
      ? form.querySelector('[name="pay"]') || document.getElementById("pay")
      : null;
    const payValue =
      payField && payField.value
        ? String(payField.value).trim().toLowerCase()
        : "";
    const payInFull = payValue.includes("pay in full");
    const amountToCharge = payInFull
      ? totalForStay
      : Math.round(totalForStay * 0.3 * 100) / 100;

    // When checkout is on Webflow, the function runs on Netlify — use Netlify URL
    const netlifyFunctionUrl =
      "https://santori-codes.netlify.app/.netlify/functions/create-checkout";
    const isNetlify =
      window.location.hostname &&
      window.location.hostname.includes("netlify.app");
    const baseUrl =
      stripeLink.getAttribute("data-stripe-base-url") ||
      (stripeLink.getAttribute("href") &&
      stripeLink.getAttribute("href").indexOf("http") === 0
        ? stripeLink.getAttribute("href").split("?")[0]
        : null) ||
      (isNetlify
        ? window.location.origin + "/.netlify/functions/create-checkout"
        : netlifyFunctionUrl);
    const url = new URL(baseUrl);
    url.searchParams.set("name", productName);
    url.searchParams.set("firstName", firstName);
    url.searchParams.set("lastName", lastName);
    if (checkin) url.searchParams.set("checkin", checkin);
    if (checkout) url.searchParams.set("checkout", checkout);
    url.searchParams.set("amount", String(amountToCharge));
    url.searchParams.set("currency", currencyCode);
    if (email) {
      url.searchParams.set("email", email);
    }
    if (payInFull) {
      url.searchParams.set("payInFull", "1");
    }
    // So Stripe "Back" and success redirect go to this site with same checkout data (keeps form/villa info)
    const returnUrl =
      window.location.origin +
      window.location.pathname +
      (window.location.search || "");
    url.searchParams.set("return_url", returnUrl);

    console.log("Redirecting to Stripe:", url.toString());
    window.location.href = url.toString();
  });

  console.log("✅ Stripe pre-auth redirect attached to #stripe");
}

// Parse [data-checkout="price"] text: "€7,920 — €25,200" or "€7,920" → { amount: 7920, amountMax: 25200 or null, currency: "eur" }
function parsePriceForStripe(priceText) {
  if (!priceText || typeof priceText !== "string")
    return { amount: null, amountMax: null, currency: null };

  const symbols = { "€": "eur", "£": "gbp", $: "usd" };
  let currency = null;
  for (const [sym, code] of Object.entries(symbols)) {
    if (priceText.indexOf(sym) >= 0) {
      currency = code;
      break;
    }
  }
  if (!currency) return { amount: null, amountMax: null, currency: null };

  const cleaned = priceText.replace(/[€£$]/g, "").replace(/\s/g, "");
  const parts = cleaned
    .split(/\u2014|[\u2013\u2014—\-–]/)
    .map(function (s) {
      var num = parseFloat(s.replace(/,/g, ""));
      return isNaN(num) ? null : num;
    })
    .filter(function (n) {
      return n != null;
    });

  var minAmount = parts.length ? Math.min.apply(null, parts) : null;
  var maxAmount = parts.length >= 2 ? Math.max.apply(null, parts) : null;
  if (minAmount != null && maxAmount != null && minAmount === maxAmount)
    maxAmount = null;
  return { amount: minAmount, amountMax: maxAmount, currency: currency };
}

// Setup date picker on .date-link. reservedRanges = array of { from, to } (YYYY-MM-DD) to disable.
function setupDatePicker(checkinDate, checkoutDate, reservedRanges) {
  console.log("Setting up date picker...");

  const dateLink = document.querySelector(".date-link");
  const formFilterDate = document.querySelector(".form-filter-item.is--date");

  if (!dateLink && !formFilterDate) {
    console.log(
      "⚠️ Date link not found (.date-link or .form-filter-item.is--date)",
    );
    return;
  }

  // Check if flatpickr is available
  if (typeof flatpickr === "undefined") {
    console.log("⚠️ Flatpickr not loaded");
    return;
  }

  // Try to find or create the hidden date input
  let checkinInput =
    document.getElementById("checkin") ||
    document.querySelector('input[name="checkin"]');

  // If input doesn't exist, create it
  if (!checkinInput) {
    console.log("Creating hidden checkin input for flatpickr...");
    checkinInput = document.createElement("input");
    checkinInput.type = "hidden";
    checkinInput.id = "checkin";
    checkinInput.name = "checkin";
    document.body.appendChild(checkinInput);
  }

  var flatpickrConfig = {
    mode: "range",
    minDate: "today",
    dateFormat: "Y-m-d",
    defaultDate: [checkinDate, checkoutDate],
    onChange: function (selectedDates, dateStr, instance) {
      if (selectedDates.length === 2) {
        const newCheckin = instance.formatDate(selectedDates[0], "Y-m-d");
        const newCheckout = instance.formatDate(selectedDates[1], "Y-m-d");

        // Update visible dates
        const checkinElement = document.querySelector(".checkin-date");
        const checkoutElement = document.querySelector(".checkout-date");

        if (checkinElement) {
          checkinElement.textContent = instance.formatDate(
            selectedDates[0],
            "m/d/Y",
          );
        }
        if (checkoutElement) {
          checkoutElement.textContent = instance.formatDate(
            selectedDates[1],
            "m/d/Y",
          );
        }

        // Calculate and update nights
        const nights = Math.ceil(
          (selectedDates[1] - selectedDates[0]) / (1000 * 60 * 60 * 24),
        );
        const stayDurationElement = document.querySelector(
          '[data-checkout="stay_duration"]',
        );
        if (stayDurationElement) {
          stayDurationElement.textContent = nights;
        }

        // Update "date" field with both dates
        const dateField =
          document.getElementById("date") ||
          document.querySelector('input[name="date"]');
        if (dateField) {
          dateField.value = `${newCheckin} | ${newCheckout}`;
          console.log(
            "Date field updated with both dates:",
            `${newCheckin} | ${newCheckout}`,
          );
        }

        // Update #minimumbooking / #price-available (show minimum message if < 7 days)
        updateMinimumBookingVisibility(nights);

        // Prorate displayed price by nights (weekly → total for stay; support range)
        var priceEl = document.querySelector('[data-checkout="price"]');
        if (priceEl) {
          var weekly = priceEl.getAttribute("data-weekly");
          var weeklyMax = priceEl.getAttribute("data-weekly-max");
          var currency = priceEl.getAttribute("data-currency");
          if (weekly == null || !currency) {
            var parsed =
              window.PriceCalculator && window.PriceCalculator.parsePrice
                ? window.PriceCalculator.parsePrice(priceEl.textContent)
                : parsePriceForStripe(priceEl.textContent);
            if (parsed.amount != null && parsed.currency) {
              weekly = String(parsed.amount);
              currency = parsed.currency;
              priceEl.setAttribute("data-weekly", weekly);
              priceEl.setAttribute("data-currency", currency);
              if (parsed.amountMax != null)
                priceEl.setAttribute(
                  "data-weekly-max",
                  String(parsed.amountMax),
                );
            }
          }
          if (weekly != null && currency) {
            var weeklyNum = parseFloat(weekly, 10);
            var calc =
              window.PriceCalculator &&
              window.PriceCalculator.calculateTotalFromWeekly
                ? window.PriceCalculator.calculateTotalFromWeekly
                : calculateTotalFromWeekly;
            var formatOne =
              window.PriceCalculator && window.PriceCalculator.formatPrice
                ? window.PriceCalculator.formatPrice.bind(
                    window.PriceCalculator,
                  )
                : formatPriceForDisplay;
            if (!isNaN(weeklyNum)) {
              var totalMin = calc(weeklyNum, nights);
              if (weeklyMax != null) {
                var weeklyMaxNum = parseFloat(weeklyMax, 10);
                if (!isNaN(weeklyMaxNum)) {
                  var totalMax = calc(weeklyMaxNum, nights);
                  priceEl.textContent =
                    formatOne(totalMin, currency) +
                    " — " +
                    formatOne(totalMax, currency);
                } else {
                  priceEl.textContent = formatOne(totalMin, currency);
                }
              } else {
                priceEl.textContent = formatOne(totalMin, currency);
              }
              updatePriceRangeBlock(priceEl.textContent, currency);
            }
          }
        }

        // Keep URL in sync so Stripe return / refresh keeps the latest dates
        updateCheckoutUrlParams({
          checkin: newCheckin,
          checkout: newCheckout,
          nights: nights,
        });

        console.log(
          "Dates updated:",
          newCheckin,
          "to",
          newCheckout,
          "-",
          nights,
          "nights",
        );
      }
    },
  };
  if (reservedRanges && reservedRanges.length) {
    flatpickrConfig.disable = reservedRanges;
  }
  const fpInstance = flatpickr(checkinInput, flatpickrConfig);

  // Make date-link open the flatpickr
  if (dateLink) {
    dateLink.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      fpInstance.open();
      console.log("Date picker opened via .date-link");
    });
  }

  // Make the entire form-filter-item.is--date open the flatpickr
  if (formFilterDate) {
    formFilterDate.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      fpInstance.open();
      console.log("Date picker opened via .form-filter-item.is--date");
    });
  }

  console.log("✅ Flatpickr initialized and linked to date elements");
}

// Setup counter buttons (+/-) for adults and kids. For adults, pass maxValue to cap (from product [data="guests"]).
function setupCounterButtons(element, type, maxValue) {
  console.log(
    `Setting up counter buttons for: ${type}` +
      (maxValue != null ? ` (max ${maxValue})` : ""),
  );

  // Find the parent container (.guest_inside-wrapper)
  const container =
    element.closest(".guest_inside-wrapper") || element.parentElement;
  if (!container) {
    console.log("⚠️ Counter container not found");
    return;
  }

  // Find plus and minus buttons with .is--checkout class
  const plusButton = container.querySelector(".guest_plus.is--checkout");
  const minusButton = container.querySelector(".guest_moins.is--checkout");

  if (plusButton && minusButton) {
    // Remove existing listeners (if any) by cloning
    const newPlusButton = plusButton.cloneNode(true);
    const newMinusButton = minusButton.cloneNode(true);
    plusButton.parentNode.replaceChild(newPlusButton, plusButton);
    minusButton.parentNode.replaceChild(newMinusButton, minusButton);

    // Add new listeners for plus button (cap at maxValue for adults)
    newPlusButton.addEventListener("click", function (e) {
      e.preventDefault();
      let currentValue = parseInt(element.textContent) || 0;
      currentValue++;
      if (type === "adults" && maxValue != null && currentValue > maxValue) {
        currentValue = maxValue;
      }
      element.textContent = currentValue;
      console.log(`${type} incremented to:`, currentValue);
    });

    // Add new listeners for minus button
    newMinusButton.addEventListener("click", function (e) {
      e.preventDefault();
      let currentValue = parseInt(element.textContent) || 0;
      const minValue = type === "adults" ? 1 : 0;
      if (currentValue > minValue) {
        currentValue--;
        element.textContent = currentValue;
        console.log(`${type} decremented to:`, currentValue);
      } else {
        console.log(`Cannot go below ${minValue} for ${type}`);
      }
    });

    console.log(`✅ Counter buttons setup for ${type}`);
  } else {
    console.log(`⚠️ Counter buttons not found for ${type}`);
    console.log(
      "Looking for: .guest_plus.is--checkout and .guest_moins.is--checkout",
    );
  }
}

// Populate user details form fields
function populateUserDetailsForm(data) {
  console.log("Populating user details form...");

  // Map of field names to data keys
  const fieldMappings = [
    { selector: 'input[placeholder*="First name"]', value: data.firstname },
    { selector: 'input[placeholder*="Last name"]', value: data.lastname },
    { selector: 'input[placeholder*="Phone"]', value: data.phone },
    { selector: 'input[placeholder*="Email"]', value: data.email },
    { selector: 'textarea[placeholder*="message"]', value: data.Message },
    // Date field with BOTH dates (checkin | checkout)
    {
      selector: 'input[name="date"]',
      value:
        data.checkin && data.checkout
          ? `${data.checkin} | ${data.checkout}`
          : data.checkin,
    },
    {
      selector: "input#date",
      value:
        data.checkin && data.checkout
          ? `${data.checkin} | ${data.checkout}`
          : data.checkin,
    },
    { selector: "input#pay", value: data.pay },
    { selector: 'input[name="pay"]', value: data.pay },
  ];

  // Populate each field
  fieldMappings.forEach((mapping) => {
    if (mapping.value) {
      const field = document.querySelector(mapping.selector);
      if (field) {
        field.value = mapping.value;
        console.log(
          `Populated field: ${mapping.selector.substring(0, 30)}... with: ${
            mapping.value
          }`,
        );
      }
    }
  });
}

// Initialize checkout page population when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", populateCheckoutPage);
} else {
  populateCheckoutPage();
}

// Also run after a delay to ensure page is fully loaded
setTimeout(populateCheckoutPage, 1000);

console.log("Checkout.js initialization complete");
