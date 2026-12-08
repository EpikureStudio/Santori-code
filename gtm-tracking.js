// --------------------- GSAP bootstrap (before Webflow ix3) --------------------- //
// Cookiebot blocks Webflow-injected GSAP (no data-cookieconsent="ignore"), and
// webflow.schunk.js runs before those tags anyway. This file loads first (ignore),
// so ScrollTrigger/SplitText are available when Webflow interactions initialize.
(function ensureWebflowGsapPlugins() {
  if (window.__santoriGsapBootstrapped) return;
  if (
    typeof window.gsap !== "undefined" &&
    typeof window.ScrollTrigger !== "undefined"
  ) {
    window.__santoriGsapBootstrapped = true;
    return;
  }

  var GSAP_BASE = "https://cdn.prod.website-files.com/gsap/3.15.0/";
  var PLUGIN_SCRIPTS = [
    "gsap.min.js",
    "ScrollTrigger.min.js",
    "SplitText.min.js",
    "ScrollSmoother.min.js",
  ];

  function loadScriptSync(url) {
    try {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", url, false);
      xhr.send(null);
      if (xhr.status < 200 || xhr.status >= 300) {
        console.warn("[Santori] Failed to load GSAP script:", url);
        return false;
      }
      var tag = document.createElement("script");
      tag.text = xhr.responseText;
      document.head.appendChild(tag);
      return true;
    } catch (error) {
      console.warn("[Santori] GSAP bootstrap error:", url, error);
      return false;
    }
  }

  for (var i = 0; i < PLUGIN_SCRIPTS.length; i++) {
    var file = PLUGIN_SCRIPTS[i];
    if (file === "gsap.min.js" && typeof window.gsap !== "undefined") continue;
    if (
      file === "ScrollTrigger.min.js" &&
      typeof window.ScrollTrigger !== "undefined"
    )
      continue;
    loadScriptSync(GSAP_BASE + file);
  }

  if (
    typeof window.gsap !== "undefined" &&
    typeof window.gsap.registerPlugin === "function"
  ) {
    var plugins = [];
    if (typeof window.ScrollTrigger !== "undefined")
      plugins.push(window.ScrollTrigger);
    if (typeof window.SplitText !== "undefined") plugins.push(window.SplitText);
    if (typeof window.ScrollSmoother !== "undefined")
      plugins.push(window.ScrollSmoother);
    if (plugins.length) window.gsap.registerPlugin.apply(window.gsap, plugins);
  }

  window.__santoriGsapBootstrapped = true;
})();

// --------------------- Google Tag Manager Tracking Implementation --------------------- //
// This file implements the complete GTM tracking plan for Santori Club

console.log("GTM Tracking Script Loaded");

// --------------------- Helper Functions --------------------- //

/**
 * Get user status (logged_in or logged_out)
 * Returns a promise that resolves to the user status
 */
async function getUserStatus() {
  try {
    if (typeof window.$memberstackDom === "undefined") {
      console.log("Memberstack not available, user is logged_out");
      return "logged_out";
    }

    await window.$memberstackReady;
    const memberData = await window.$memberstackDom.getCurrentMember();
    const member = memberData?.data;

    if (member && member.id) {
      console.log("User is logged_in");
      return "logged_in";
    } else {
      console.log("User is logged_out");
      return "logged_out";
    }
  } catch (error) {
    console.log("Error getting user status:", error);
    return "logged_out";
  }
}

/**
 * Push event to GTM dataLayer with base parameters
 */
function pushToDataLayer(eventName, additionalParams = {}) {
  // Initialize dataLayer if it doesn't exist
  window.dataLayer = window.dataLayer || [];

  const eventData = {
    event: eventName,
    page_path: window.location.pathname,
    page_title: document.title,
    ...additionalParams,
  };

  console.log("Pushing to dataLayer:", eventData);
  window.dataLayer.push(eventData);
}

/**
 * Push event with user status
 */
async function pushEventWithUserStatus(eventName, additionalParams = {}) {
  const userStatus = await getUserStatus();
  pushToDataLayer(eventName, {
    user_status: userStatus,
    ...additionalParams,
  });
}

// --------------------- Initialize User Status on Page Load --------------------- //
async function initializeUserStatus() {
  const userStatus = await getUserStatus();

  // Push initial page view with user status
  pushToDataLayer("page_view", {
    user_status: userStatus,
  });

  console.log("User status initialized:", userStatus);
}

// Run on page load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeUserStatus);
} else {
  initializeUserStatus();
}

// --------------------- 1. LOGGED-OUT USERS --------------------- //

// 1.1 Sign-Up Form Submission
function trackSignUpSubmit() {
  console.log("Setting up Sign-Up form tracking...");

  // Find sign-up forms
  const signUpForms = document.querySelectorAll(
    'form[data-ms-form="signup"], form[name="Sign Up"], form[data-name="Sign Up"]',
  );

  if (signUpForms.length === 0) {
    console.log("No sign-up forms found on this page");
    return;
  }

  console.log(`Found ${signUpForms.length} sign-up form(s)`);

  signUpForms.forEach((form, index) => {
    form.addEventListener("submit", async function (e) {
      console.log(`Sign-up form ${index + 1} submitted`);

      await pushEventWithUserStatus("sign_up_submit", {
        form_name: "sign_up",
      });
    });
  });
}

// 1.2 Sign-Up Page Load
async function trackSignUpPageView() {
  // Check if we're on the sign-up page
  const isSignUpPage =
    window.location.pathname.includes("/signup") ||
    window.location.pathname.includes("/sign-up") ||
    document.querySelector('[data-page="signup"]');

  if (isSignUpPage) {
    console.log("Sign-up page detected");
    await pushEventWithUserStatus("sign_up_page_view", {});
  }
}

// 1.3 Landing Page Form Submission ("Properties Reservation LP")
// GTM: GA4 - form_landing_page / trigger_form_landing_page
function trackRequestSubmit() {
  console.log("Setting up Landing Page form tracking...");

  // Match Webflow name/data-name variants (case-sensitive attribute selectors)
  const requestForms = document.querySelectorAll(
    'form[data-name="Properties Reservation LP"], form[data-name="properties reservation LP"], form[name="wf-form-Properties-Reservation-LP"], form[name^="wf-form-Properties-Reservation-LP"], form[name="Request"], form[data-name="Request"]',
  );

  if (requestForms.length === 0) {
    console.log("No landing page request forms found on this page");
    return;
  }

  console.log(`Found ${requestForms.length} landing page request form(s)`);

  requestForms.forEach((form, index) => {
    form.addEventListener("submit", async function () {
      console.log(`Landing page form ${index + 1} submitted`);

      const formName =
        form.getAttribute("data-name") ||
        form.getAttribute("name") ||
        "Properties Reservation LP";

      const firstNameInput = form.querySelector(
        'input[name="firstname"], #firstname',
      );
      const lastNameInput = form.querySelector(
        'input[name="lastname"], #lastname',
      );
      const emailInput = form.querySelector(
        'input[name="Email"], input[name="email"], #email',
      );

      const firstName = firstNameInput ? firstNameInput.value : "";
      const lastName = lastNameInput ? lastNameInput.value : "";
      const email = emailInput ? emailInput.value : "";

      console.log("Form data:", { formName, firstName, lastName, email });

      await pushEventWithUserStatus("form_landing_page", {
        form_name: formName,
        page_type: "landing_page",
        first_name: firstName,
        last_name: lastName,
        mail: email,
      });
    });
  });
}

// 1.3b Contact Us Form Submission
// GTM: GA4 - contact_us / trigger_contact_us
function trackContactUsSubmit() {
  console.log("Setting up Contact Us form tracking...");

  const contactForms = document.querySelectorAll(
    'form[data-name="Contact"], form[name="wf-form-Contact"], form#contact[data-name="Contact"]',
  );

  if (contactForms.length === 0) {
    console.log("No Contact Us forms found on this page");
    return;
  }

  console.log(`Found ${contactForms.length} Contact Us form(s)`);

  contactForms.forEach((form, index) => {
    form.addEventListener("submit", async function () {
      console.log(`Contact Us form ${index + 1} submitted`);

      const formName =
        form.getAttribute("data-name") ||
        form.getAttribute("name") ||
        "Contact";

      await pushEventWithUserStatus("contact_us", {
        form_name: formName,
        page_path: window.location.pathname,
      });
    });
  });
}

// 1.3c Request Introduction Form Submission
// GTM: GA4 - form_request_introduction / trigger_form_request_introduction
function trackRequestIntroductionSubmit() {
  console.log("Setting up Request Introduction form tracking...");

  const introForms = document.querySelectorAll(
    'form[data-name="Request introduction"], form[name="wf-form-Request-introduction"], form#contact[data-name="Request introduction"]',
  );

  if (introForms.length === 0) {
    console.log("No Request Introduction forms found on this page");
    return;
  }

  console.log(`Found ${introForms.length} Request Introduction form(s)`);

  introForms.forEach((form, index) => {
    form.addEventListener("submit", async function () {
      console.log(`Request Introduction form ${index + 1} submitted`);

      const formName =
        form.getAttribute("data-name") ||
        form.getAttribute("name") ||
        "Request introduction";

      await pushEventWithUserStatus("form_request_introduction", {
        form_name: formName,
        page_path: window.location.pathname,
      });
    });
  });
}

// 1.3d Enquire Now CTA click on Landing Pages (href="#enquire")
// GTM: GA4 - enquire_now / trigger_enquire_now
function trackEnquireNowClick() {
  console.log("Setting up Enquire Now CTA tracking...");

  const isLandingPage = window.location.pathname.includes("/landing-page");
  if (!isLandingPage) {
    console.log("Not a landing page — skipping Enquire Now CTA tracking");
    return;
  }

  const enquireLinks = document.querySelectorAll('a[href="#enquire"]');

  if (enquireLinks.length === 0) {
    console.log("No Enquire Now CTAs found on this landing page");
    return;
  }

  console.log(`Found ${enquireLinks.length} Enquire Now CTA(s)`);

  enquireLinks.forEach((link, index) => {
    link.addEventListener("click", async function () {
      console.log(`Enquire Now CTA ${index + 1} clicked`);

      await pushEventWithUserStatus("enquire_now", {
        cta_text: "Enquire Now",
        destination: "#enquire",
        page_type: "landing_page",
      });
    });
  });
}

// 1.4 & 1.5 & 2.9 & 2.10 Email and Phone Clicks (Footer)
function trackFooterContactClicks() {
  console.log("Setting up footer contact click tracking...");

  // Email clicks
  const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
  console.log(`Found ${emailLinks.length} email link(s)`);

  emailLinks.forEach((link) => {
    link.addEventListener("click", async function (e) {
      console.log("Email link clicked:", this.href);

      // Check if it's in the footer
      const isInFooter = this.closest("footer") || this.closest(".footer");

      await pushEventWithUserStatus("click_email", {
        location: isInFooter ? "footer" : "body",
        email: this.href.replace("mailto:", ""),
      });
    });
  });

  // Phone clicks
  const phoneLinks = document.querySelectorAll('a[href^="tel:"]');
  console.log(`Found ${phoneLinks.length} phone link(s)`);

  phoneLinks.forEach((link) => {
    link.addEventListener("click", async function (e) {
      console.log("Phone link clicked:", this.href);

      // Check if it's in the footer
      const isInFooter = this.closest("footer") || this.closest(".footer");

      await pushEventWithUserStatus("click_phone", {
        location: isInFooter ? "footer" : "body",
        phone: this.href.replace("tel:", ""),
      });
    });
  });
}

// --------------------- 2. LOGGED-IN USERS --------------------- //

// 2.1 Residence Request Form (Santori Portfolio)
function trackResidenceRequestSubmit() {
  console.log("Setting up Residence Request form tracking...");

  // Find residence booking/request forms - specifically "properties reservation"
  const residenceForms = document.querySelectorAll(
    'form[name="properties reservation"], form[data-name="properties reservation"], form[name="Booking Form"], form[data-name="Booking Form"]',
  );

  if (residenceForms.length === 0) {
    console.log("No residence forms found on this page");
    return;
  }

  console.log(`Found ${residenceForms.length} residence form(s)`);

  residenceForms.forEach((form, index) => {
    form.addEventListener("submit", async function (e) {
      console.log(`Residence form ${index + 1} submitted`);

      // Get form name
      const formName =
        form.getAttribute("name") || form.getAttribute("data-name") || "";

      // Try to get the residence name from the page
      let residenceName = "";
      const titleElement =
        document.getElementById("title") ||
        document.querySelector("h1") ||
        document.querySelector("[data-residence-name]");

      if (titleElement) {
        residenceName = titleElement.textContent.trim();
      }

      // Check if property input exists
      const propertyInput = form.querySelector(
        '#property, input[name="property"]',
      );
      if (propertyInput && propertyInput.value) {
        residenceName = propertyInput.value;
      }

      // Extract user data from form inputs
      const firstNameInput = form.querySelector(
        'input[name="firstname"], #firstname',
      );
      const lastNameInput = form.querySelector(
        'input[name="lastname"], #lastname',
      );
      const emailInput = form.querySelector('input[name="Email"], #email');

      const firstName = firstNameInput ? firstNameInput.value : "";
      const lastName = lastNameInput ? lastNameInput.value : "";
      const email = emailInput ? emailInput.value : "";

      console.log("Form data:", {
        formName,
        firstName,
        lastName,
        email,
        residenceName,
      });

      await pushEventWithUserStatus("residence_request_submit", {
        portfolio: "santori",
        form_name: formName,
        residence_name: residenceName,
        first_name: firstName,
        last_name: lastName,
        mail: email,
      });
    });
  });
}

// 2.2 Click — Preferred Partners Platform
function trackPreferredPartnersClick() {
  console.log("Setting up Preferred Partners click tracking...");

  // Find elements with data-tag="preferred-partner"
  const partnerLinks = document.querySelectorAll(
    '[data-tag="preferred-partner"]',
  );

  console.log(`Found ${partnerLinks.length} preferred partners element(s)`);

  partnerLinks.forEach((link) => {
    link.addEventListener("click", async function (e) {
      console.log("Preferred Partners clicked:", this);

      // Extract preferred partner name from .heading-style-16 inside the element
      let preferredPartnerName = "";
      const nameElement = this.querySelector(".heading-style-16");
      if (nameElement) {
        preferredPartnerName = nameElement.textContent.trim();
        console.log("Preferred partner name found:", preferredPartnerName);
      }

      await pushEventWithUserStatus("click_preferred_partners", {
        destination_url: "travel.santoriclub.com",
        preferred_partner: preferredPartnerName,
      });
    });
  });
}

// 2.3 - 2.7 Concierge Request Forms (Cruises, Yachts, Private Jets, Experiences, On-Demand)
function trackConciergeRequests() {
  console.log("Setting up Concierge Request form tracking...");

  // Define service types with exact form names
  const serviceTypes = [
    {
      type: "cruise",
      names: ["cruise Form", "Cruise Form"],
    },
    {
      type: "yacht",
      names: ["Yacht reservation", "wf-form-Yacht-reservation"],
    },
    {
      type: "private_jet",
      names: ["Private Jet reservation", "wf-form-Private-Jet-reservation"],
    },
    {
      type: "experience",
      names: ["Experience reservation", "Experience Reservation"],
    },
    {
      type: "on_demand",
      names: [
        "concierge on-demand",
        "Concierge on-demand",
        "Concierge On-Demand",
      ],
    },
  ];

  serviceTypes.forEach((service) => {
    // Build selector for multiple name variations
    const selectors = service.names
      .map((name) => `form[name="${name}"], form[data-name="${name}"]`)
      .join(", ");
    const forms = document.querySelectorAll(selectors);

    if (forms.length > 0) {
      console.log(`Found ${forms.length} ${service.type} form(s)`);

      forms.forEach((form) => {
        form.addEventListener("submit", async function (e) {
          console.log(`${service.type} form submitted`);

          // Get form name
          const formName =
            form.getAttribute("name") || form.getAttribute("data-name") || "";

          // Extract user data from form inputs
          const firstNameInput = form.querySelector(
            'input[name="firstname"], #firstname',
          );
          const lastNameInput = form.querySelector(
            'input[name="lastname"], #lastname',
          );
          const emailInput = form.querySelector('input[name="Email"], #email');

          const firstName = firstNameInput ? firstNameInput.value : "";
          const lastName = lastNameInput ? lastNameInput.value : "";
          const email = emailInput ? emailInput.value : "";

          console.log("Form data:", { formName, firstName, lastName, email });

          await pushEventWithUserStatus(`concierge_request_${service.type}`, {
            service_type: service.type,
            form_name: formName,
            first_name: firstName,
            last_name: lastName,
            mail: email,
          });
        });
      });
    }
  });
}

// 2.8 WhatsApp Click — Concierge On-Demand
function trackWhatsAppClick() {
  console.log("Setting up WhatsApp click tracking...");

  // Find WhatsApp links inside concierge cards
  const whatsappLinks = document.querySelectorAll(
    ".concierge--card .whatsapp--link",
  );

  console.log(
    `Found ${whatsappLinks.length} WhatsApp link(s) in concierge cards`,
  );

  whatsappLinks.forEach((link) => {
    link.addEventListener("click", async function (e) {
      console.log("WhatsApp link clicked in concierge card:", this.href);

      // Get the concierge card parent
      const conciergeCard = this.closest(".concierge--card");

      // Extract concierge name from .heading-style-16 in the same card
      let conciergeName = "";
      if (conciergeCard) {
        const nameElement = conciergeCard.querySelector(".heading-style-16");
        if (nameElement) {
          conciergeName = nameElement.textContent.trim();
          console.log("Concierge name found:", conciergeName);
        }
      }

      await pushEventWithUserStatus("click_whatsapp_concierge", {
        service_type: "concierge_on_demand",
        concierge_name: conciergeName,
      });
    });
  });
}

// --------------------- Initialize All Tracking --------------------- //
function initializeGTMTracking() {
  console.log("Initializing GTM Tracking...");

  // Track sign-up page view
  trackSignUpPageView();

  // Logged-out user tracking
  trackSignUpSubmit();
  trackRequestSubmit();
  trackContactUsSubmit();
  trackRequestIntroductionSubmit();
  trackEnquireNowClick();

  // Contact clicks (both logged-in and logged-out)
  trackFooterContactClicks();

  // Logged-in user tracking
  trackResidenceRequestSubmit();
  trackPreferredPartnersClick();
  trackConciergeRequests();
  trackWhatsAppClick();

  console.log("✅ GTM Tracking initialized successfully!");
}

// Run tracking initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeGTMTracking);
} else {
  initializeGTMTracking();
}

// --------------------- Form Submission Success Tracking --------------------- //
// Track when Webflow/Memberstack forms submit successfully

// Listen for Memberstack signup success
if (typeof window.$memberstackDom !== "undefined") {
  window.$memberstackReady.then(() => {
    console.log("Memberstack ready for success event tracking");

    // You can add custom Memberstack event listeners here if needed
    // For example, tracking successful signup after redirect
  });
}

// Listen for Webflow form success
document.addEventListener("DOMContentLoaded", function () {
  // Webflow triggers a 'success' event after form submission
  const forms = document.querySelectorAll("form");

  forms.forEach((form) => {
    // Check for Webflow success state
    const successDiv = form.querySelector(".w-form-done");
    if (successDiv) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.target.style.display !== "none") {
            console.log("Form submission successful");
            // The specific form type tracking is already handled by the submit event
          }
        });
      });

      observer.observe(successDiv, {
        attributes: true,
        attributeFilter: ["style"],
      });
    }
  });
});

// --------------------- Debug Functions --------------------- //

/**
 * Test GTM tracking by manually firing an event
 * Usage: window.testGTMTracking('event_name', {param: 'value'})
 */
window.testGTMTracking = function (eventName, params = {}) {
  console.log("🧪 Testing GTM event:", eventName, params);
  pushEventWithUserStatus(eventName, params);
  console.log("✅ Test event pushed. Check dataLayer with: window.dataLayer");
};

/**
 * View all dataLayer events
 * Usage: window.viewDataLayer()
 */
window.viewDataLayer = function () {
  console.log("📊 Current dataLayer:", window.dataLayer);
  return window.dataLayer;
};

/**
 * Clear dataLayer (for testing)
 * Usage: window.clearDataLayer()
 */
window.clearDataLayer = function () {
  window.dataLayer = [];
  console.log("🗑️ dataLayer cleared");
};

console.log(
  "Debug functions available: window.testGTMTracking(), window.viewDataLayer(), window.clearDataLayer()",
);
