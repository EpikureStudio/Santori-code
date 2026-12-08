// --------------------- Properties Filtering System --------------------- //
console.log("Products.js - Filtering system loaded");

// Global state to track filters and data
const filterState = {
  type: null,
  region: null,
  category: null,
  line: null,
  country: null,
  city: null,
  services: [], // Multiple selection
  checkin: null,
  checkout: null,
  guests: null,
  children: null,
  luggages: null,
  from: null,
  to: null,
  priceMin: 0,
  priceMax: 10000,
  allItems: [],
  countryToCities: {}, // Map countries to their cities
  fromToMapping: {}, // Map from locations to their available to locations
  toFromMapping: {}, // Map to locations to their available from locations
  regionToFromMapping: {}, // Map regions to their available from locations
  allFromLocations: [], // Store all original from locations for reset
  allToLocations: [], // Store all original to locations for reset
  actualMinPrice: 0, // Store the actual minimum price found in items
  actualMaxPrice: 10000, // Store the actual maximum price found in items
  currentCurrency: "gbp", // Default currency (gbp, usd, euro)
  currencySymbols: {
    gbp: "£",
    usd: "$",
    euro: "€",
  },
};

// Pagination state
const paginationState = {
  currentPage: 1,
  itemsPerPage: 18,
  totalPages: 1,
  visibleItems: [],
};

// --------------------- Initialize on Page Load --------------------- //
function initializeFilters() {
  console.log("Initializing filter system...");

  // Initialize currency from localStorage or default
  initializeCurrency();

  // Get all collection items (try multiple selectors for different page types)
  let collectionItems = document.querySelectorAll(
    ".collection-item.w-dyn-item",
  );

  // Fallback: try generic collection list items, but ONLY get TOP-LEVEL items (not nested)
  if (collectionItems.length === 0) {
    // First, find all dynamic lists
    const dynLists = document.querySelectorAll(".w-dyn-list");
    console.log(`Found ${dynLists.length} total dynamic lists`);

    // Filter to find the MAIN content list (not navigation, not nested)
    const mainLists = Array.from(dynLists).filter((list) => {
      // Exclude navigation lists
      const isInNav = list.closest(
        'nav, header, footer, .nav, .menu, .navigation, [class*="nav"]',
      );
      if (isInNav) return false;

      // Exclude lists that are nested inside another collection item
      const isNested = list.closest(".w-dyn-item") !== null;
      if (isNested) {
        console.log("Skipping nested collection list");
        return false;
      }

      return true;
    });

    console.log(`Found ${mainLists.length} main (non-nested) content lists`);

    if (mainLists.length > 0) {
      // Get DIRECT children only (> selector) from the first main list
      const mainList = mainLists[0];
      collectionItems = mainList.querySelectorAll(".w-dyn-items > .w-dyn-item");
      console.log(
        `Found ${collectionItems.length} top-level collection items in main list`,
      );
    } else if (dynLists.length > 0) {
      // Last resort: use first list's direct children only
      console.log("Using first dynamic list as fallback");
      collectionItems = dynLists[0].querySelectorAll(
        ".w-dyn-items > .w-dyn-item",
      );
    }
  }

  console.log(
    `Found ${collectionItems.length} parent collection items (excluding nested items)`,
  );
  console.log(
    "Collection items selector used, sample item:",
    collectionItems[0],
  );

  if (collectionItems.length === 0) {
    console.log(
      "No collection items found - filters will not work on this page",
    );
    console.log(
      "Available .w-dyn-item elements:",
      document.querySelectorAll(".w-dyn-item"),
    );
    console.log(
      "Available .w-dyn-list elements:",
      document.querySelectorAll(".w-dyn-list"),
    );

    // Still initialize dropdowns and other components even if no items found
    initializeDropdowns();

    if (
      document.querySelector('[data-wf--slot-item-button--variant="reset"]') ||
      document.querySelector(".btn.is--reset")
    ) {
      initializeResetButton();
    }

    if (document.querySelector('input[name="checkin"]')) {
      initializeDatePickers();
    }

    if (document.querySelector('input[name="guests"]')) {
      initializeGuestCounter();
    }

    if (document.querySelector('input[name="children"]')) {
      initializeChildrenCounter();
    }

    if (document.querySelector('input[name="luggages"]')) {
      initializeLuggageCounter();
    }

    initializePropertyLinks();

    return;
  }

  // Store all items for filtering
  filterState.allItems = Array.from(collectionItems);

  // Extract unique values for each filter type
  const uniqueTypes = new Set();
  const uniqueCountries = new Set();
  const uniqueCities = new Set();
  const uniqueServices = new Set();
  const uniqueFroms = new Set();
  const uniqueTos = new Set();
  const uniqueCategories = new Set();
  const uniqueLines = new Set();
  let minPrice = Infinity;
  let maxPrice = -Infinity;

  collectionItems.forEach((item, index) => {
    // Try multiple selector formats:
    // 1. Data attributes (e.g., [data="type"], [data="city"]) - used on residences/experiences
    // 2. Class-based selectors (e.g., .type--name, .city--name) - used on signature collection

    // Try data attributes first, fallback to class-based selectors
    let type =
      item.querySelector('[data="type"]')?.textContent?.trim() ||
      item.querySelector(".type--name")?.textContent?.trim();

    let city =
      item.querySelector('[data="city"]')?.textContent?.trim() ||
      item.querySelector(".city--name")?.textContent?.trim();

    let guestsElement =
      item.querySelector('[data="guests"]') ||
      item.querySelector(".guests--number");

    // Handle multiple regions - try both formats
    let regionElements = item.querySelectorAll('[data="region"]');
    if (regionElements.length === 0) {
      regionElements = item.querySelectorAll(".region--name");
    }
    const regions = Array.from(regionElements)
      .map((el) => el.textContent?.trim())
      .filter(Boolean);

    // Handle multiple countries - try both formats
    let countryElements = item.querySelectorAll('[data="country"]');
    if (countryElements.length === 0) {
      countryElements = item.querySelectorAll(".country--name");
    }
    const countries = Array.from(countryElements)
      .map((el) => el.textContent?.trim())
      .filter(Boolean);

    // Handle multiple from locations - try both formats
    let fromElements = item.querySelectorAll('[data="from"]');
    if (fromElements.length === 0) {
      fromElements = item.querySelectorAll(".from--name");
    }
    const fromLocations = Array.from(fromElements)
      .map((el) => el.textContent?.trim())
      .filter(Boolean);

    // Cruises / escapes: sailing regions use [data="region"] when there are no [data="from"] nodes
    const effectiveFromLocations =
      fromLocations.length > 0 ? fromLocations : regions;

    let category =
      item.querySelector('[data="category"]')?.textContent?.trim() ||
      item.querySelector(".category--name")?.textContent?.trim();

    let line =
      item.querySelector('[data="line"]')?.textContent?.trim() ||
      item.querySelector(".line--name")?.textContent?.trim();

    // Handle multiple to locations - try both formats
    let toElements = item.querySelectorAll('[data="to"]');
    if (toElements.length === 0) {
      toElements = item.querySelectorAll(".to--name");
    }
    const toLocations = Array.from(toElements)
      .map((el) => el.textContent?.trim())
      .filter(Boolean);

    // Extract price from item - try multiple selector formats
    let priceElement =
      item.querySelector(".price--item") ||
      item.querySelector('[data="price"]') ||
      item.querySelector(".price");

    let itemPrice = null;
    if (priceElement) {
      // Extract numeric value from price text (handle $, €, £, commas, etc.)
      const priceText = priceElement.textContent?.trim() || "";
      const priceMatch = priceText.match(/[\d,]+\.?\d*/);
      if (priceMatch) {
        itemPrice = parseFloat(priceMatch[0].replace(/,/g, ""));
      }
    }

    // Get prices for all currencies from hidden div
    const hiddenDiv = item.querySelector(".hidden");
    const prices = {
      usd: null,
      gbp: null,
      euro: null,
    };

    if (hiddenDiv) {
      const usdElement = hiddenDiv.querySelector('[price="usd"]');
      const gbpElement = hiddenDiv.querySelector('[price="gbp"]');
      const euroElement = hiddenDiv.querySelector('[price="euro"]');
      // Strip currency symbols ($ € £) and commas so parseFloat works (e.g. "$21,100" -> 21100)
      const parsePriceText = (text) => {
        const cleaned = (text || "").trim().replace(/[$€£,\s]/g, "");
        const num = parseFloat(cleaned);
        return isNaN(num) ? null : num;
      };
      if (usdElement) prices.usd = parsePriceText(usdElement.textContent);
      if (gbpElement) prices.gbp = parsePriceText(gbpElement.textContent);
      if (euroElement) prices.euro = parsePriceText(euroElement.textContent);
    }

    // Store all currency prices on the item
    item.dataset.priceUsd = prices.usd || itemPrice || "";
    item.dataset.priceGbp = prices.gbp || itemPrice || "";
    item.dataset.priceEuro = prices.euro || itemPrice || "";

    // Get current currency price for min/max calculation
    const currentCurrencyPrice =
      prices[filterState.currentCurrency] || itemPrice;
    if (currentCurrencyPrice) {
      // Update min and max prices
      if (currentCurrencyPrice < minPrice) minPrice = currentCurrencyPrice;
      if (currentCurrencyPrice > maxPrice) maxPrice = currentCurrencyPrice;

      // Store current currency price on the item for faster filtering
      item.dataset.filterPrice = currentCurrencyPrice;
    }

    // Services are nested - try both formats:
    // Format 1: .hidden > .w-dyn-list > .w-dyn-items > .w-dyn-item > [data="service"]
    // Format 2: Direct .w-dyn-list > .w-dyn-items > .w-dyn-item with .service--name
    // Reuse hiddenDiv from above (already declared)
    let serviceElements = hiddenDiv
      ? hiddenDiv.querySelectorAll('[data="service"]')
      : [];

    // If no services found with data attributes, try class-based selectors
    if (serviceElements.length === 0) {
      serviceElements = item.querySelectorAll(".service--name, .filter--name");
    }

    // Debug first few items to find all class patterns
    if (index === 0) {
      console.log(`\n=== Item ${index + 1} Debug ===`);
      console.log("Item classes:", item.className);
      console.log("Type found:", type);
      console.log("Regions found:", regions);
      console.log("Countries found:", countries);
      console.log("City found:", city);
      console.log("Services found:", serviceElements.length);
      console.log("Guests element:", guestsElement);

      // Check for hidden div
      const hiddenDiv = item.querySelector(".hidden");
      console.log("Hidden div found:", hiddenDiv);
      if (hiddenDiv) {
        console.log("Hidden div HTML:", hiddenDiv.innerHTML.substring(0, 1000));
      }

      // Look for all data attributes
      const allDataElements = item.querySelectorAll("[data]");
      console.log("Elements with [data] attribute:", allDataElements.length);
      allDataElements.forEach((el) => {
        console.log(
          `  - data="${el.getAttribute("data")}":`,
          el.textContent?.trim()?.substring(0, 50),
        );
      });

      // Also check for data-wf-* attributes
      const allElements = item.querySelectorAll("*");
      console.log("\n=== Checking ALL attributes in first item ===");
      let foundDataAttrs = [];
      allElements.forEach((el) => {
        Array.from(el.attributes).forEach((attr) => {
          if (
            attr.name.startsWith("data-") &&
            !foundDataAttrs.includes(attr.name)
          ) {
            foundDataAttrs.push(attr.name);
            console.log(`Found attribute: ${attr.name} = "${attr.value}"`);
          }
        });
      });

      console.log(
        "\nFull item HTML (first 3000 chars):",
        item.innerHTML.substring(0, 3000),
      );
    }

    // Add type to unique set
    if (type) uniqueTypes.add(type);

    // Add all regions to unique set
    regions.forEach((region) => {
      if (region) uniqueTypes.add(region);
    });

    // Add all countries to unique set
    countries.forEach((country) => {
      if (country) uniqueCountries.add(country);
    });

    // Add city to unique set
    if (city) uniqueCities.add(city);

    serviceElements.forEach((serviceEl) => {
      const service = serviceEl.textContent?.trim();
      if (service) uniqueServices.add(service);
    });

    // Build country to cities mapping (for all countries in this item)
    if (city && countries.length > 0) {
      countries.forEach((country) => {
        if (country) {
          if (!filterState.countryToCities[country]) {
            filterState.countryToCities[country] = new Set();
          }
          filterState.countryToCities[country].add(city);
        }
      });
    }

    // Store from/to data directly on the item element for faster filtering
    // Store as JSON array to support multiple values (from = airports/ports or region list on cruises)
    item.dataset.filterFrom = JSON.stringify(effectiveFromLocations);
    item.dataset.filterTo = JSON.stringify(toLocations);

    // Store item name for reservation overlap filtering (must match [reservation="name"] in .reservations-list)
    const nameEl =
      item.querySelector('[data="name"]') ||
      item.querySelector('[reservation="name"]') ||
      item.querySelector(
        ".residence--card-title, .card-title, [data-filter-name]",
      ) ||
      item.querySelector("h1, h2, h3");
    const itemName = nameEl?.textContent?.trim();
    if (itemName) {
      item.dataset.filterName = itemName;
    }

    if (category) uniqueCategories.add(category);
    if (line) uniqueLines.add(line);

    // Add all from locations to unique set
    effectiveFromLocations.forEach((fromLoc) => {
      if (fromLoc) uniqueFroms.add(fromLoc);
    });

    // Add all to locations to unique set
    toLocations.forEach((toLoc) => {
      if (toLoc) uniqueTos.add(toLoc);
    });

    // Build from-to mapping (from -> available tos)
    // Each from can have multiple tos
    fromLocations.forEach((fromLoc) => {
      toLocations.forEach((toLoc) => {
        if (fromLoc && toLoc) {
          if (!filterState.fromToMapping[fromLoc]) {
            filterState.fromToMapping[fromLoc] = new Set();
          }
          filterState.fromToMapping[fromLoc].add(toLoc);

          // Build to-from mapping (to -> available froms)
          if (!filterState.toFromMapping[toLoc]) {
            filterState.toFromMapping[toLoc] = new Set();
          }
          filterState.toFromMapping[toLoc].add(fromLoc);
        }
      });
    });

    // Build region-to-from mapping (region -> available from locations)
    regions.forEach((region) => {
      effectiveFromLocations.forEach((fromLoc) => {
        if (region && fromLoc) {
          if (!filterState.regionToFromMapping[region]) {
            filterState.regionToFromMapping[region] = new Set();
          }
          filterState.regionToFromMapping[region].add(fromLoc);
        }
      });
    });
  });

  console.log("Unique types:", Array.from(uniqueTypes));
  console.log("Unique countries:", Array.from(uniqueCountries));
  console.log("Unique cities:", Array.from(uniqueCities));
  console.log("Unique services:", Array.from(uniqueServices));
  console.log("Unique from locations:", Array.from(uniqueFroms));
  console.log("Unique to locations:", Array.from(uniqueTos));
  console.log("Unique categories:", Array.from(uniqueCategories));
  console.log("Unique lines:", Array.from(uniqueLines));
  console.log("Country to cities mapping:", filterState.countryToCities);
  console.log("From-To mapping:", filterState.fromToMapping);
  console.log("To-From mapping:", filterState.toFromMapping);
  console.log("Price range found:", minPrice, "to", maxPrice);

  // Store price range in filter state
  if (minPrice !== Infinity && maxPrice !== -Infinity) {
    filterState.actualMinPrice = Math.floor(minPrice);
    filterState.actualMaxPrice = Math.ceil(maxPrice);
    filterState.priceMin = filterState.actualMinPrice;
    filterState.priceMax = filterState.actualMaxPrice;
  }

  console.log("\n=== POPULATING DROPDOWNS ===");

  // Store complete from/to locations for reset functionality
  filterState.allFromLocations = Array.from(uniqueFroms);
  filterState.allToLocations = Array.from(uniqueTos);

  // Populate each dropdown (only if it exists on the page)
  if (document.querySelector('.filter--dropdown[data-filter="type"]')) {
    console.log(
      "Found TYPE dropdown, populating with:",
      Array.from(uniqueTypes),
    );
    populateDropdown("type", Array.from(uniqueTypes));
  }
  if (document.querySelector('.filter--dropdown[data-filter="region"]')) {
    // Region is like type but different name
    console.log(
      "Found REGION dropdown, populating with:",
      Array.from(uniqueTypes),
    );
    populateDropdown("region", Array.from(uniqueTypes));
  }
  if (document.querySelector('.filter--dropdown[data-filter="country"]')) {
    console.log(
      "Found COUNTRY dropdown, populating with:",
      Array.from(uniqueCountries),
    );
    populateDropdown("country", Array.from(uniqueCountries));
  }
  if (document.querySelector('.filter--dropdown[data-filter="city"]')) {
    console.log(
      "Found CITY dropdown, populating with:",
      Array.from(uniqueCities),
    );
    populateDropdown("city", Array.from(uniqueCities));
  }
  if (document.querySelector('.filter--dropdown[data-filter="filters"]')) {
    console.log(
      "Found FILTERS dropdown, populating with:",
      Array.from(uniqueServices),
    );
    populateDropdown("filters", Array.from(uniqueServices), true); // Multiple selection
  }
  if (document.querySelector('.filter--dropdown[data-filter="category"]')) {
    console.log(
      "Found CATEGORY dropdown, populating with:",
      Array.from(uniqueCategories),
    );
    populateDropdown("category", Array.from(uniqueCategories));
  }
  if (document.querySelector('.filter--dropdown[data-filter="line"]')) {
    console.log(
      "Found LINE dropdown, populating with:",
      Array.from(uniqueLines),
    );
    populateDropdown("line", Array.from(uniqueLines));
  }
  if (document.querySelector('.filter--dropdown[data-filter="from"]')) {
    console.log(
      "Found FROM dropdown, populating with:",
      Array.from(uniqueFroms),
    );
    populateDropdown("from", Array.from(uniqueFroms));
  }
  if (document.querySelector('.filter--dropdown[data-filter="to"]')) {
    console.log("Found TO dropdown, populating with:", Array.from(uniqueTos));
    populateDropdown("to", Array.from(uniqueTos));
  }

  // Initialize dropdown behaviors
  initializeDropdowns();

  // Initialize reset button (if it exists)
  if (
    document.querySelector('[data-wf--slot-item-button--variant="reset"]') ||
    document.querySelector(".btn.is--reset")
  ) {
    initializeResetButton();
  } else {
    console.log("Reset button not found on this page, skipping initialization");
  }

  // Initialize date pickers (if inputs exist)
  if (document.querySelector('input[name="checkin"]')) {
    initializeDatePickers();
  } else {
    console.log(
      "Date picker inputs not found on this page, skipping initialization",
    );
  }

  // Initialize guest counter (if inputs exist)
  if (document.querySelector('input[name="guests"]')) {
    initializeGuestCounter();
  } else {
    console.log(
      "Guest counter not found on this page, skipping initialization",
    );
  }

  // Initialize children counter (if inputs exist)
  if (document.querySelector('input[name="children"]')) {
    initializeChildrenCounter();
  } else {
    console.log(
      "Children counter not found on this page, skipping initialization",
    );
  }

  // Initialize luggage counter (if inputs exist)
  if (document.querySelector('input[name="luggages"]')) {
    initializeLuggageCounter();
  } else {
    console.log(
      "Luggage counter not found on this page, skipping initialization",
    );
  }

  // Initialize price range slider (if it exists)
  if (document.querySelector(".filter--price-range-parent")) {
    initializePriceRangeSlider();
  } else {
    console.log(
      "Price range slider not found on this page, skipping initialization",
    );
  }

  // Show prices in the selected currency on load (from localStorage)
  if (document.querySelector('.price--item, [data="price"]')) {
    updateAllPrices();
  }

  // Initialize property link parameter passing
  initializePropertyLinks();

  // Initialize pagination
  initializePagination();

  // Apply URL parameters if present
  applyURLParameters();

  // Set up initial pagination with all items (only if more than 18 items)
  setTimeout(() => {
    paginationState.visibleItems = Array.from(filterState.allItems);
    paginationState.totalPages = Math.ceil(
      paginationState.visibleItems.length / paginationState.itemsPerPage,
    );

    console.log(
      `Initial pagination setup: ${paginationState.visibleItems.length} items total`,
    );

    // Only apply pagination if there are more than 18 items
    if (paginationState.visibleItems.length > paginationState.itemsPerPage) {
      console.log("Applying pagination - more than 18 items");
      renderPaginatedItems();
      renderPaginationNumbers();
    } else {
      console.log("NOT applying pagination - 18 or fewer items, showing all");
      // Make sure ALL items are visible
      paginationState.visibleItems.forEach((item) => {
        item.style.display = "";
        item.style.opacity = "1";
      });
      // Hide pagination container if not needed
      const paginationContainer = document.querySelector(
        ".container--1344.is--pagination",
      );
      if (paginationContainer) {
        paginationContainer.style.display = "none";
      }
    }
  }, 200);

  console.log("Filter system initialized!");
}

// --------------------- Pass Filters to Property Pages --------------------- //
function initializePropertyLinks() {
  console.log("Initializing property link parameter passing...");

  // Get all property links
  const propertyLinks = document.querySelectorAll(
    '.residence--card-link, .collection-item a[href*="/property/"]',
  );

  console.log(`Found ${propertyLinks.length} property links`);

  propertyLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      // Get current filter values
      const checkinValue =
        filterState.checkin ||
        document.querySelector('input[name="checkin"]')?.value;
      const checkoutValue =
        filterState.checkout ||
        document.querySelector('input[name="checkout"]')?.value;
      const departureValue = document.querySelector(
        'input[name="departure"]',
      )?.value;
      const timeValue = document.querySelector('input[name="time"]')?.value;
      const guestsValue =
        filterState.guests ||
        document.querySelector('input[name="guests"]')?.value;
      const childrenValue =
        filterState.children ||
        document.querySelector('input[name="children"]')?.value;
      const luggagesValue =
        filterState.luggages ||
        document.querySelector('input[name="luggages"]')?.value;
      const fromValue = filterState.from;
      const toValue = filterState.to;

      // Only add parameters if we have values
      if (
        checkinValue ||
        checkoutValue ||
        departureValue ||
        timeValue ||
        guestsValue ||
        childrenValue ||
        luggagesValue ||
        fromValue ||
        toValue
      ) {
        const url = new URL(link.href, window.location.origin);

        if (checkinValue) {
          url.searchParams.set("checkin", checkinValue);
        }
        if (checkoutValue) {
          url.searchParams.set("checkout", checkoutValue);
        }
        if (departureValue) {
          url.searchParams.set("departure", departureValue);
        }
        if (timeValue) {
          url.searchParams.set("time", timeValue);
        }
        if (guestsValue) {
          url.searchParams.set("guests", guestsValue);
        }
        if (childrenValue) {
          url.searchParams.set("children", childrenValue);
        }
        if (luggagesValue) {
          url.searchParams.set("luggages", luggagesValue);
        }
        if (fromValue) {
          url.searchParams.set("from", fromValue);
        }
        if (toValue) {
          url.searchParams.set("to", toValue);
        }

        console.log("Navigating to property with params:", url.toString());

        // Update the link href
        link.href = url.toString();
      }
    });
  });

  console.log("Property links initialized!");
}

// --------------------- URL Parameters Support --------------------- //
function applyURLParameters() {
  console.log("Checking for URL parameters...");

  const urlParams = new URLSearchParams(window.location.search);
  let filtersApplied = false;

  // Check for type/region parameter
  const typeParam = urlParams.get("type") || urlParams.get("region");
  if (typeParam) {
    console.log(`URL parameter found - type/region: ${typeParam}`);
    filterState.type = typeParam;
    filterState.region = typeParam;

    // Update dropdown UI
    const typeDropdown =
      document.querySelector('.filter--dropdown[data-filter="type"]') ||
      document.querySelector('.filter--dropdown[data-filter="region"]');
    if (typeDropdown) {
      const trigger = typeDropdown.querySelector(".filter--dropdown-trigger");
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = typeParam;

      // Mark the option as selected
      const selectedOption = typeDropdown.querySelector(
        `[data-value="${typeParam}"]`,
      );
      if (selectedOption) {
        selectedOption.classList.add("is--selected");
      }
    }
    filtersApplied = true;
  }

  // Check for country parameter
  const countryParam = urlParams.get("country");
  if (countryParam) {
    console.log(`URL parameter found - country: ${countryParam}`);
    filterState.country = countryParam;

    // Update dropdown UI
    const countryDropdown = document.querySelector(
      '.filter--dropdown[data-filter="country"]',
    );
    if (countryDropdown) {
      const trigger = countryDropdown.querySelector(
        ".filter--dropdown-trigger",
      );
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = countryParam;

      // Mark the option as selected
      const selectedOption = countryDropdown.querySelector(
        `[data-value="${countryParam}"]`,
      );
      if (selectedOption) {
        selectedOption.classList.add("is--selected");
      }

      // Update city options for this country
      updateCityOptions(countryParam);
    }
    filtersApplied = true;
  }

  // Check for city parameter
  const cityParam = urlParams.get("city");
  if (cityParam) {
    console.log(`URL parameter found - city: ${cityParam}`);
    filterState.city = cityParam;

    // Update dropdown UI
    const cityDropdown = document.querySelector(
      '.filter--dropdown[data-filter="city"]',
    );
    if (cityDropdown) {
      const trigger = cityDropdown.querySelector(".filter--dropdown-trigger");
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = cityParam;

      // Mark the option as selected
      const selectedOption = cityDropdown.querySelector(
        `[data-value="${cityParam}"]`,
      );
      if (selectedOption) {
        selectedOption.classList.add("is--selected");
      }
    }
    filtersApplied = true;
  }

  // Check for filters (services) parameter - can be comma-separated
  const filtersParam = urlParams.get("filters");
  if (filtersParam) {
    const services = filtersParam.split(",").map((s) => s.trim());
    console.log(`URL parameter found - filters: ${services}`);
    filterState.services = services;

    // Update dropdown UI
    const filtersDropdown = document.querySelector(
      '.filter--dropdown[data-filter="filters"]',
    );
    if (filtersDropdown) {
      services.forEach((service) => {
        const optionItem = filtersDropdown.querySelector(
          `[data-value="${service}"]`,
        );
        if (optionItem) {
          optionItem.classList.add("is--selected");
          const checkbox = optionItem.querySelector(".filter--checkbox");
          if (checkbox) {
            checkbox.classList.add("is--selected");
          }
        }
      });

      // Update trigger text
      const trigger = filtersDropdown.querySelector(
        ".filter--dropdown-trigger",
      );
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = `Filters (${services.length})`;
    }
    filtersApplied = true;
  }

  // Check for category parameter (e.g. cruises)
  const categoryParam = urlParams.get("category");
  if (categoryParam) {
    console.log(`URL parameter found - category: ${categoryParam}`);
    filterState.category = categoryParam;
    const categoryDropdown = document.querySelector(
      '.filter--dropdown[data-filter="category"]',
    );
    if (categoryDropdown) {
      const trigger = categoryDropdown.querySelector(
        ".filter--dropdown-trigger",
      );
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = categoryParam;
      const selectedOption = categoryDropdown.querySelector(
        `[data-value="${categoryParam}"]`,
      );
      if (selectedOption) selectedOption.classList.add("is--selected");
    }
    filtersApplied = true;
  }

  // Check for line parameter (cruise line / brand)
  const lineParam = urlParams.get("line");
  if (lineParam) {
    console.log(`URL parameter found - line: ${lineParam}`);
    filterState.line = lineParam;
    const lineDropdown = document.querySelector(
      '.filter--dropdown[data-filter="line"]',
    );
    if (lineDropdown) {
      const trigger = lineDropdown.querySelector(".filter--dropdown-trigger");
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = lineParam;
      const selectedOption = lineDropdown.querySelector(
        `[data-value="${lineParam}"]`,
      );
      if (selectedOption) selectedOption.classList.add("is--selected");
    }
    filtersApplied = true;
  }

  // Check for guests parameter
  const guestsParam = urlParams.get("guests");
  if (guestsParam) {
    console.log(`URL parameter found - guests: ${guestsParam}`);
    filterState.guests = parseInt(guestsParam);

    const guestsInput = document.querySelector('input[name="guests"]');
    if (guestsInput) {
      guestsInput.value = guestsParam;
    }
    filtersApplied = true;
  }

  // Check for children parameter
  const childrenParam = urlParams.get("children");
  if (childrenParam) {
    console.log(`URL parameter found - children: ${childrenParam}`);
    filterState.children = parseInt(childrenParam);

    const childrenInput = document.querySelector('input[name="children"]');
    if (childrenInput) {
      childrenInput.value = childrenParam;
    }
    filtersApplied = true;
  }

  // Check for checkin/checkout parameters
  const checkinParam = urlParams.get("checkin");
  const checkoutParam = urlParams.get("checkout");
  if (checkinParam && checkoutParam) {
    console.log(
      `URL parameters found - checkin: ${checkinParam}, checkout: ${checkoutParam}`,
    );
    filterState.checkin = checkinParam;
    filterState.checkout = checkoutParam;

    const checkinInput = document.querySelector('input[name="checkin"]');
    const checkoutInput = document.querySelector('input[name="checkout"]');
    if (checkinInput) checkinInput.value = checkinParam;
    if (checkoutInput) checkoutInput.value = checkoutParam;

    // Update flatpickr if it exists
    if (checkinInput && checkinInput._flatpickr) {
      checkinInput._flatpickr.setDate([checkinParam, checkoutParam]);
    }
    filtersApplied = true;
  }

  // Check for from parameter
  const fromParam = urlParams.get("from");
  if (fromParam) {
    console.log(`URL parameter found - from: ${fromParam}`);
    filterState.from = fromParam;

    const fromDropdown = document.querySelector(
      '.filter--dropdown[data-filter="from"]',
    );
    if (fromDropdown) {
      const trigger = fromDropdown.querySelector(".filter--dropdown-trigger");
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = fromParam;

      const selectedOption = fromDropdown.querySelector(
        `[data-value="${fromParam}"]`,
      );
      if (selectedOption) {
        selectedOption.classList.add("is--selected");
      }

      // Update "to" options
      updateToOptions(fromParam);
    }
    filtersApplied = true;
  }

  // Check for to parameter
  const toParam = urlParams.get("to");
  if (toParam) {
    console.log(`URL parameter found - to: ${toParam}`);
    filterState.to = toParam;

    const toDropdown = document.querySelector(
      '.filter--dropdown[data-filter="to"]',
    );
    if (toDropdown) {
      const trigger = toDropdown.querySelector(".filter--dropdown-trigger");
      const triggerText = trigger.querySelector("div") || trigger;
      triggerText.textContent = toParam;

      const selectedOption = toDropdown.querySelector(
        `[data-value="${toParam}"]`,
      );
      if (selectedOption) {
        selectedOption.classList.add("is--selected");
      }
    }
    filtersApplied = true;
  }

  // If any filters were applied from URL, trigger filter application
  if (filtersApplied) {
    console.log("Applying filters from URL parameters...");
    setTimeout(() => {
      applyFilters();
    }, 300); // Give dropdowns time to populate
  } else {
    console.log("No URL parameters found");
  }
}

// --------------------- Populate Dropdown Options --------------------- //
function populateDropdown(filterType, options, isMultiple = false) {
  console.log(`Populating dropdown for: ${filterType}`, options);

  // Find the dropdown with matching data-filter attribute
  let dropdown = document.querySelector(
    `.filter--dropdown[data-filter="${filterType}"]`,
  );

  // Fallback to data attribute
  if (!dropdown) {
    dropdown = document.querySelector(
      `.filter--dropdown[data="${filterType}"]`,
    );
  }

  if (!dropdown) {
    console.log(`Dropdown not found for: ${filterType}`);
    console.log(
      "Available dropdowns:",
      document.querySelectorAll(".filter--dropdown"),
    );
    return;
  }

  console.log(`Dropdown found for ${filterType}:`, dropdown);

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

    if (isMultiple) {
      // Add checkbox styling for multiple selection
      optionDiv.classList.add("is--checkbox");

      // Create checkbox structure
      const checkboxDiv = document.createElement("div");
      checkboxDiv.className = "filter--checkbox";

      const textDiv = document.createElement("div");
      textDiv.textContent = option;

      optionDiv.appendChild(checkboxDiv);
      optionDiv.appendChild(textDiv);
    } else {
      // Simple text for single selection
      optionDiv.textContent = option;
    }

    // Add click handler
    optionDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      console.log(`Option clicked: ${option} in ${filterType}`);
      handleOptionSelect(filterType, option, dropdown, isMultiple);
    });

    listInner.appendChild(optionDiv);
  });

  console.log(
    `Populated ${sortedOptions.length} options for ${filterType} with click handlers`,
  );
}

// --------------------- Dropdown Toggle Behavior --------------------- //
function initializeDropdowns() {
  console.log("Initializing dropdown behaviors...");

  const dropdowns = document.querySelectorAll(".filter--dropdown");

  dropdowns.forEach((dropdown) => {
    const trigger = dropdown.querySelector(".filter--dropdown-trigger");
    const list = dropdown.querySelector(".filter--dropdown-list");

    if (!trigger || !list) {
      console.log("Dropdown missing trigger or list");
      return;
    }

    // Set initial state
    list.style.display = "none";
    list.style.height = "0";
    list.style.overflow = "hidden";
    list.style.pointerEvents = "auto"; // Always allow pointer events

    // Click on trigger toggles dropdown
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleDropdown(dropdown);
    });
  });

  // Click outside closes all dropdowns
  document.addEventListener("click", (e) => {
    // Check if click is outside any dropdown
    if (!e.target.closest(".filter--dropdown")) {
      closeAllDropdowns();
    }
  });

  console.log(`Initialized ${dropdowns.length} dropdowns`);
}

// Toggle dropdown open/close
function toggleDropdown(dropdown) {
  const list = dropdown.querySelector(".filter--dropdown-list");
  const isOpen = dropdown.classList.contains("is--open");

  console.log("Toggle dropdown, currently open:", isOpen);

  // Close all other dropdowns first
  closeAllDropdowns();

  if (isOpen) {
    // Close this dropdown
    closeDropdown(dropdown);
  } else {
    // Open this dropdown
    openDropdown(dropdown);
  }
}

// Open dropdown with animation
function openDropdown(dropdown) {
  const list = dropdown.querySelector(".filter--dropdown-list");
  const icon = dropdown.querySelector(".filter--dropdown-trigger-icon");

  console.log("Opening dropdown, list found:", list);

  // Mark as open
  dropdown.classList.add("is--open");

  // Rotate icon
  if (icon) {
    icon.style.transition = "transform 0.2s ease-in-out";
    icon.style.transform = "rotate(180deg)";
  }

  // Display flex first
  list.style.display = "flex";
  list.style.overflow = "visible"; // Allow content to be clickable
  list.style.pointerEvents = "auto"; // Ensure clicks work

  // Get auto height
  list.style.height = "auto";
  const autoHeight = list.scrollHeight;
  list.style.height = "0";

  console.log("List auto height:", autoHeight);

  // Force reflow
  list.offsetHeight;

  // Animate to auto height (faster: 200ms)
  setTimeout(() => {
    list.style.transition = "height 0.2s ease-in-out";
    list.style.height = autoHeight + "px";
    list.style.overflow = "visible"; // Allow clicks during animation
  }, 10);

  // Set to auto after animation
  setTimeout(() => {
    list.style.height = "auto";
    list.style.overflow = "visible";
  }, 210);
}

// Close dropdown with animation
function closeDropdown(dropdown) {
  const list = dropdown.querySelector(".filter--dropdown-list");
  const icon = dropdown.querySelector(".filter--dropdown-trigger-icon");

  // Rotate icon back
  if (icon) {
    icon.style.transition = "transform 0.2s ease-in-out";
    icon.style.transform = "rotate(0deg)";
  }

  // Get current height
  const currentHeight = list.scrollHeight;
  list.style.height = currentHeight + "px";

  // Force reflow
  list.offsetHeight;

  // Animate to 0 (faster: 200ms)
  setTimeout(() => {
    list.style.transition = "height 0.2s ease-in-out";
    list.style.height = "0";
  }, 10);

  // Hide after animation
  setTimeout(() => {
    list.style.display = "none";
    dropdown.classList.remove("is--open");
  }, 210);
}

// Close all dropdowns
function closeAllDropdowns() {
  const openDropdowns = document.querySelectorAll(".filter--dropdown.is--open");
  openDropdowns.forEach((dropdown) => {
    closeDropdown(dropdown);
  });
}

// --------------------- Option Selection Handler --------------------- //
function handleOptionSelect(filterType, value, dropdown, isMultiple) {
  console.log(`Selected: ${filterType} = ${value}`);

  if (isMultiple) {
    // Handle multiple selection (for services/filters)
    handleMultipleSelection(filterType, value, dropdown);
  } else {
    // Handle single selection
    handleSingleSelection(filterType, value, dropdown);
  }
}

// Handle single selection (type, region, country, city)
function handleSingleSelection(filterType, value, dropdown) {
  // Update filter state
  filterState[filterType] = value;

  // Map 'region' to 'type' for backwards compatibility
  if (filterType === "region") {
    filterState.type = value;
  }

  // Update trigger text
  const trigger = dropdown.querySelector(".filter--dropdown-trigger");
  const triggerText = trigger.querySelector("div") || trigger;
  triggerText.textContent = value;

  // Special handling for country selection - update city options
  if (filterType === "country") {
    console.log(`Country selected: ${value}, updating city options...`);
    updateCityOptions(value);
    // Reset city selection when country changes
    filterState.city = null;
    const cityDropdown =
      document.querySelector('.filter--dropdown[data-filter="city"]') ||
      document.querySelector('.filter--dropdown[data="city"]');
    if (cityDropdown) {
      const cityTrigger = cityDropdown.querySelector(
        ".filter--dropdown-trigger",
      );
      const cityTriggerText = cityTrigger.querySelector("div") || cityTrigger;
      cityTriggerText.textContent = "City"; // Reset to default
      console.log("City dropdown reset to 'City'");
    }
  }

  // Special handling for region selection - update from options
  if (filterType === "region" || filterType === "type") {
    console.log(`Region selected: ${value}, updating from options...`);
    const currentFrom = filterState.from;
    updateFromOptionsForRegion(value);

    // Check if current "from" selection is still valid
    const fromDropdown =
      document.querySelector('.filter--dropdown[data-filter="from"]') ||
      document.querySelector('.filter--dropdown[data="from"]');
    if (fromDropdown && currentFrom) {
      const fromOptions = fromDropdown.querySelectorAll(
        ".filter--dropdown-list-item",
      );
      const isStillValid = Array.from(fromOptions).some(
        (option) => option.dataset.value === currentFrom,
      );

      if (!isStillValid) {
        // Reset from selection only if it's no longer valid
        filterState.from = null;
        const fromTrigger = fromDropdown.querySelector(
          ".filter--dropdown-trigger",
        );
        const fromTriggerText = fromTrigger.querySelector("div") || fromTrigger;
        fromTriggerText.textContent = "From";
        console.log(
          "From dropdown reset because selection is no longer valid for region",
        );
      }
    }
  }

  // Special handling for from selection - update to options
  if (filterType === "from") {
    console.log(`From selected: ${value}, updating to options...`);
    const currentTo = filterState.to;
    updateToOptions(value);

    // Check if current "to" selection is still valid
    const toDropdown =
      document.querySelector('.filter--dropdown[data-filter="to"]') ||
      document.querySelector('.filter--dropdown[data="to"]');
    if (toDropdown && currentTo) {
      const toOptions = toDropdown.querySelectorAll(
        ".filter--dropdown-list-item",
      );
      const isStillValid = Array.from(toOptions).some(
        (option) => option.dataset.value === currentTo,
      );

      if (!isStillValid) {
        // Reset to selection only if it's no longer valid
        filterState.to = null;
        const toTrigger = toDropdown.querySelector(".filter--dropdown-trigger");
        const toTriggerText = toTrigger.querySelector("div") || toTrigger;
        toTriggerText.textContent = "To";
        console.log("To dropdown reset because selection is no longer valid");
      }
    }
  }

  // Special handling for to selection - update from options
  if (filterType === "to") {
    console.log(`To selected: ${value}, updating from options...`);
    const currentFrom = filterState.from;
    updateFromOptions(value);

    // Check if current "from" selection is still valid
    const fromDropdown =
      document.querySelector('.filter--dropdown[data-filter="from"]') ||
      document.querySelector('.filter--dropdown[data="from"]');
    if (fromDropdown && currentFrom) {
      const fromOptions = fromDropdown.querySelectorAll(
        ".filter--dropdown-list-item",
      );
      const isStillValid = Array.from(fromOptions).some(
        (option) => option.dataset.value === currentFrom,
      );

      if (!isStillValid) {
        // Reset from selection only if it's no longer valid
        filterState.from = null;
        const fromTrigger = fromDropdown.querySelector(
          ".filter--dropdown-trigger",
        );
        const fromTriggerText = fromTrigger.querySelector("div") || fromTrigger;
        fromTriggerText.textContent = "From";
        console.log("From dropdown reset because selection is no longer valid");
      }
    }
  }

  // Remove selected class from all items in this dropdown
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

  // Apply filters
  applyFilters();
}

// Handle multiple selection (services/filters)
function handleMultipleSelection(filterType, value, dropdown) {
  // Toggle value in services array
  const index = filterState.services.indexOf(value);

  if (index > -1) {
    // Remove if already selected
    filterState.services.splice(index, 1);
  } else {
    // Add if not selected
    filterState.services.push(value);
  }

  console.log("Selected services:", filterState.services);

  // Update visual state of option and checkbox
  const optionItem = dropdown.querySelector(`[data-value="${value}"]`);
  if (optionItem) {
    optionItem.classList.toggle("is--selected");

    // Also toggle the checkbox visual state
    const checkbox = optionItem.querySelector(".filter--checkbox");
    if (checkbox) {
      checkbox.classList.toggle("is--selected");
    }
  }

  // Update trigger text with count
  const trigger = dropdown.querySelector(".filter--dropdown-trigger");
  const triggerText = trigger.querySelector("div") || trigger;

  if (filterState.services.length > 0) {
    triggerText.textContent = `Filters (${filterState.services.length})`;
  } else {
    triggerText.textContent = "Filters";
  }

  // Apply filters (don't close dropdown for multiple selection)
  applyFilters();
}

// Update city options based on selected country
function updateCityOptions(selectedCountry) {
  console.log(`Updating cities for country: ${selectedCountry}`);
  console.log("Country to cities mapping:", filterState.countryToCities);

  const cityDropdown =
    document.querySelector('.filter--dropdown[data-filter="city"]') ||
    document.querySelector('.filter--dropdown[data="city"]');
  if (!cityDropdown) {
    console.log("City dropdown not found!");
    return;
  }

  const listInner = cityDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) {
    console.log("City list inner not found!");
    return;
  }

  // Get cities for this country
  const citiesForCountry = filterState.countryToCities[selectedCountry];
  console.log(`Cities for ${selectedCountry}:`, citiesForCountry);

  if (citiesForCountry && citiesForCountry.size > 0) {
    // Populate with filtered cities
    const cityArray = Array.from(citiesForCountry);
    console.log(
      `Showing ${cityArray.length} cities for ${selectedCountry}:`,
      cityArray,
    );
    populateDropdown("city", cityArray, false);
  } else {
    // No cities for this country, show all cities
    console.log(`No cities found for ${selectedCountry}, showing all cities`);
    const allCities = new Set();
    Object.values(filterState.countryToCities).forEach((cities) => {
      cities.forEach((city) => allCities.add(city));
    });
    populateDropdown("city", Array.from(allCities), false);
  }
}

// Update to options based on selected from location
function updateToOptions(selectedFrom) {
  console.log(`Updating to locations for from: ${selectedFrom}`);
  console.log("From-To mapping:", filterState.fromToMapping);

  const toDropdown =
    document.querySelector('.filter--dropdown[data-filter="to"]') ||
    document.querySelector('.filter--dropdown[data="to"]');
  if (!toDropdown) {
    console.log("To dropdown not found!");
    return;
  }

  const listInner = toDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) {
    console.log("To list inner not found!");
    return;
  }

  // Get to locations that have the selected from location
  const tosForFrom = filterState.fromToMapping[selectedFrom];
  console.log(`To locations for ${selectedFrom}:`, tosForFrom);

  if (tosForFrom && tosForFrom.size > 0) {
    // Populate with filtered to locations (exclude the selected from)
    const toArray = Array.from(tosForFrom).filter((to) => to !== selectedFrom);
    console.log(
      `Showing ${toArray.length} to locations for ${selectedFrom}:`,
      toArray,
    );
    populateDropdown("to", toArray, false);
  } else {
    // No to locations for this from, show all to locations except selected from
    console.log(
      `No to locations found for ${selectedFrom}, showing all to locations`,
    );
    const allTos = new Set();
    Object.values(filterState.fromToMapping).forEach((tos) => {
      tos.forEach((to) => {
        if (to !== selectedFrom) {
          allTos.add(to);
        }
      });
    });
    populateDropdown("to", Array.from(allTos), false);
  }
}

// Update from options based on selected to location
function updateFromOptions(selectedTo) {
  console.log(`Updating from locations for to: ${selectedTo}`);
  console.log("To-From mapping:", filterState.toFromMapping);

  const fromDropdown =
    document.querySelector('.filter--dropdown[data-filter="from"]') ||
    document.querySelector('.filter--dropdown[data="from"]');
  if (!fromDropdown) {
    console.log("From dropdown not found!");
    return;
  }

  const listInner = fromDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) {
    console.log("From list inner not found!");
    return;
  }

  // Get from locations that have the selected to location
  const fromsForTo = filterState.toFromMapping[selectedTo];
  console.log(`From locations for ${selectedTo}:`, fromsForTo);

  if (fromsForTo && fromsForTo.size > 0) {
    // Populate with filtered from locations (exclude the selected to)
    const fromArray = Array.from(fromsForTo).filter(
      (from) => from !== selectedTo,
    );
    console.log(
      `Showing ${fromArray.length} from locations for ${selectedTo}:`,
      fromArray,
    );
    populateDropdown("from", fromArray, false);
  } else {
    // No from locations for this to, show all from locations except selected to
    console.log(
      `No from locations found for ${selectedTo}, showing all from locations`,
    );
    const allFroms = new Set();
    Object.values(filterState.toFromMapping).forEach((froms) => {
      froms.forEach((from) => {
        if (from !== selectedTo) {
          allFroms.add(from);
        }
      });
    });
    populateDropdown("from", Array.from(allFroms), false);
  }
}

// Update from options based on selected region
function updateFromOptionsForRegion(selectedRegion) {
  console.log(`Updating from locations for region: ${selectedRegion}`);
  console.log("Region-From mapping:", filterState.regionToFromMapping);

  const fromDropdown =
    document.querySelector('.filter--dropdown[data-filter="from"]') ||
    document.querySelector('.filter--dropdown[data="from"]');
  if (!fromDropdown) {
    console.log("From dropdown not found!");
    return;
  }

  const listInner = fromDropdown.querySelector(".filter--dropdown-list-inner");
  if (!listInner) {
    console.log("From list inner not found!");
    return;
  }

  // Get from locations for the selected region
  const fromsForRegion = filterState.regionToFromMapping[selectedRegion];
  console.log(`From locations for ${selectedRegion}:`, fromsForRegion);

  if (fromsForRegion && fromsForRegion.size > 0) {
    // Populate with filtered from locations for this region
    const fromArray = Array.from(fromsForRegion);
    console.log(
      `Showing ${fromArray.length} from locations for region ${selectedRegion}:`,
      fromArray,
    );
    populateDropdown("from", fromArray, false);
  } else {
    // No from locations for this region, show all from locations
    console.log(
      `No from locations found for region ${selectedRegion}, showing all from locations`,
    );
    populateDropdown("from", filterState.allFromLocations, false);
  }
}

// --------------------- Date Availability Checker --------------------- //
function checkDateAvailability(checkinStr, checkoutStr, dateRangesText) {
  // Parse the date ranges from text content
  // Expected format: "05/10 - 05/20" or multiple ranges separated by line breaks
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

  if (ranges.length === 0) {
    // No valid ranges found, assume available
    return true;
  }

  // Parse checkin and checkout dates (format: YYYY-MM-DD)
  const checkinDate = new Date(checkinStr);
  const checkoutDate = new Date(checkoutStr);

  // Get month and day from selected dates
  const checkinMonth = checkinDate.getMonth() + 1; // 1-12
  const checkinDay = checkinDate.getDate();
  const checkoutMonth = checkoutDate.getMonth() + 1;
  const checkoutDay = checkoutDate.getDate();

  console.log(
    `Checking availability for ${checkinMonth}/${checkinDay} - ${checkoutMonth}/${checkoutDay}`,
  );
  console.log("Available ranges:", ranges);

  // Check if the selected date range falls within ANY of the available ranges
  for (const range of ranges) {
    const startsInRange = isDateInRange(
      checkinMonth,
      checkinDay,
      range.startMonth,
      range.startDay,
      range.endMonth,
      range.endDay,
    );

    const endsInRange = isDateInRange(
      checkoutMonth,
      checkoutDay,
      range.startMonth,
      range.startDay,
      range.endMonth,
      range.endDay,
    );

    // Check if entire stay is within this range
    // Both checkin and checkout should be within the same range
    if (startsInRange && endsInRange) {
      // Additional check: make sure checkin is before or equal to checkout within the range
      const checkinCompare = checkinMonth * 100 + checkinDay;
      const checkoutCompare = checkoutMonth * 100 + checkoutDay;

      if (checkinCompare <= checkoutCompare) {
        console.log("Stay is fully within range:", range);
        return true;
      }
    }
  }

  console.log("Stay is not within any available range");
  return false;
}

// --------------------- Reservations list (block booked dates) --------------------- //
/** Parse .reservations-list into [{ name, checkin, checkout }]. Dates YYYY-MM-DD. */
function getReservationsFromList() {
  const list = document.querySelector(".reservations-list");
  if (!list) return [];
  const items = list.querySelectorAll(".w-dyn-item");
  const reservations = [];
  items.forEach((node) => {
    const nameEl = node.querySelector('[reservation="name"]');
    const checkinEl = node.querySelector('[reservation="checkin"]');
    const checkoutEl = node.querySelector('[reservation="checkout"]');
    const name = nameEl?.textContent?.trim();
    const checkin = checkinEl?.textContent?.trim();
    const checkout = checkoutEl?.textContent?.trim();
    if (name && checkin && checkout) {
      reservations.push({ name, checkin, checkout });
    }
  });
  return reservations;
}

/** True if selected range [selStart, selEnd] overlaps reservation [resStart, resEnd]. Dates as YYYY-MM-DD. */
function datesOverlap(selStart, selEnd, resStart, resEnd) {
  const a = new Date(selStart).getTime();
  const b = new Date(selEnd).getTime();
  const c = new Date(resStart).getTime();
  const d = new Date(resEnd).getTime();
  return a < d && b > c;
}

/** True if this item (by filterName) has any reservation overlapping the selected range. */
function itemHasOverlappingReservation(
  itemName,
  selectedCheckin,
  selectedCheckout,
  reservations,
) {
  if (
    !itemName ||
    !selectedCheckin ||
    !selectedCheckout ||
    !reservations.length
  )
    return false;
  const normalizedItemName = itemName.trim();
  return reservations.some(
    (r) =>
      r.name.trim() === normalizedItemName &&
      datesOverlap(selectedCheckin, selectedCheckout, r.checkin, r.checkout),
  );
}

// Helper function to check if a date (MM/DD) falls within a range
function isDateInRange(month, day, startMonth, startDay, endMonth, endDay) {
  const dateValue = month * 100 + day; // e.g., 05/10 = 510
  const startValue = startMonth * 100 + startDay;
  const endValue = endMonth * 100 + endDay;

  // Check if range wraps around year (e.g., 12/20 - 01/15)
  if (startValue > endValue) {
    // Range wraps around year
    return dateValue >= startValue || dateValue <= endValue;
  } else {
    // Normal range within same year
    return dateValue >= startValue && dateValue <= endValue;
  }
}

// --------------------- Apply Filters --------------------- //
function applyFilters() {
  console.log("Applying filters...", filterState);

  const items = filterState.allItems;

  // Step 1: Fade out ALL items first (faster: 150ms)
  items.forEach((item) => {
    item.style.transition = "opacity 0.15s ease-in-out";
    item.style.opacity = "0";
  });

  // Step 2: After fade out completes, determine which items to show and fade them in
  setTimeout(() => {
    let visibleCount = 0;
    const visibleItems = []; // Track visible items for pagination

    items.forEach((item) => {
      let shouldShow = true;

      // Filter by type or region - check if ANY match (support both data and class formats)
      if (filterState.type || filterState.region) {
        const filterValue = filterState.type || filterState.region;

        // Try both formats: data attributes and class-based selectors
        const itemType =
          item.querySelector('[data="type"]')?.textContent?.trim() ||
          item.querySelector(".type--name")?.textContent?.trim();

        // Get all regions - try both formats
        let itemRegionElements = item.querySelectorAll('[data="region"]');
        if (itemRegionElements.length === 0) {
          itemRegionElements = item.querySelectorAll(".region--name");
        }
        const itemRegions = Array.from(itemRegionElements).map((el) =>
          el.textContent?.trim(),
        );

        // Check if item has "WorldWide" or "Worldwide" (case-insensitive) - acts as wildcard
        const hasWorldwide = itemRegions.some(
          (region) => region && region.toLowerCase() === "worldwide",
        );

        // Check if filter value matches type or any region, OR if item is worldwide
        const hasMatch =
          hasWorldwide ||
          itemType === filterValue ||
          itemRegions.includes(filterValue);

        if (!hasMatch) {
          shouldShow = false;
        }
      }

      // Filter by category (e.g. cruises: Yacht, River, Ocean)
      if (filterState.category) {
        const itemCategory =
          item.querySelector('[data="category"]')?.textContent?.trim() ||
          item.querySelector(".category--name")?.textContent?.trim();
        if (itemCategory !== filterState.category) {
          shouldShow = false;
        }
      }

      // Filter by line / brand (e.g. cruise line)
      if (filterState.line) {
        const itemLine =
          item.querySelector('[data="line"]')?.textContent?.trim() ||
          item.querySelector(".line--name")?.textContent?.trim();
        if (itemLine !== filterState.line) {
          shouldShow = false;
        }
      }

      // Filter by country - check if ANY country matches (support both formats)
      if (filterState.country) {
        let itemCountryElements = item.querySelectorAll('[data="country"]');
        if (itemCountryElements.length === 0) {
          itemCountryElements = item.querySelectorAll(".country--name");
        }
        const itemCountries = Array.from(itemCountryElements).map((el) =>
          el.textContent?.trim(),
        );

        // Check if item has "WorldWide" or "Worldwide" (case-insensitive) - acts as wildcard
        const hasWorldwide = itemCountries.some(
          (country) => country && country.toLowerCase() === "worldwide",
        );

        // Check if any country matches OR if item is worldwide
        const hasMatch =
          hasWorldwide || itemCountries.includes(filterState.country);

        if (!hasMatch) {
          shouldShow = false;
        }
      }

      // Filter by city (support both formats)
      if (filterState.city) {
        const itemCity =
          item.querySelector('[data="city"]')?.textContent?.trim() ||
          item.querySelector(".city--name")?.textContent?.trim();
        if (itemCity !== filterState.city) {
          shouldShow = false;
        }
      }

      // Filter by services - must have ALL selected services (support both formats)
      if (filterState.services.length > 0) {
        const hiddenDiv = item.querySelector(".hidden");
        let itemServiceElements = hiddenDiv
          ? hiddenDiv.querySelectorAll('[data="service"]')
          : [];

        // If no services found with data attributes, try class-based selectors
        if (itemServiceElements.length === 0) {
          itemServiceElements = item.querySelectorAll(
            ".service--name, .filter--name",
          );
        }

        const itemServices = Array.from(itemServiceElements).map((el) =>
          el.textContent?.trim(),
        );

        const hasAllServices = filterState.services.every((service) =>
          itemServices.includes(service),
        );

        if (!hasAllServices) {
          shouldShow = false;
        }
      }

      // Filter by guests (with children consideration) - support both formats
      if (filterState.guests || filterState.children) {
        const itemGuestsElement =
          item.querySelector('[data="guests"]') ||
          item.querySelector(".guests--number");
        const itemGuests = itemGuestsElement?.textContent?.trim();
        const itemGuestsNum = parseInt(itemGuests);

        if (filterState.children) {
          // If children filter exists, total of guests + children should be <= item guests
          const filterGuestsNum = parseInt(filterState.guests) || 0;
          const filterChildrenNum = parseInt(filterState.children) || 0;
          const totalPeople = filterGuestsNum + filterChildrenNum;

          if (itemGuestsNum < totalPeople) {
            shouldShow = false;
          }
        } else if (filterState.guests) {
          // Only guests filter, check if item can accommodate
          const filterGuestsNum = parseInt(filterState.guests);

          if (itemGuestsNum < filterGuestsNum) {
            shouldShow = false;
          }
        }
      }

      // Filter by luggages
      if (filterState.luggages) {
        const itemLuggagesElement = item.querySelector('[data="luggages"]');
        const itemLuggages = itemLuggagesElement?.textContent?.trim();
        const itemLuggagesNum = parseInt(itemLuggages);
        const filterLuggagesNum = parseInt(filterState.luggages);

        if (itemLuggagesNum < filterLuggagesNum) {
          shouldShow = false;
        }
      }

      // Filter by from location - check if ANY from location matches
      if (filterState.from) {
        // Parse stored JSON array of from locations (or region names on cruises)
        const itemFroms = JSON.parse(item.dataset.filterFrom || "[]");

        let itemRegionElements = item.querySelectorAll('[data="region"]');
        if (itemRegionElements.length === 0) {
          itemRegionElements = item.querySelectorAll(".region--name");
        }
        const itemRegions = Array.from(itemRegionElements).map((el) =>
          el.textContent?.trim(),
        );
        const hasWorldwide = itemRegions.some(
          (region) => region && region.toLowerCase() === "worldwide",
        );

        // Debug logging (first item only)
        if (item === items[0]) {
          console.log(
            `From filter - Looking for: "${filterState.from}", Item has:`,
            itemFroms,
          );
        }

        // Worldwide sails anywhere — treat as matching any departure filter
        const hasMatch = hasWorldwide || itemFroms.includes(filterState.from);

        if (!hasMatch) {
          shouldShow = false;
        }
      }

      // Filter by to location - check if ANY to location matches
      if (filterState.to) {
        // Parse stored JSON array of to locations
        const itemTos = JSON.parse(item.dataset.filterTo || "[]");

        // Debug logging (first item only)
        if (item === items[0]) {
          console.log(
            `To filter - Looking for: "${filterState.to}", Item has:`,
            itemTos,
          );
        }

        // Check if the filter value matches ANY of the item's to locations
        const hasMatch = itemTos.includes(filterState.to);

        if (!hasMatch) {
          shouldShow = false;
        }
      }

      // Filter by dates (check availability against richtext--dates)
      if (filterState.checkin && filterState.checkout) {
        const richtextDates = item.querySelector(".richtext--dates");

        if (richtextDates) {
          // Item has specific availability windows
          const dateRangesText = richtextDates.textContent || "";

          // Check if the selected dates fall within any of the availability windows
          const isAvailable = checkDateAvailability(
            filterState.checkin,
            filterState.checkout,
            dateRangesText,
          );

          if (!isAvailable) {
            shouldShow = false;
          }
        }

        // Hide items that have an existing reservation overlapping the selected dates
        const reservations = getReservationsFromList();
        const itemName = item.dataset.filterName;
        if (
          itemName &&
          itemHasOverlappingReservation(
            itemName,
            filterState.checkin,
            filterState.checkout,
            reservations,
          )
        ) {
          shouldShow = false;
        }
      }

      // Filter by price range
      if (item.dataset.filterPrice) {
        const itemPrice = parseFloat(item.dataset.filterPrice);
        if (
          itemPrice < filterState.priceMin ||
          itemPrice > filterState.priceMax
        ) {
          shouldShow = false;
        }
      }

      // Add to visible items array if it should be shown
      if (shouldShow) {
        visibleItems.push(item);
        visibleCount++;
      }
    });

    console.log(
      `Filters applied! Showing ${visibleCount} of ${items.length} items`,
    );

    // Update pagination with newly filtered items
    paginationState.visibleItems = visibleItems;
    paginationState.totalPages = Math.ceil(
      visibleItems.length / paginationState.itemsPerPage,
    );
    paginationState.currentPage = 1; // Reset to page 1

    console.log(`After filtering: ${visibleItems.length} visible items`);

    // Only render pagination if there are more than 18 items
    if (visibleItems.length > paginationState.itemsPerPage) {
      console.log("Applying pagination after filters");
      renderPaginatedItems();
      renderPaginationNumbers();
    } else {
      console.log("NOT applying pagination after filters - showing all items");
      // If 18 or fewer items, show them all without pagination
      // First hide all items
      filterState.allItems.forEach((item) => {
        item.style.display = "none";
        item.style.opacity = "0";
      });

      // Then show only visible items
      visibleItems.forEach((item) => {
        item.style.display = "";
        item.style.transition = "opacity 0.15s ease-in-out";
        item.style.opacity = "0";
        setTimeout(() => {
          item.style.opacity = "1";
        }, 10);
      });

      // Hide pagination container
      const paginationContainer = document.querySelector(
        ".container--1344.is--pagination",
      );
      if (paginationContainer) {
        paginationContainer.style.display = "none";
      }
    }
  }, 150); // Wait for fade out to complete
}

// Show item with fade-in animation
function showItem(item) {
  // Fade in
  item.style.transition = "opacity 0.3s ease-in-out";
  item.style.opacity = "0";
  item.style.display = "";

  setTimeout(() => {
    item.style.opacity = "1";
  }, 10);
}

// Hide item with fade-out animation
function hideItem(item) {
  // Fade out
  item.style.transition = "opacity 0.3s ease-in-out";
  item.style.opacity = "0";

  setTimeout(() => {
    item.style.display = "none";
  }, 300);
}

// --------------------- Reset Filters --------------------- //
function initializeResetButton() {
  // Try multiple selectors for reset button
  const resetBtn =
    document.querySelector(
      '[data-wf--slot-item-button--variant="reset"] .btn',
    ) ||
    document.querySelector(".btn.is--reset") ||
    document.querySelector(".btn[data-reset]") ||
    document.querySelector(".div-block-12 .btn") ||
    document.querySelector(".reset-btn");

  if (!resetBtn) {
    console.log("Reset button not found");
    console.log("Available buttons:", document.querySelectorAll(".btn"));
    return;
  }

  console.log("Reset button found:", resetBtn);

  resetBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    console.log("Reset button clicked!");
    resetAllFilters();
  });

  console.log("Reset button initialized");
}

function resetAllFilters() {
  console.log("Resetting all filters...");

  // Clear filter state
  filterState.type = null;
  filterState.region = null;
  filterState.category = null;
  filterState.line = null;
  filterState.country = null;
  filterState.city = null;
  filterState.services = [];
  filterState.checkin = null;
  filterState.checkout = null;
  filterState.guests = null;
  filterState.children = null;
  filterState.luggages = null;
  filterState.from = null;
  filterState.to = null;

  // Reset all dropdown triggers
  const dropdowns = document.querySelectorAll(".filter--dropdown");
  dropdowns.forEach((dropdown) => {
    const filterType =
      dropdown.getAttribute("data-filter") || dropdown.getAttribute("data");
    const trigger = dropdown.querySelector(".filter--dropdown-trigger");
    const triggerText = trigger.querySelector("div") || trigger;
    const icon = dropdown.querySelector(".filter--dropdown-trigger-icon");

    // Reset text based on filter type
    const defaultTexts = {
      type: "Type",
      region: "Region",
      category: "category",
      line: "Cruise line",
      country: "Country",
      city: "City",
      filters: "Filters",
      from: "From",
      to: "To",
    };

    triggerText.textContent = defaultTexts[filterType] || "Select";

    // Reset icon rotation
    if (icon) {
      icon.style.transform = "rotate(0deg)";
    }

    // Close dropdown if open
    if (dropdown.classList.contains("is--open")) {
      closeDropdown(dropdown);
    }

    // Remove selected class from all items and checkboxes
    dropdown.querySelectorAll(".filter--dropdown-list-item").forEach((item) => {
      item.classList.remove("is--selected");
      const checkbox = item.querySelector(".filter--checkbox");
      if (checkbox) {
        checkbox.classList.remove("is--selected");
      }
    });
  });

  // Reset date inputs
  const checkinInput = document.querySelector('input[name="checkin"]');
  const checkoutInput = document.querySelector('input[name="checkout"]');
  if (checkinInput) {
    checkinInput.value = "";
    // Clear flatpickr if it exists
    if (checkinInput._flatpickr) {
      checkinInput._flatpickr.clear();
    }
  }
  if (checkoutInput) checkoutInput.value = "";

  // Reset guests input
  const guestsInput = document.querySelector('input[name="guests"]');
  if (guestsInput) {
    guestsInput.value = "1";
    filterState.guests = null; // Reset guest filter
  }

  // Reset children input
  const childrenInput = document.querySelector('input[name="children"]');
  if (childrenInput) {
    childrenInput.value = "0";
    filterState.children = null; // Reset children filter
  }

  // Reset luggages input
  const luggagesInput = document.querySelector('input[name="luggages"]');
  if (luggagesInput) {
    luggagesInput.value = "0";
    filterState.luggages = null; // Reset luggages filter
  }

  // Reset price range slider
  const minThumb = document.querySelector(".filter--price-range-thumb.is--min");
  const maxThumb = document.querySelector(".filter--price-range-thumb.is--max");
  const activeTrack = document.querySelector(".filter--price-range-active");
  const minDisplay = document.querySelector(".price-min-display");
  const maxDisplay = document.querySelector(".price-max-display");

  if (minThumb && maxThumb && activeTrack) {
    filterState.priceMin = filterState.actualMinPrice;
    filterState.priceMax = filterState.actualMaxPrice;

    // Calculate percentages
    const minPercent = 0;
    const maxPercent = 100;

    // Reset positions
    minThumb.style.left = `${minPercent}%`;
    maxThumb.style.left = `${maxPercent}%`;
    activeTrack.style.left = `${minPercent}%`;
    activeTrack.style.width = `${maxPercent - minPercent}%`;

    // Update display with current currency
    if (minDisplay && maxDisplay) {
      const symbol = filterState.currencySymbols[filterState.currentCurrency];
      minDisplay.textContent = `${symbol}${parseInt(
        filterState.actualMinPrice,
      ).toLocaleString()}`;
      maxDisplay.textContent = `${symbol}${parseInt(
        filterState.actualMaxPrice,
      ).toLocaleString()}`;
    }
  }

  // Reset city options to show all cities (if city dropdown exists)
  if (document.querySelector('.filter--dropdown[data-filter="city"]')) {
    const allCities = new Set();
    Object.values(filterState.countryToCities).forEach((cities) => {
      cities.forEach((city) => allCities.add(city));
    });
    populateDropdown("city", Array.from(allCities), false);
  }

  // Reset from options to show all from locations (if from dropdown exists)
  if (document.querySelector('.filter--dropdown[data-filter="from"]')) {
    populateDropdown("from", filterState.allFromLocations, false);
  }

  // Reset to options to show all to locations (if to dropdown exists)
  if (document.querySelector('.filter--dropdown[data-filter="to"]')) {
    populateDropdown("to", filterState.allToLocations, false);
  }

  // Show all items (fast fade in)
  const allVisibleItems = [];
  filterState.allItems.forEach((item) => {
    item.style.display = "";
    item.style.transition = "opacity 0.15s ease-in-out";
    item.style.opacity = "0";
    allVisibleItems.push(item);
    setTimeout(() => {
      item.style.opacity = "1";
    }, 10);
  });

  // Reset pagination with all items
  paginationState.visibleItems = allVisibleItems;
  paginationState.totalPages = Math.ceil(
    allVisibleItems.length / paginationState.itemsPerPage,
  );
  paginationState.currentPage = 1;

  console.log(`Reset: ${allVisibleItems.length} total items`);

  // Only render pagination if needed
  if (allVisibleItems.length > paginationState.itemsPerPage) {
    console.log("Applying pagination after reset");
    renderPaginatedItems();
    renderPaginationNumbers();
  } else {
    console.log("NOT applying pagination after reset - showing all items");
    // Hide pagination if not needed
    const paginationContainer = document.querySelector(
      ".container--1344.is--pagination",
    );
    if (paginationContainer) {
      paginationContainer.style.display = "none";
    }
  }

  console.log("All filters reset!");
}

// --------------------- Date Pickers (from product.js) --------------------- //
function initializeDatePickers() {
  console.log("Initializing date pickers...");

  if (typeof flatpickr === "undefined") {
    console.log("Flatpickr not loaded");
    return;
  }

  const checkinField = document.querySelector('input[name="checkin"]');
  const checkoutField = document.querySelector('input[name="checkout"]');

  if (!checkinField) {
    console.log("Date fields not found");
    return;
  }

  const rangePicker = flatpickr(checkinField, {
    mode: "range",
    minDate: "today",
    dateFormat: "Y-m-d",
    altInput: true,
    altFormat: "m/d/Y",
    locale: {
      rangeSeparator: " | ",
    },
    onChange: function (selectedDates, dateStr, instance) {
      if (selectedDates.length === 2) {
        const checkin = instance.formatDate(selectedDates[0], "Y-m-d");
        const checkout = instance.formatDate(selectedDates[1], "Y-m-d");

        checkinField.value = checkin;
        if (checkoutField) checkoutField.value = checkout;

        // Update filter state
        filterState.checkin = checkin;
        filterState.checkout = checkout;

        // Apply filters
        applyFilters();

        console.log("Dates selected:", checkin, checkout);
      }
    },
  });

  console.log("Date pickers initialized!");
}

// --------------------- Guest Counter (from product.js) --------------------- //
function initializeGuestCounter() {
  console.log("Initializing guest counter...");

  const guestsInput = document.querySelector('input[name="guests"]');
  const plusButton = document.querySelector(".guest_plus");
  const minusButton = document.querySelector(".guest_moins");

  if (!guestsInput || !plusButton || !minusButton) {
    console.log("Guest counter elements not found");
    return;
  }

  // Set initial value
  if (!guestsInput.value || parseInt(guestsInput.value) < 1) {
    guestsInput.value = "1";
  }

  // Plus button
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(guestsInput.value) || 1;
    currentValue++;
    guestsInput.value = currentValue;

    // Update filter state and apply
    filterState.guests = currentValue;
    applyFilters();

    console.log("Guests:", currentValue);
  });

  // Minus button
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(guestsInput.value) || 1;
    if (currentValue > 1) {
      currentValue--;
      guestsInput.value = currentValue;

      // Update filter state and apply
      filterState.guests = currentValue;
      applyFilters();

      console.log("Guests:", currentValue);
    }
  });

  // Manual input validation
  guestsInput.addEventListener("input", function () {
    let value = parseInt(guestsInput.value);
    if (isNaN(value) || value < 1) {
      guestsInput.value = "1";
      filterState.guests = 1;
    } else {
      filterState.guests = value;
    }
    applyFilters();
  });

  console.log("Guest counter initialized!");
}

// --------------------- Children Counter --------------------- //
function initializeChildrenCounter() {
  console.log("Initializing children counter...");

  const childrenInput = document.querySelector('input[name="children"]');

  if (!childrenInput) {
    console.log("Children input not found");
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

  // Set initial value
  if (!childrenInput.value || parseInt(childrenInput.value) < 0) {
    childrenInput.value = "0";
  }

  // Plus button
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(childrenInput.value) || 0;
    currentValue++;
    childrenInput.value = currentValue;

    // Update filter state and apply
    filterState.children = currentValue;
    applyFilters();

    console.log("Children:", currentValue);
  });

  // Minus button
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(childrenInput.value) || 0;
    if (currentValue > 0) {
      currentValue--;
      childrenInput.value = currentValue;

      // Update filter state and apply (null if 0)
      filterState.children = currentValue > 0 ? currentValue : null;
      applyFilters();

      console.log("Children:", currentValue);
    }
  });

  // Manual input validation
  childrenInput.addEventListener("input", function () {
    let value = parseInt(childrenInput.value);
    if (isNaN(value) || value < 0) {
      childrenInput.value = "0";
      filterState.children = null;
    } else {
      filterState.children = value > 0 ? value : null;
    }
    applyFilters();
  });

  console.log("Children counter initialized!");
}

// --------------------- Luggage Counter --------------------- //
function initializeLuggageCounter() {
  console.log("Initializing luggage counter...");

  const luggagesInput = document.querySelector('input[name="luggages"]');

  if (!luggagesInput) {
    console.log("Luggages input not found");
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

  // Set initial value
  if (!luggagesInput.value || parseInt(luggagesInput.value) < 0) {
    luggagesInput.value = "0";
  }

  // Plus button
  plusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(luggagesInput.value) || 0;
    currentValue++;
    luggagesInput.value = currentValue;

    // Update filter state and apply
    filterState.luggages = currentValue;
    applyFilters();

    console.log("Luggages:", currentValue);
  });

  // Minus button
  minusButton.addEventListener("click", function (e) {
    e.preventDefault();
    let currentValue = parseInt(luggagesInput.value) || 0;
    if (currentValue > 0) {
      currentValue--;
      luggagesInput.value = currentValue;

      // Update filter state and apply (null if 0)
      filterState.luggages = currentValue > 0 ? currentValue : null;
      applyFilters();

      console.log("Luggages:", currentValue);
    }
  });

  // Manual input validation
  luggagesInput.addEventListener("input", function () {
    let value = parseInt(luggagesInput.value);
    if (isNaN(value) || value < 0) {
      luggagesInput.value = "0";
      filterState.luggages = null;
    } else {
      filterState.luggages = value > 0 ? value : null;
    }
    applyFilters();
  });

  console.log("Luggage counter initialized!");
}

// --------------------- Price Range Slider --------------------- //
function initializePriceRangeSlider() {
  console.log("Initializing price range slider...");

  const priceRangeContainer = document.querySelector(
    ".filter--price-range-parent",
  );
  const minThumb = document.querySelector(".filter--price-range-thumb.is--min");
  const maxThumb = document.querySelector(".filter--price-range-thumb.is--max");
  const activeTrack = document.querySelector(".filter--price-range-active");
  const minDisplay = document.querySelector(".price-min-display");
  const maxDisplay = document.querySelector(".price-max-display");

  if (
    !priceRangeContainer ||
    !minThumb ||
    !maxThumb ||
    !activeTrack ||
    !minDisplay ||
    !maxDisplay
  ) {
    console.log("Price range slider elements not found");
    return;
  }

  // Slider state
  let isDragging = false;
  let activeThumb = null;
  let containerRect = null;
  let isSwitchingCurrency = false; // Flag to prevent events during currency switch

  // Store reference for currency switching
  window.priceSliderState = {
    setUpdating: (updating) => {
      isSwitchingCurrency = updating;
    },
  };

  // Set initial positions based on actual price range found in items
  filterState.priceMin = filterState.actualMinPrice;
  filterState.priceMax = filterState.actualMaxPrice;

  // Format price for display
  function formatPrice(value) {
    const symbol = filterState.currencySymbols[filterState.currentCurrency];
    return `${symbol}${parseInt(value).toLocaleString()}`;
  }

  // Convert pixel position to price value - USE CURRENT filterState values
  function pixelToPrice(pixelX) {
    const rect = priceRangeContainer.getBoundingClientRect();
    const percentage = Math.max(0, Math.min(1, pixelX / rect.width));
    return (
      filterState.actualMinPrice +
      (filterState.actualMaxPrice - filterState.actualMinPrice) * percentage
    );
  }

  // Convert price value to pixel position (percentage of container width) - USE CURRENT filterState values
  function priceToPixel(price) {
    const percentage =
      (price - filterState.actualMinPrice) /
      (filterState.actualMaxPrice - filterState.actualMinPrice);
    return percentage * 100; // Return percentage
  }

  // Update thumb positions and active track
  function updateSliderUI() {
    const minPercent = priceToPixel(filterState.priceMin);
    const maxPercent = priceToPixel(filterState.priceMax);

    // Position thumbs
    minThumb.style.left = `${minPercent}%`;
    maxThumb.style.left = `${maxPercent}%`;

    // Update active track
    activeTrack.style.left = `${minPercent}%`;
    activeTrack.style.width = `${maxPercent - minPercent}%`;

    // Update display
    minDisplay.textContent = formatPrice(filterState.priceMin);
    maxDisplay.textContent = formatPrice(filterState.priceMax);
  }

  // Handle mouse/touch down on thumbs
  function handleThumbDown(e, thumb) {
    e.preventDefault();
    isDragging = true;
    activeThumb = thumb;
    thumb.classList.add("is--dragging");
    containerRect = priceRangeContainer.getBoundingClientRect();

    // Add event listeners
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleUp);
    document.addEventListener("touchmove", handleMove, { passive: false });
    document.addEventListener("touchend", handleUp);
  }

  // Handle mouse/touch move
  function handleMove(e) {
    if (!isDragging || !activeThumb) return;

    e.preventDefault();

    const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
    const pixelX = clientX - containerRect.left;
    let newPrice = pixelToPrice(pixelX);

    // Constrain values and ensure min doesn't exceed max - USE CURRENT filterState values
    const priceRange = filterState.actualMaxPrice - filterState.actualMinPrice;
    if (activeThumb === minThumb) {
      newPrice = Math.max(
        filterState.actualMinPrice,
        Math.min(newPrice, filterState.priceMax - priceRange * 0.05),
      );
      filterState.priceMin = Math.round(newPrice);
    } else {
      newPrice = Math.max(
        filterState.priceMin + priceRange * 0.05,
        Math.min(newPrice, filterState.actualMaxPrice),
      );
      filterState.priceMax = Math.round(newPrice);
    }

    updateSliderUI();
  }

  // Handle mouse/touch up
  function handleUp(e) {
    if (!isDragging) return;

    isDragging = false;
    if (activeThumb) {
      activeThumb.classList.remove("is--dragging");
    }
    activeThumb = null;

    // Remove event listeners
    document.removeEventListener("mousemove", handleMove);
    document.removeEventListener("mouseup", handleUp);
    document.removeEventListener("touchmove", handleMove);
    document.removeEventListener("touchend", handleUp);

    // Apply filters after drag ends ONLY if not switching currency
    if (!isSwitchingCurrency) {
      console.log(
        "Price filter updated:",
        filterState.priceMin,
        "-",
        filterState.priceMax,
      );
      applyFilters();
    }
  }

  // Handle click on track to move nearest thumb
  function handleTrackClick(e) {
    if (isDragging || isSwitchingCurrency) return;

    const rect = priceRangeContainer.getBoundingClientRect();
    const clickX =
      (e.type.includes("touch") ? e.touches[0].clientX : e.clientX) - rect.left;
    const clickPrice = pixelToPrice(clickX);

    // Determine which thumb is closer
    const distToMin = Math.abs(clickPrice - filterState.priceMin);
    const distToMax = Math.abs(clickPrice - filterState.priceMax);

    // USE CURRENT filterState values
    const priceRange = filterState.actualMaxPrice - filterState.actualMinPrice;
    if (distToMin < distToMax) {
      filterState.priceMin = Math.round(
        Math.max(
          filterState.actualMinPrice,
          Math.min(clickPrice, filterState.priceMax - priceRange * 0.05),
        ),
      );
    } else {
      filterState.priceMax = Math.round(
        Math.max(
          filterState.priceMin + priceRange * 0.05,
          Math.min(clickPrice, filterState.actualMaxPrice),
        ),
      );
    }

    updateSliderUI();
    applyFilters();
  }

  // Add event listeners
  minThumb.addEventListener("mousedown", (e) => handleThumbDown(e, minThumb));
  minThumb.addEventListener("touchstart", (e) => handleThumbDown(e, minThumb), {
    passive: false,
  });

  maxThumb.addEventListener("mousedown", (e) => handleThumbDown(e, maxThumb));
  maxThumb.addEventListener("touchstart", (e) => handleThumbDown(e, maxThumb), {
    passive: false,
  });

  priceRangeContainer.addEventListener("click", handleTrackClick);

  // Initialize UI
  updateSliderUI();

  console.log("Price range slider initialized!");
}

// --------------------- Currency Switching System --------------------- //
function initializeCurrency() {
  console.log("Initializing currency system...");

  // Check localStorage for saved currency preference
  // Support both formats: index (0,1,2) from product.js and string ('gbp','euro','usd') from products.js
  let savedCurrency = localStorage.getItem("selectedCurrency");

  if (savedCurrency) {
    // If it's a number (0, 1, 2), convert to currency code
    if (!isNaN(savedCurrency)) {
      const currencyMap = ["gbp", "euro", "usd"];
      savedCurrency = currencyMap[parseInt(savedCurrency)] || "gbp";
    }

    // Validate it's a valid currency code
    if (
      savedCurrency === "usd" ||
      savedCurrency === "gbp" ||
      savedCurrency === "euro"
    ) {
      filterState.currentCurrency = savedCurrency;
    }
  }

  console.log("Current currency:", filterState.currentCurrency);

  // Initialize currency triggers after DOM is ready
  setTimeout(() => {
    initializeCurrencyTriggers();
  }, 100);
}

function initializeCurrencyTriggers() {
  const currencyTriggers = document.querySelectorAll(".currency-trigger");

  if (currencyTriggers.length === 0) {
    console.log("Currency triggers not found on this page");
    return;
  }

  console.log(`Found ${currencyTriggers.length} currency triggers`);

  // Map trigger text to currency code
  const currencyMap = {
    "£": "gbp",
    "€": "euro",
    $: "usd",
  };

  // Set initial active state based on current currency
  currencyTriggers.forEach((trigger) => {
    const symbol = trigger.textContent.trim();
    const currency = currencyMap[symbol];

    if (currency === filterState.currentCurrency) {
      trigger.classList.add("is--active");
    } else {
      trigger.classList.remove("is--active");
    }

    // Add click handler
    trigger.addEventListener("click", () => {
      const newCurrency = currencyMap[symbol];
      if (newCurrency) {
        switchCurrency(newCurrency);
      }
    });
  });

  console.log("Currency triggers initialized!");
}

function switchCurrency(newCurrency) {
  console.log(
    `Switching currency from ${filterState.currentCurrency} to ${newCurrency}`,
  );

  // Update state
  filterState.currentCurrency = newCurrency;

  // Save to localStorage in BOTH formats for compatibility
  // Format 1: String format for products.js
  localStorage.setItem("selectedCurrency", newCurrency);

  // Format 2: Index format for product.js
  const currencyToIndex = {
    gbp: 0,
    euro: 1,
    usd: 2,
  };
  const currencyIndex = currencyToIndex[newCurrency];
  if (currencyIndex !== undefined) {
    localStorage.setItem("selectedCurrency", currencyIndex.toString());
  }

  // Update active state on triggers
  const currencyTriggers = document.querySelectorAll(".currency-trigger");
  const currencyMap = {
    gbp: "£",
    euro: "€",
    usd: "$",
  };

  currencyTriggers.forEach((trigger) => {
    const symbol = trigger.textContent.trim();
    if (symbol === currencyMap[newCurrency]) {
      trigger.classList.add("is--active");
    } else {
      trigger.classList.remove("is--active");
    }
  });

  // Update all visible prices
  updateAllPrices();

  // Recalculate price range and update slider
  recalculatePriceRange();

  // Reapply filters with new currency
  applyFilters();
}

function updateAllPrices() {
  console.log("Updating all visible prices to", filterState.currentCurrency);

  const symbol = filterState.currencySymbols[filterState.currentCurrency];
  // Target both .price--item and [data="price"] so the visible price always updates
  const priceElements = document.querySelectorAll(
    '.price--item, [data="price"]',
  );

  priceElements.forEach((priceEl) => {
    const item = priceEl.closest(".w-dyn-item");
    if (!item) return;

    let price;
    switch (filterState.currentCurrency) {
      case "usd":
        price = item.dataset.priceUsd;
        break;
      case "gbp":
        price = item.dataset.priceGbp;
        break;
      case "euro":
        price = item.dataset.priceEuro;
        break;
    }

    const num = price !== undefined && price !== "" ? parseFloat(price) : NaN;
    if (!isNaN(num)) {
      priceEl.textContent = formatPriceDisplay(num, symbol);
    }
  });
}

function recalculatePriceRange() {
  console.log("Recalculating price range for", filterState.currentCurrency);

  let minPrice = Infinity;
  let maxPrice = -Infinity;

  // Go through all items and get min/max for current currency
  filterState.allItems.forEach((item) => {
    let price;
    switch (filterState.currentCurrency) {
      case "usd":
        price = parseFloat(item.dataset.priceUsd);
        break;
      case "gbp":
        price = parseFloat(item.dataset.priceGbp);
        break;
      case "euro":
        price = parseFloat(item.dataset.priceEuro);
        break;
    }

    if (price && !isNaN(price)) {
      if (price < minPrice) minPrice = price;
      if (price > maxPrice) maxPrice = price;
      // Update the item's current filter price
      item.dataset.filterPrice = price;
    }
  });

  // Update state - RESET to full range for new currency
  if (minPrice !== Infinity && maxPrice !== -Infinity) {
    filterState.actualMinPrice = Math.floor(minPrice);
    filterState.actualMaxPrice = Math.ceil(maxPrice);
    // IMPORTANT: Reset the filter range to full range of new currency
    filterState.priceMin = filterState.actualMinPrice;
    filterState.priceMax = filterState.actualMaxPrice;

    console.log(
      `New price range: ${filterState.actualMinPrice} - ${filterState.actualMaxPrice}`,
    );
    console.log(
      `Filter reset to: ${filterState.priceMin} - ${filterState.priceMax}`,
    );

    // Update price range slider if it exists
    updatePriceRangeSlider();
  }
}

function updatePriceRangeSlider() {
  const minThumb = document.querySelector(".filter--price-range-thumb.is--min");
  const maxThumb = document.querySelector(".filter--price-range-thumb.is--max");
  const activeTrack = document.querySelector(".filter--price-range-active");
  const minDisplay = document.querySelector(".price-min-display");
  const maxDisplay = document.querySelector(".price-max-display");

  if (!minThumb || !maxThumb || !activeTrack || !minDisplay || !maxDisplay) {
    return;
  }

  // Set flag to prevent events during update
  if (window.priceSliderState) {
    window.priceSliderState.setUpdating(true);
  }

  const symbol = filterState.currencySymbols[filterState.currentCurrency];

  // Explicitly reset to full range (0% to 100%)
  minThumb.style.left = "0%";
  maxThumb.style.left = "100%";
  activeTrack.style.left = "0%";
  activeTrack.style.width = "100%";

  // Force remove any dragging classes
  minThumb.classList.remove("is--dragging");
  maxThumb.classList.remove("is--dragging");

  // Update display with new currency and full range
  minDisplay.textContent = formatPriceDisplay(
    filterState.actualMinPrice,
    symbol,
  );
  maxDisplay.textContent = formatPriceDisplay(
    filterState.actualMaxPrice,
    symbol,
  );

  console.log(
    "Slider updated - Min:",
    minThumb.style.left,
    "Max:",
    maxThumb.style.left,
  );
  console.log(
    "Display updated - Min:",
    minDisplay.textContent,
    "Max:",
    maxDisplay.textContent,
  );

  // Clear flag after a short delay
  setTimeout(() => {
    if (window.priceSliderState) {
      window.priceSliderState.setUpdating(false);
    }
  }, 100);
}

function formatPriceDisplay(value, symbol) {
  return `${symbol}${parseInt(value).toLocaleString()}`;
}

// --------------------- Pagination System --------------------- //
function initializePagination() {
  console.log("Initializing pagination system...");

  const paginationContainer = document.querySelector(
    ".container--1344.is--pagination",
  );

  if (!paginationContainer) {
    console.log("Pagination container not found");
    return;
  }

  // Find Prev and Next buttons
  const prevButton = paginationContainer.querySelector("div:first-child");
  const nextButton = paginationContainer.querySelector("div:last-child");

  if (prevButton) {
    prevButton.style.cursor = "pointer";
    prevButton.addEventListener("click", () => {
      if (paginationState.currentPage > 1) {
        paginationState.currentPage--;
        renderPaginatedItems();
        renderPaginationNumbers();
        scrollToTop();
      }
    });
  }

  if (nextButton) {
    nextButton.style.cursor = "pointer";
    nextButton.addEventListener("click", () => {
      if (paginationState.currentPage < paginationState.totalPages) {
        paginationState.currentPage++;
        renderPaginatedItems();
        renderPaginationNumbers();
        scrollToTop();
      }
    });
  }

  console.log("Pagination initialized!");
}

function renderPaginatedItems() {
  // Safety check - don't paginate if 18 or fewer items
  if (paginationState.visibleItems.length <= paginationState.itemsPerPage) {
    console.log("renderPaginatedItems: Skipping - 18 or fewer items");
    return;
  }

  const startIndex =
    (paginationState.currentPage - 1) * paginationState.itemsPerPage;
  const endIndex = startIndex + paginationState.itemsPerPage;

  console.log(
    `Rendering page ${paginationState.currentPage}: items ${startIndex} to ${endIndex} of ${paginationState.visibleItems.length}`,
  );

  // First, hide ALL items in allItems
  filterState.allItems.forEach((item) => {
    item.style.display = "none";
    item.style.opacity = "0";
  });

  // Then show only the items for the current page from visibleItems
  paginationState.visibleItems.forEach((item, index) => {
    if (index >= startIndex && index < endIndex) {
      // Show items for current page
      item.style.display = "";
      item.style.transition = "opacity 0.15s ease-in-out";
      // Fade in after display is set
      setTimeout(() => {
        item.style.opacity = "1";
      }, 10);
    } else {
      // Hide items not on current page
      item.style.display = "none";
      item.style.opacity = "0";
    }
  });
}

function renderPaginationNumbers() {
  const paginationContainer = document.querySelector(
    ".container--1344.is--pagination",
  );

  if (!paginationContainer) return;

  const numbersContainer = paginationContainer.querySelector(
    ".pagination--numbers",
  );

  if (!numbersContainer) {
    console.log("Pagination numbers container not found");
    return;
  }

  const currentPage = paginationState.currentPage;
  const totalPages = paginationState.totalPages;

  console.log(
    `renderPaginationNumbers: page ${currentPage} of ${totalPages}, visible items: ${paginationState.visibleItems.length}`,
  );

  // Hide pagination if only 1 page or no items or 18 or fewer total items
  if (
    totalPages <= 1 ||
    paginationState.visibleItems.length <= paginationState.itemsPerPage
  ) {
    paginationContainer.style.display = "none";
    console.log("Hiding pagination - not needed");
    return;
  }

  paginationContainer.style.display = "flex";

  // Clear existing numbers
  numbersContainer.innerHTML = "";

  // Update Prev button state
  const prevButton = paginationContainer.querySelector("div:first-child");
  if (prevButton) {
    prevButton.style.opacity = currentPage === 1 ? "0.3" : "1";
    prevButton.style.pointerEvents = currentPage === 1 ? "none" : "auto";
  }

  // Update Next button state
  const nextButton = paginationContainer.querySelector("div:last-child");
  if (nextButton) {
    nextButton.style.opacity = currentPage === totalPages ? "0.3" : "1";
    nextButton.style.pointerEvents =
      currentPage === totalPages ? "none" : "auto";
  }

  // Generate page numbers with smart display (max 4 numbers with "..." between)
  let pagesToShow = [];

  if (totalPages <= 5) {
    // Show all pages if 5 or fewer
    for (let i = 1; i <= totalPages; i++) {
      pagesToShow.push(i);
    }
  } else {
    // Smart pagination logic
    if (currentPage <= 3) {
      // Near start: show 1, 2, 3, 4, ..., last
      pagesToShow = [1, 2, 3, 4, "...", totalPages];
    } else if (currentPage >= totalPages - 2) {
      // Near end: show 1, ..., last-3, last-2, last-1, last
      pagesToShow = [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    } else {
      // Middle: show 1, ..., current-1, current, current+1, ..., last
      pagesToShow = [
        1,
        "...",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "...",
        totalPages,
      ];
    }
  }

  // Render page numbers
  pagesToShow.forEach((page) => {
    const pageDiv = document.createElement("div");

    if (page === "...") {
      pageDiv.textContent = "...";
      pageDiv.style.cursor = "default";
      pageDiv.style.opacity = "0.5";
    } else {
      pageDiv.textContent = String(page).padStart(2, "0");
      pageDiv.style.cursor = "pointer";

      // Highlight current page
      if (page === currentPage) {
        pageDiv.style.fontWeight = "bold";
        pageDiv.style.textDecoration = "underline";
      }

      // Add click handler
      pageDiv.addEventListener("click", () => {
        paginationState.currentPage = page;
        renderPaginatedItems();
        renderPaginationNumbers();
        scrollToTop();
      });
    }

    numbersContainer.appendChild(pageDiv);
  });

  console.log(`Rendered pagination: page ${currentPage} of ${totalPages}`);
}

function scrollToTop() {
  // Smooth scroll to top of the page
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
}

// --------------------- Initialize Everything --------------------- //
// Run when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeFilters);
} else {
  initializeFilters();
}
