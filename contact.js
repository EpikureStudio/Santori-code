const PHONE_FIELD_SELECTOR =
  '#phone, #Phone, input[name="phone"], input[name="Phone"], input[type="tel"][data-name="Phone"]';

let phoneInitMo = null;
let phoneInitPoll = null;
let phoneInitCutoff = null;

function teardownPhoneInitHelpers() {
  if (phoneInitMo) {
    phoneInitMo.disconnect();
    phoneInitMo = null;
  }
  if (phoneInitPoll) {
    clearInterval(phoneInitPoll);
    phoneInitPoll = null;
  }
  if (phoneInitCutoff) {
    clearTimeout(phoneInitCutoff);
    phoneInitCutoff = null;
  }
}

function findPhoneInputField() {
  const inputs = document.querySelectorAll(PHONE_FIELD_SELECTOR);
  for (let i = 0; i < inputs.length; i++) {
    const el = inputs[i];
    if (el.closest(".iti")) continue;
    return el;
  }
  return null;
}

function initializeIntlPhoneInput() {
  if (typeof window.intlTelInput !== "function") return false;
  const phoneInputField = findPhoneInputField();
  if (!phoneInputField) return false;

  const phoneInput = window.intlTelInput(phoneInputField, {
    initialCountry: "auto",
    geoIpLookup: function (callback) {
      fetch("https://ipapi.co/json")
        .then((res) => res.json())
        .then((data) => callback(data.country_code))
        .catch(() => callback("us"));
    },
    preferredCountries: ["us", "gb", "ae", "fr", "de"],
    separateDialCode: true,
    utilsScript:
      "https://cdn.jsdelivr.net/npm/intl-tel-input@19.5.6/build/js/utils.js",
    autoPlaceholder: "polite",
    formatOnDisplay: true,
    nationalMode: false,
  });

  function validatePhone() {
    const value = phoneInputField.value.trim();
    if (value === "") {
      phoneInputField.classList.add("error");
      return false;
    }
    const isValid = phoneInput.isValidNumber();
    if (isValid) {
      phoneInputField.classList.remove("error");
      return true;
    }
    phoneInputField.classList.add("error");
    return false;
  }

  phoneInputField.addEventListener("blur", function () {
    if (phoneInputField.value.trim() !== "") {
      validatePhone();
    }
  });

  const form = phoneInputField.closest("form");
  if (form) {
    form.addEventListener("submit", function (e) {
      if (!validatePhone()) {
        e.preventDefault();
        const value = phoneInputField.value.trim();
        if (value === "") {
          alert("Phone number is required");
        } else {
          alert("Please enter a valid phone number");
        }
        phoneInputField.focus();
        return false;
      }
      const fullNumber = phoneInput.getNumber();
      console.log("Phone number:", fullNumber);
      let hiddenInput = form.querySelector('input[name="phone-full"]');
      if (!hiddenInput) {
        hiddenInput = document.createElement("input");
        hiddenInput.type = "hidden";
        hiddenInput.name = "phone-full";
        form.appendChild(hiddenInput);
      }
      hiddenInput.value = fullNumber;
      phoneInputField.value = fullNumber;
    });
  }

  phoneInputField.addEventListener("input", function () {
    if (phoneInputField.value.length > 5) {
      validatePhone();
    }
  });

  teardownPhoneInitHelpers();
  return true;
}

/**
 * Phone fields often appear after DOMContentLoaded (e.g. Webflow
 * `animation="loading"` wrappers or interactions). Also retry until
 * intl-tel-input’s global is available if scripts load out of order.
 */
function ensureIntlPhoneInputBootstrapped() {
  if (initializeIntlPhoneInput()) return;
  if (phoneInitMo) return;

  let debounce;
  phoneInitMo = new MutationObserver(function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      initializeIntlPhoneInput();
    }, 100);
  });
  phoneInitMo.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  phoneInitPoll = setInterval(function () {
    initializeIntlPhoneInput();
  }, 300);

  phoneInitCutoff = setTimeout(function () {
    teardownPhoneInitHelpers();
  }, 25000);
}

document.addEventListener("DOMContentLoaded", function () {
  initializeNatureDropdown();
  populateTypeSelectFromMarketTypes();
  ensureIntlPhoneInputBootstrapped();
});

window.Webflow = window.Webflow || [];
window.Webflow.push(function () {
  ensureIntlPhoneInputBootstrapped();
});

// --------------------- Nature of Request Custom Dropdown --------------------- //
function initializeNatureDropdown() {
  const selectField = document.querySelector("#Nature-of-the-request");
  const customDropdown = document.querySelector('[data-filter="nature"]');

  if (!selectField || !customDropdown) {
    console.log("Nature dropdown elements not found");
    return;
  }

  const trigger = customDropdown.querySelector(".filter--dropdown-trigger");
  const listInner = customDropdown.querySelector(
    ".filter--dropdown-list-inner",
  );

  if (!trigger || !listInner) {
    console.log("Missing dropdown elements");
    return;
  }

  // Populate dropdown with options from select field
  // Note: products.js will handle the open/close behavior for all .filter--dropdown elements
  populateNatureOptions(selectField, listInner, customDropdown, trigger);

  console.log(
    "Nature of Request dropdown initialized (toggle handled by products.js)",
  );
}

// Populate dropdown options from select field
function populateNatureOptions(
  selectField,
  listInner,
  customDropdown,
  trigger,
) {
  // Clear existing options
  listInner.innerHTML = "";

  // Get all options except the first one (placeholder)
  const options = Array.from(selectField.options).slice(1);

  options.forEach((option) => {
    const optionDiv = document.createElement("div");
    optionDiv.className = "filter--dropdown-list-item";
    optionDiv.dataset.value = option.value;
    optionDiv.textContent = option.textContent;

    // Add click handler
    optionDiv.addEventListener("click", (e) => {
      e.stopPropagation();
      selectNatureOption(
        option.value,
        option.textContent,
        selectField,
        customDropdown,
        trigger,
      );
    });

    listInner.appendChild(optionDiv);
  });

  console.log(`Populated ${options.length} options for Nature of Request`);
}

// Handle option selection
function selectNatureOption(value, text, selectField, customDropdown, trigger) {
  console.log(`Selected: ${value}`);

  // Update the select field value
  selectField.value = value;

  // Trigger change event on select field (in case there are listeners)
  const changeEvent = new Event("change", { bubbles: true });
  selectField.dispatchEvent(changeEvent);

  // Update trigger text
  const triggerText = trigger.querySelector("div") || trigger;
  triggerText.textContent = text;

  // Remove selected class from all items
  const allItems = customDropdown.querySelectorAll(
    ".filter--dropdown-list-item",
  );
  allItems.forEach((item) => item.classList.remove("is--selected"));

  // Add selected class to clicked item
  const selectedItem = customDropdown.querySelector(`[data-value="${value}"]`);
  if (selectedItem) {
    selectedItem.classList.add("is--selected");
  }

  // Close dropdown manually (same animation as products.js)
  closeNatureDropdown(customDropdown);
}

// Close dropdown with animation (matches products.js pattern)
function closeNatureDropdown(dropdown) {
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

  // Animate to 0
  setTimeout(() => {
    list.style.transition = "height 0.2s ease-in-out";
    list.style.height = "0";
    list.style.overflow = "hidden";
  }, 10);

  // Hide after animation
  setTimeout(() => {
    list.style.display = "none";
    dropdown.classList.remove("is--open");
  }, 210);
}

// --------------------- Populate Type Select from Market Types --------------------- //
function populateTypeSelectFromMarketTypes() {
  // Find the select element with name="type"
  const typeSelect = document.querySelector('select[name="type"]');

  if (!typeSelect) {
    console.log("Select with name='type' not found");
    return;
  }

  // Find all elements with data-market-type attribute
  const marketTypeElements = document.querySelectorAll("[data-market-type]");

  if (marketTypeElements.length === 0) {
    console.log("No elements with data-market-type found");
    return;
  }

  // Clear existing options (keep first option if it's a placeholder)
  const hasPlaceholder =
    typeSelect.options[0] && typeSelect.options[0].value === "";
  if (hasPlaceholder) {
    // Keep only the placeholder
    typeSelect.innerHTML = typeSelect.options[0].outerHTML;
  } else {
    // Clear all options
    typeSelect.innerHTML = "";
  }

  // Create a Set to avoid duplicate values
  const uniqueMarketTypes = new Set();

  // Collect unique market types
  marketTypeElements.forEach((element) => {
    const marketType = element.dataset.marketType;
    if (marketType && marketType.trim() !== "") {
      uniqueMarketTypes.add(marketType.trim());
    }
  });

  // Add options to select
  uniqueMarketTypes.forEach((marketType) => {
    const option = document.createElement("option");
    option.value = marketType;
    option.textContent = marketType;
    typeSelect.appendChild(option);
  });

  console.log(
    `Populated ${uniqueMarketTypes.size} options in type select from market types`,
  );
}
