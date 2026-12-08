// --------------------- Memberstack gate: keep page hidden until auth check --------------------- //
// Works with style.css (html:not(.ms-gate-ready) body { opacity: 0 }).
// Reveals after Memberstack is ready so gated pages don't flash before redirect.
(function () {
  var done = false;

  function reveal() {
    if (done) return;
    done = true;
    document.documentElement.classList.add("ms-gate-ready");
  }

  function afterMemberstackReady() {
    var ready = window.$memberstackReady;
    if (!ready || typeof ready.then !== "function") {
      reveal();
      return;
    }

    ready
      .then(function () {
        if (
          window.$memberstackDom &&
          typeof window.$memberstackDom.getCurrentMember === "function"
        ) {
          return window.$memberstackDom.getCurrentMember();
        }
        return null;
      })
      .then(function () {
        // Brief delay so Memberstack can redirect away from gated pages first
        setTimeout(reveal, 100);
      })
      .catch(reveal);
  }

  if (window.$memberstackReady) {
    afterMemberstackReady();
  } else {
    var attempts = 0;
    var timer = setInterval(function () {
      attempts++;
      if (window.$memberstackReady) {
        clearInterval(timer);
        afterMemberstackReady();
      } else if (attempts > 100) {
        clearInterval(timer);
        reveal();
      }
    }, 50);
  }

  // Failsafe: never leave the page blank forever
  setTimeout(reveal, 4000);
})();

// --------------------- PassKit profile card: show on these hosts (html class for style.css) --------------------- //
(function () {
  var PASSKIT_PROFILE_HOSTS = [
    "santori-staging.webflow.io",
    "www.santoriclub.com",
    "santoriclub.com",
  ];
  if (
    typeof window !== "undefined" &&
    window.location &&
    PASSKIT_PROFILE_HOSTS.indexOf(window.location.hostname) !== -1
  ) {
    document.documentElement.classList.add("santori-passkit-profile");
  }
})();

// --------------------- Webflow GSAP Interactions (ix3) --------------------- //
// Fade/parallax/scroll animations are authored in Webflow (Interactions panel).
// GSAP is bootstrapped in gtm-tracking.js (loads before webflow.schunk.js).
function whenGsapReady(callback) {
  if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
    callback();
    return;
  }
  var attempts = 0;
  var timer = setInterval(function () {
    attempts++;
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      clearInterval(timer);
      callback();
      return;
    }
    if (attempts >= 100) {
      clearInterval(timer);
      console.warn("[Santori] GSAP/ScrollTrigger not available.");
    }
  }, 50);
}

function runAfterWebflowIx3Ready(callback) {
  var ran = false;
  function runOnce() {
    if (ran) return;
    if (typeof gsap === "undefined") return;
    ran = true;
    callback();
  }

  whenGsapReady(function () {
    if (document.documentElement.classList.contains("w-mod-ix3")) {
      runOnce();
      return;
    }

    window.addEventListener("__wf_ix3_ready", runOnce, { once: true });

    // If ix3 never fires, unblock visibility:hidden fallback after 10s
    setTimeout(function () {
      if (!document.documentElement.classList.contains("w-mod-ix3")) {
        console.warn(
          "[Santori] Webflow ix3 did not initialize; unblocking animated elements.",
        );
        document.documentElement.classList.add("w-mod-ix3");
      }
      runOnce();
    }, 10000);
  });
}

function refreshCustomScrollTriggers() {
  if (typeof ScrollTrigger !== "undefined") {
    ScrollTrigger.refresh();
  }
}

// --------------------- Memberstack Membership Detection --------------------- //
// Function to get and store user's membership
async function detectUserMembership() {
  console.log("Detecting user membership...");

  try {
    // Wait for Memberstack v2 to be ready
    await window.$memberstackReady;
    console.log("Memberstack ready for membership detection");

    // Get the current logged-in member
    const memberData = await window.$memberstackDom.getCurrentMember();
    const member = memberData.data;

    if (member && member.planConnections && member.planConnections.length > 0) {
      // Get the first active plan connection
      const activePlan = member.planConnections.find(
        (plan) => plan.active === true,
      );

      if (activePlan && activePlan.planId) {
        // Get plan details
        const planName = activePlan.planId;
        console.log("User's membership plan ID:", planName);

        // Store membership in localStorage for easy access
        localStorage.setItem("userMembership", planName);
        console.log("Membership saved to localStorage:", planName);

        // Also store the full plan object in case we need more details
        localStorage.setItem("userMembershipData", JSON.stringify(activePlan));

        return planName;
      } else {
        console.log("No active plan found for user");
        localStorage.removeItem("userMembership");
        localStorage.removeItem("userMembershipData");
        return null;
      }
    } else {
      console.log("User has no membership plans");
      localStorage.removeItem("userMembership");
      localStorage.removeItem("userMembershipData");
      return null;
    }
  } catch (error) {
    console.log("Error detecting membership:", error);
    return null;
  }
}

// Run membership detection when DOM is ready
if (document.readyState === "loading") {
  console.log("Waiting for DOM to detect membership");
  document.addEventListener("DOMContentLoaded", detectUserMembership);
} else {
  console.log("DOM already loaded, detecting membership now");
  detectUserMembership();
}

// --------------------- Marquee Scroll Direction --------------------- //

function initMarqueeScrollDirection() {
  document
    .querySelectorAll("[data-marquee-scroll-direction-target]")
    .forEach((marquee) => {
      // Query marquee elements
      const marqueeContent = marquee.querySelector(
        "[data-marquee-collection-target]",
      );
      const marqueeScroll = marquee.querySelector(
        "[data-marquee-scroll-target]",
      );
      if (!marqueeContent || !marqueeScroll) return;

      // Get data attributes
      const {
        marqueeSpeed: speed,
        marqueeDirection: direction,
        marqueeDuplicate: duplicate,
        marqueeScrollSpeed: scrollSpeed,
      } = marquee.dataset;

      // Convert data attributes to usable types
      const marqueeSpeedAttr = parseFloat(speed);
      const marqueeDirectionAttr = direction === "right" ? 1 : -1; // 1 for right, -1 for left
      const duplicateAmount = parseInt(duplicate || 0);
      const scrollSpeedAttr = parseFloat(scrollSpeed);
      const speedMultiplier = window.innerWidth < 992 ? 0.5 : 1;

      let marqueeSpeed =
        marqueeSpeedAttr *
        (marqueeContent.offsetWidth / window.innerWidth) *
        speedMultiplier;

      // Precompute styles for the scroll container
      marqueeScroll.style.marginLeft = `${scrollSpeedAttr * -1}%`;
      marqueeScroll.style.width = `${scrollSpeedAttr * 2 + 100}%`;

      // Duplicate marquee content
      if (duplicateAmount > 0) {
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < duplicateAmount; i++) {
          fragment.appendChild(marqueeContent.cloneNode(true));
        }
        marqueeScroll.appendChild(fragment);
      }

      // GSAP animation for marquee content
      const marqueeItems = marquee.querySelectorAll(
        "[data-marquee-collection-target]",
      );
      const animation = gsap
        .to(marqueeItems, {
          xPercent: -100, // Move completely out of view
          repeat: -1,
          duration: marqueeSpeed,
          ease: "linear",
        })
        .totalProgress(0.5);

      // Initialize marquee in the correct direction
      gsap.set(marqueeItems, {
        xPercent: marqueeDirectionAttr === 1 ? 100 : -100,
      });
      animation.timeScale(marqueeDirectionAttr); // Set correct direction
      animation.play(); // Start animation immediately

      // Set initial marquee status
      marquee.setAttribute("data-marquee-status", "normal");

      // ScrollTrigger logic for direction inversion
      ScrollTrigger.create({
        trigger: marquee,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const isInverted = self.direction === 1; // Scrolling down
          const currentDirection = isInverted
            ? -marqueeDirectionAttr
            : marqueeDirectionAttr;

          // Update animation direction and marquee status
          animation.timeScale(currentDirection);
          marquee.setAttribute(
            "data-marquee-status",
            isInverted ? "normal" : "inverted",
          );
        },
      });

      // Extra speed effect on scroll
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: marquee,
          start: "0% 100%",
          end: "100% 0%",
          scrub: 0,
        },
      });

      const scrollStart =
        marqueeDirectionAttr === -1 ? scrollSpeedAttr : -scrollSpeedAttr;
      const scrollEnd = -scrollStart;

      tl.fromTo(
        marqueeScroll,
        { x: `${scrollStart}vw` },
        { x: `${scrollEnd}vw`, ease: "none" },
      );
    });
}

// Initialize Marquee with Scroll Direction (after Webflow ix3)
runAfterWebflowIx3Ready(function () {
  initMarqueeScrollDirection();
  refreshCustomScrollTriggers();
});

// ------------------ accordion ------------------ //

$(".faq--question").on("click", function () {
  // Close other accordions when opening new one
  if (!$(this).hasClass("open")) {
    $(".faq--question.open").click();
  }
  // Save the sibling of the toggle we clicked on
  let sibling = $(this).siblings(".faq--response");
  let animationDuration = 500;

  if ($(this).hasClass("open")) {
    // Close the content div if already open
    sibling.animate({ height: "0px" }, animationDuration);
  } else {
    // Open the content div if already closed
    sibling.css("height", "auto");
    let autoHeight = sibling.height();
    sibling.css("height", "0px");
    sibling.animate({ height: autoHeight }, animationDuration, () => {
      sibling.css("height", "auto");

      // Scroll the page to the accordion, leaving 200 pixels from the top
    });
  }
  // Open and close the toggle div
  $(this).toggleClass("open");
});

// --------------------- hover text buttons --------------------- //

function initButtonCharacterStagger() {
  const offsetIncrement = 0; // Transition offset increment in seconds
  const buttons = document.querySelectorAll("[data-button-animate-chars]");

  buttons.forEach((button) => {
    const text = button.textContent; // Get the button's text content
    button.innerHTML = ""; // Clear the original content

    [...text].forEach((char, index) => {
      const span = document.createElement("span");
      span.textContent = char;
      span.style.transitionDelay = `${index * offsetIncrement}s`;

      // Handle spaces explicitly
      if (char === " ") {
        span.style.whiteSpace = "pre"; // Preserve space width
      }

      button.appendChild(span);
    });
  });
}

// Initialize Button Character Stagger Animation
document.addEventListener("DOMContentLoaded", () => {
  initButtonCharacterStagger();
});

document.addEventListener("DOMContentLoaded", function () {
  // Get the trigger element
  const trigger = document.querySelector(".efficient--protector-trigger");

  if (trigger) {
    trigger.addEventListener("click", function () {
      // Get all elements that need the class toggled
      const elements = [
        document.querySelector(".efficient--protector-trigger"),
        document.querySelector(".circle"),
        document.querySelector(".efficient--img-1"),
        document.querySelector(".efficient--img-2"),
        document.querySelector(".overflow--active"),
        ...document.querySelectorAll(".efficient--trigger"), // Get ALL efficient--trigger elements
      ];

      // Toggle the is--active class on each element
      elements.forEach((element) => {
        if (element) {
          element.classList.toggle("is--active");
        }
      });
    });
  }

  // Initialize Swiper with fade effect for Awards slider
  const awardsSwiper = new Swiper(".is--awards-slider", {
    // Enable fade effect
    effect: "fade",

    // Fade effect settings
    fadeEffect: {
      crossFade: true,
    },

    // Autoplay settings
    autoplay: {
      delay: 5000, // 5 seconds between slides
      disableOnInteraction: false, // Continue autoplay after user interaction
    },

    // Navigation arrows
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },

    // Pagination dots
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },

    // Loop through slides
    loop: true,

    // Speed of transition
    speed: 1000, // 1 second fade transition

    // Allow touch/drag navigation
    allowTouchMove: true,

    // Keyboard navigation
    keyboard: {
      enabled: true,
    },

    // Callbacks
    on: {
      slideChange: function () {
        console.log("Awards slide changed to:", this.activeIndex);
      },
    },
  });

  // Optional: Pause autoplay on hover
  const awardsContainer = document.querySelector(".is--awards-slider");
  if (awardsContainer) {
    awardsContainer.addEventListener("mouseenter", () => {
      awardsSwiper.autoplay.stop();
    });

    awardsContainer.addEventListener("mouseleave", () => {
      awardsSwiper.autoplay.start();
    });
  }

  // Initialize Academy Swiper for mobile only (below 992px)
  const academySwiper = new Swiper(".is--academy-slider", {
    // Show 1 slide per view
    slidesPerView: 1,

    // Gap between slides
    spaceBetween: 16, // 1rem = 16px

    // Only enable on mobile screens
    breakpoints: {
      // Below 992px - enable swiper
      0: {
        enabled: true,
        slidesPerView: 1,
        spaceBetween: 16,
      },
      // 992px and above - disable swiper
      992: {
        enabled: false,
      },
    },

    // Navigation arrows - unique to academy slider
    navigation: {
      nextEl: ".is--academy-slider .swiper-button-next",
      prevEl: ".is--academy-slider .swiper-button-prev",
    },

    // Pagination dots - unique to academy slider
    pagination: {
      el: ".is--academy-slider .swiper-pagination",
      clickable: true,
    },

    // Allow touch/drag navigation
    allowTouchMove: true,

    // Speed of transition
    speed: 300,

    // Callbacks
    on: {
      slideChange: function () {
        console.log("Academy slide changed to:", this.activeIndex);
      },
    },
  });

  // Initialize Insights Swiper for mobile only (below 992px)
  const insightsSwiper = new Swiper(".is--insights-slider", {
    // Show 1 slide per view
    slidesPerView: 1,

    // Gap between slides
    spaceBetween: 16, // 1rem = 16px

    // Only enable on mobile screens
    breakpoints: {
      // Below 992px - enable swiper
      0: {
        enabled: true,
        slidesPerView: 1,
        spaceBetween: 16,
      },
      // 992px and above - disable swiper
      992: {
        enabled: false,
      },
    },

    // Navigation arrows - unique to insights slider
    navigation: {
      nextEl: ".is--insights-slider .swiper-button-next",
      prevEl: ".is--insights-slider .swiper-button-prev",
    },

    // Pagination dots - unique to insights slider
    pagination: {
      el: ".is--insights-slider .swiper-pagination",
      clickable: true,
    },

    // Allow touch/drag navigation
    allowTouchMove: true,

    // Speed of transition
    speed: 300,

    // Callbacks
    on: {
      slideChange: function () {
        console.log("Insights slide changed to:", this.activeIndex);
      },
    },
  });

  // Initialize Problem Swiper with responsive settings
  const problemSliderElement = document.querySelector(".is--problem-slider");

  if (problemSliderElement) {
    console.log("Problem slider element found:", problemSliderElement);

    const problemSwiper = new Swiper(".is--problem-slider", {
      // Default settings for mobile
      slidesPerView: 1,
      spaceBetween: 16, // 1rem = 16px
      slidesPerGroup: 1, // Move by 1 slide

      // Responsive breakpoints
      breakpoints: {
        // Mobile: below 992px
        0: {
          slidesPerView: 1,
          spaceBetween: 16,
          slidesPerGroup: 1,
        },
        // Desktop: 992px and above
        992: {
          slidesPerView: 3,
          spaceBetween: 16,
          slidesPerGroup: 1, // Move by 1 slide at a time
        },
      },

      // Navigation arrows - unique to problem slider
      navigation: {
        nextEl: ".is--problem-slider .swiper-button-next",
        prevEl: ".is--problem-slider .swiper-button-prev",
      },

      // Pagination dots - unique to problem slider
      pagination: {
        el: ".is--problem-slider .swiper-pagination",
        clickable: true,
      },

      // Allow touch/drag navigation
      allowTouchMove: true,

      // Speed of transition
      speed: 300,

      // Callbacks
      on: {
        init: function () {
          console.log("Problem Swiper initialized successfully");
          updateSlideOpacity(this);
        },
        slideChange: function () {
          console.log("Problem slide changed to:", this.activeIndex);
          updateSlideOpacity(this);
        },
        slideChangeTransitionEnd: function () {
          // Update opacity after transition completes
          updateSlideOpacity(this);
        },
        breakpoint: function (swiper, breakpointParams) {
          console.log("Problem Swiper breakpoint changed:", breakpointParams);
          updateSlideOpacity(swiper);
        },
      },
    });

    console.log("Problem Swiper instance:", problemSwiper);
  } else {
    console.error("Problem slider element not found!");
  }

  // Function to update slide opacity for problem slider
  function updateSlideOpacity(swiper) {
    const slides = swiper.slides;
    const isDesktop = window.innerWidth >= 992;

    if (isDesktop) {
      // On desktop, check which slides are actually visible in the viewport
      slides.forEach((slide, index) => {
        const slideRect = slide.getBoundingClientRect();
        const containerRect = swiper.el.getBoundingClientRect();

        // Check if slide is at least partially visible in the container
        const isPartiallyVisible =
          slideRect.left < containerRect.right &&
          slideRect.right > containerRect.left;

        // Check if slide is mostly visible (more than 50% visible)
        const slideLeft = Math.max(slideRect.left, containerRect.left);
        const slideRight = Math.min(slideRect.right, containerRect.right);
        const visibleWidth = Math.max(0, slideRight - slideLeft);
        const slideWidth = slideRect.width;
        const isMostlyVisible = visibleWidth > slideWidth * 0.5;

        // Set opacity based on visibility
        if (isMostlyVisible) {
          slide.style.opacity = "1";
        } else if (isPartiallyVisible) {
          slide.style.opacity = "0.5";
        } else {
          slide.style.opacity = "0.5";
        }
      });
    } else {
      // On mobile, only active slide is fully opaque
      slides.forEach((slide, index) => {
        slide.style.opacity = slide.classList.contains("swiper-slide-active")
          ? "1"
          : "0.5";
      });
    }
  }

  // Efficient Trigger Hover Functionality
  $(".efficient--trigger").on("mouseenter", function () {
    // Get the number from the trigger's class (e.g., "is--1", "is--2", etc.)
    const triggerClasses = $(this).attr("class").split(" ");
    const numberClass = triggerClasses.find((cls) => cls.startsWith("is--"));

    if (numberClass) {
      // Hide all content elements first
      $(".efficient--trigger-content").css("opacity", "0");

      // Show the corresponding content element
      $(`.efficient--trigger-content.${numberClass}`).css("opacity", "1");

      console.log(
        `Hovered ${numberClass}, showing content with ${numberClass}`,
      );
    }
  });

  $(".efficient--trigger").on("mouseleave", function () {
    // Hide all content elements when mouse leaves
    $(".efficient--trigger-content").css("opacity", "0");
    console.log("Mouse left trigger, hiding all content");
  });
});

// ------------------------- mobile menu ------------------------- //

document.addEventListener("DOMContentLoaded", () => {
  const menuTrigger = document.querySelector(".menu--trigger");
  const menuToOpen = document.querySelector(".menu--to-open");
  const menuToClose = document.querySelector(".menu--to-close");
  const navbarMenu = document.querySelector(".navbar--menu");
  const navbar = document.querySelector(".navbar");
  const navbarBg = document.querySelector(".navbar--bg");

  let isMenuOpen = false;

  console.log("Mobile menu elements found:");
  console.log("Menu trigger:", menuTrigger);
  console.log("Menu to open:", menuToOpen);
  console.log("Menu to close:", menuToClose);
  console.log("Navbar menu:", navbarMenu);
  console.log("Navbar:", navbar);

  // Initialize menu functionality for all screens
  function initMobileMenu() {
    // Set initial state
    if (menuToOpen) {
      gsap.set(menuToOpen, { y: 0, opacity: 1 });
    }
    if (menuToClose) {
      gsap.set(menuToClose, { y: "1rem", opacity: 0 });
    }
    if (navbarMenu) {
      gsap.set(navbarMenu, { y: "-100vh" });
    }
  }

  // Initialize on load
  initMobileMenu();

  function openMenu() {
    if (isMenuOpen) return;

    console.log("Opening mobile menu");
    isMenuOpen = true;

    // Lock body scroll
    document.body.style.overflow = "hidden";

    // Animate menu trigger icons
    if (menuToOpen) {
      gsap.to(menuToOpen, {
        y: "-1rem",
        opacity: 0,
        duration: 0.3,
        ease: "power4.out",
      });
    }

    if (menuToClose) {
      gsap.to(menuToClose, {
        y: 0,
        opacity: 1,
        duration: 0.3,
        ease: "power4.out",
      });
    }

    // Show navbar menu
    if (navbarMenu) {
      gsap.set(navbarMenu, { display: "flex" });
      gsap.to(navbarMenu, {
        y: "0vh",
        duration: 0.4,
        ease: "power4.out",
      });
    }

    // Animate navbar stagger elements
    const navbarStaggerElements = document.querySelectorAll(
      '[animation="navbarstagger"]',
    );
    console.log("Navbar stagger elements found:", navbarStaggerElements.length);
    if (navbarStaggerElements.length > 0) {
      console.log("Animating navbar stagger elements:", navbarStaggerElements);
      gsap.set(navbarStaggerElements, { opacity: 0 });
      gsap.to(navbarStaggerElements, {
        opacity: 1,
        duration: 0.3,
        stagger: 0.05,
        ease: "power4.out",
        delay: 0.2, // Start after menu slides in
      });
    } else {
      console.log(
        "No navbar stagger elements found with [animation='navbarstagger']",
      );
    }

    // Animate navlink elements with stagger
    const navlinkElements = document.querySelectorAll('[animation="navlink"]');
    console.log("Navlink elements found:", navlinkElements.length);
    if (navlinkElements.length > 0) {
      console.log("Animating navlink elements:", navlinkElements);
      gsap.set(navlinkElements, { y: "1rem", opacity: 0 });
      gsap.to(navlinkElements, {
        y: 0,
        opacity: 1,
        duration: 0.6,
        stagger: 0.02,
        ease: "power4.out",
        delay: 0.2, // Start after menu slides in
      });
    } else {
      console.log("No navlink elements found with [animation='navlink']");
    }

    // Change navbar font color
    if (navbar) {
      gsap.to(navbar, {
        color: "#f3efe4",
        duration: 0.3,
        ease: "power4.out",
      });
    }
  }

  function closeMenu() {
    if (!isMenuOpen) return;

    console.log("Closing mobile menu");
    isMenuOpen = false;

    // Unlock body scroll
    document.body.style.overflow = "";

    // Animate menu trigger icons back
    if (menuToOpen) {
      gsap.to(menuToOpen, {
        y: 0,
        opacity: 1,
        duration: 0.3,
        ease: "power4.out",
      });
    }

    if (menuToClose) {
      gsap.to(menuToClose, {
        y: "1rem",
        opacity: 0,
        duration: 0.3,
        ease: "power4.out",
      });
    }

    // Animate navbar stagger elements out
    const navbarStaggerElements = document.querySelectorAll(
      '[animation="navbarstagger"]',
    );
    console.log(
      "Closing - navbar stagger elements found:",
      navbarStaggerElements.length,
    );
    if (navbarStaggerElements.length > 0) {
      gsap.to(navbarStaggerElements, {
        opacity: 0,
        duration: 0.2,
        stagger: 0.05,
        ease: "power2.in",
      });
    }

    // Animate navlink elements out
    const navlinkElements = document.querySelectorAll('[animation="navlink"]');
    console.log("Closing - navlink elements found:", navlinkElements.length);
    if (navlinkElements.length > 0) {
      gsap.to(navlinkElements, {
        y: "1rem",
        opacity: 0,
        duration: 0.2,
        stagger: 0.05,
        ease: "power2.in",
      });
    }

    // Hide navbar menu
    if (navbarMenu) {
      gsap.to(navbarMenu, {
        y: "-100vh",
        duration: 0.4,
        ease: "power2.in",
        delay: 0.1, // Slight delay to let stagger elements fade out first
        onComplete: () => {
          gsap.set(navbarMenu, { display: "none" });
        },
      });
    }

    // Sync navbar with scroll state (works with Navbar Scroll Animation)
    if (navbar) {
      const scrollThreshold = window.innerHeight * 0.5; // 50vh - matches scroll animation
      const isScrolled = window.scrollY >= scrollThreshold;
      if (isScrolled) {
        gsap.to(navbar, {
          color: "#243f3e",
          duration: 0.3,
          ease: "power4.out",
        });
        if (navbarBg) {
          gsap.to(navbarBg, {
            opacity: 1,
            duration: 0.3,
            ease: "power4.out",
          });
        }
      } else {
        gsap.to(navbar, {
          clearProps: "color",
          duration: 0.3,
          ease: "power4.out",
        });
        if (navbarBg) {
          gsap.to(navbarBg, {
            opacity: 0,
            duration: 0.3,
            ease: "power4.out",
          });
        }
      }
    }
  }

  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  // Add click event to menu trigger (works on all screens)
  if (menuTrigger) {
    menuTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleMenu();
    });
  }

  // Close menu when clicking outside (for all screens)
  document.addEventListener("click", (e) => {
    if (
      isMenuOpen &&
      navbarMenu &&
      !navbarMenu.contains(e.target) &&
      !menuTrigger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // Close menu on escape key (for all screens)
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isMenuOpen) {
      closeMenu();
    }
  });

  // Close menu when internal links inside .navbar--menu are clicked
  if (navbarMenu) {
    navbarMenu.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (link && link.href) {
        const href = link.getAttribute("href") || "";
        const isHashLink = href.startsWith("#");
        const isInternalPath = href.startsWith("/") && !href.startsWith("//");
        const isSameOrigin =
          link.hostname === window.location.hostname || link.hostname === "";
        if (isHashLink || (isInternalPath && isSameOrigin)) {
          closeMenu();
        }
      }
    });
  }

  // Handle window resize - re-initialize menu state
  window.addEventListener("resize", () => {
    // Re-initialize menu state on resize
    if (!isMenuOpen) {
      initMobileMenu();
    }
  });
});

// --------------------- Navbar Dropdown Animation --------------------- //

document.addEventListener("DOMContentLoaded", () => {
  const navbar = document.querySelector(".navbar");
  const navDropdowns = document.querySelectorAll(".nav--dropdown");
  const navLinks = document.querySelectorAll(".nav--link");
  const navMenu = document.querySelector(".nav--menu");
  const dropdownBg = document.querySelector(".dropdown--bg");

  let currentOpenDropdown = null;
  let isDropdownOpen = false;
  let closeDropdownTimeout = null;

  // Set initial states for all dropdowns
  navDropdowns.forEach((dropdown) => {
    const dropdownList = dropdown.querySelector(".nav--dropdown-list");

    if (dropdownList) {
      gsap.set(dropdownList, { height: 0, overflow: "hidden" });
    }
  });

  // Set initial state for dropdown background
  if (dropdownBg) {
    gsap.set(dropdownBg, {
      backdropFilter: "blur(0rem)",
      opacity: 0,
    });
  }

  // Function to open a dropdown
  function openDropdown(dropdown) {
    if (currentOpenDropdown === dropdown) return;

    // Close any currently open dropdown first
    if (currentOpenDropdown) {
      closeDropdown(currentOpenDropdown, false);
    }

    currentOpenDropdown = dropdown;
    isDropdownOpen = true;

    // Disable scrolling
    document.body.style.overflow = "hidden";

    const dropdownList = dropdown.querySelector(".nav--dropdown-list");
    const dropdownTrigger = dropdown.querySelector(".nav--dropdown-trigger");

    // Fade out all other nav dropdown triggers and nav links (not the current one)
    navDropdowns.forEach((otherDropdown) => {
      if (otherDropdown !== dropdown) {
        const otherTrigger = otherDropdown.querySelector(
          ".nav--dropdown-trigger",
        );
        if (otherTrigger) {
          gsap.killTweensOf(otherTrigger);
          gsap.to(otherTrigger, {
            opacity: 0.4,
            duration: 0.3,
            ease: "power2.out",
          });
        }
      }
    });

    navLinks.forEach((link) => {
      gsap.killTweensOf(link);
      gsap.to(link, {
        opacity: 0.4,
        duration: 0.3,
        ease: "power2.out",
      });
    });

    // Add active class to navbar
    if (navbar) {
      navbar.classList.add("is--dropdownactive");
    }

    // Animate dropdown background blur and opacity
    if (dropdownBg) {
      gsap.killTweensOf(dropdownBg);
      gsap.to(dropdownBg, {
        backdropFilter: "blur(6.25rem)",
        opacity: 1,
        duration: 0.4,
        ease: "power2.out",
      });
    }

    // Animate dropdown list height (0 to auto)
    if (dropdownList) {
      // Kill any existing animations on this element
      gsap.killTweensOf(dropdownList);

      // Get the auto height by temporarily setting height to auto
      const currentHeight = dropdownList.offsetHeight;
      gsap.set(dropdownList, { height: "auto", overflow: "hidden" });
      const autoHeight = dropdownList.offsetHeight;
      gsap.set(dropdownList, { height: currentHeight });

      // Animate to auto height
      gsap.to(dropdownList, {
        height: autoHeight,
        duration: 0.4,
        ease: "power2.out",
        onComplete: () => {
          gsap.set(dropdownList, { height: "auto", overflow: "visible" });
        },
      });
    }
  }

  // Function to close a dropdown
  function closeDropdown(dropdown, clearCurrent = true) {
    if (!dropdown) return;

    if (closeDropdownTimeout) {
      clearTimeout(closeDropdownTimeout);
      closeDropdownTimeout = null;
    }

    const dropdownList = dropdown.querySelector(".nav--dropdown-list");

    // Kill any existing animations
    if (dropdownList) {
      gsap.killTweensOf(dropdownList);
    }

    // Re-enable scrolling
    document.body.style.overflow = "";

    // Restore opacity to all nav dropdown triggers and nav links
    navDropdowns.forEach((otherDropdown) => {
      const otherTrigger = otherDropdown.querySelector(
        ".nav--dropdown-trigger",
      );
      if (otherTrigger) {
        gsap.killTweensOf(otherTrigger);
        gsap.to(otherTrigger, {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        });
      }
    });

    navLinks.forEach((link) => {
      gsap.killTweensOf(link);
      gsap.to(link, {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    });

    // Reset dropdown background blur and opacity
    if (dropdownBg) {
      gsap.killTweensOf(dropdownBg);
      gsap.to(dropdownBg, {
        backdropFilter: "blur(0rem)",
        opacity: 0,
        duration: 0.3,
        ease: "power2.out",
      });
    }

    // Animate dropdown list height back to 0
    if (dropdownList) {
      gsap.to(dropdownList, {
        height: 0,
        duration: 0.3,
        ease: "power2.in",
        onComplete: () => {
          gsap.set(dropdownList, { overflow: "hidden" });
          // Remove active class only if no dropdown is currently open
          if (!currentOpenDropdown && navbar) {
            navbar.classList.remove("is--dropdownactive");
          }
        },
      });
    } else {
      // If no dropdown list, remove class only if no dropdown is open
      if (!currentOpenDropdown && navbar) {
        navbar.classList.remove("is--dropdownactive");
      }
    }

    if (clearCurrent) {
      currentOpenDropdown = null;
      isDropdownOpen = false;
    }
  }

  // Add hover listeners to each dropdown
  navDropdowns.forEach((dropdown) => {
    const dropdownZone = dropdown.parentElement || dropdown;
    const dropdownList = dropdown.querySelector(".nav--dropdown-list");

    const cancelClose = () => {
      if (closeDropdownTimeout) {
        clearTimeout(closeDropdownTimeout);
        closeDropdownTimeout = null;
      }
    };

    // Open when hovering the trigger (or any part of .nav--dropdown)
    dropdown.addEventListener("mouseenter", () => {
      cancelClose();
      openDropdown(dropdown);
    });

    // Cancel close when re-entering the parent wrapper
    dropdownZone.addEventListener("mouseenter", cancelClose);

    // Cancel close when entering the list (list is often position:absolute, so leaving trigger fires leave before we reach list)
    if (dropdownList) {
      dropdownList.addEventListener("mouseenter", cancelClose);
    }

    // Close when leaving the parent .nav--dropdown wrapper
    dropdownZone.addEventListener("mouseleave", (e) => {
      const relatedTarget = e.relatedTarget;
      const isMovingToBackdrop =
        dropdownBg &&
        (relatedTarget === dropdownBg || dropdownBg.contains(relatedTarget));
      const leftZone = !relatedTarget || !dropdownZone.contains(relatedTarget);
      if (leftZone && !isMovingToBackdrop) {
        closeDropdownTimeout = setTimeout(() => {
          closeDropdown(dropdown);
          closeDropdownTimeout = null;
        }, 180);
      }
    });
  });

  // When leaving the dropdown backdrop, close if pointer is not going back into this dropdown (zone or list)
  if (dropdownBg) {
    dropdownBg.addEventListener("mouseleave", (e) => {
      if (!currentOpenDropdown) return;
      const relatedTarget = e.relatedTarget;
      const dropdownZone =
        currentOpenDropdown.parentElement || currentOpenDropdown;
      const stillInDropdown =
        relatedTarget &&
        (dropdownZone.contains(relatedTarget) ||
          currentOpenDropdown.contains(relatedTarget));
      if (!stillInDropdown) {
        if (closeDropdownTimeout) clearTimeout(closeDropdownTimeout);
        closeDropdownTimeout = null;
        closeDropdown(currentOpenDropdown);
      }
    });
  }

  // Add hover listeners to nav links (close dropdown and apply opacity effect)
  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      // Don't close dropdown when hovering a link inside the open dropdown (e.g. "Buy a listing")
      const isLinkInsideOpenDropdown =
        currentOpenDropdown && currentOpenDropdown.contains(link);
      if (currentOpenDropdown && !isLinkInsideOpenDropdown) {
        closeDropdown(currentOpenDropdown);
      }

      // Only fade other items when this link is not inside an open dropdown
      if (!isLinkInsideOpenDropdown) {
        // Fade out all other nav links
        navLinks.forEach((otherLink) => {
          if (otherLink !== link) {
            gsap.killTweensOf(otherLink);
            gsap.to(otherLink, {
              opacity: 0.4,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        });

        // Fade out all dropdown triggers
        navDropdowns.forEach((dropdown) => {
          const trigger = dropdown.querySelector(".nav--dropdown-trigger");
          if (trigger) {
            gsap.killTweensOf(trigger);
            gsap.to(trigger, {
              opacity: 0.4,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        });
      } else {
        // Link is inside the open dropdown: hovered link goes to 1, others in dropdown stay 0.4
        gsap.killTweensOf(link);
        gsap.to(link, {
          opacity: 1,
          duration: 0.2,
          ease: "power2.out",
        });
        navLinks.forEach((otherLink) => {
          if (otherLink !== link && currentOpenDropdown?.contains(otherLink)) {
            gsap.killTweensOf(otherLink);
            gsap.to(otherLink, {
              opacity: 0.4,
              duration: 0.2,
              ease: "power2.out",
            });
          }
        });
      }
    });

    link.addEventListener("mouseleave", (e) => {
      // Check if we're leaving to go to another nav item
      const relatedTarget = e.relatedTarget;
      const isGoingToNavItem =
        navMenu &&
        navMenu.contains(relatedTarget) &&
        (Array.from(navLinks).some((l) => l.contains(relatedTarget)) ||
          Array.from(navDropdowns).some((d) => d.contains(relatedTarget)));

      // If this link is inside the open dropdown and we're moving elsewhere in the nav, set it back to 0.4
      const isLinkInsideOpenDropdown =
        currentOpenDropdown && currentOpenDropdown.contains(link);
      if (isLinkInsideOpenDropdown && isGoingToNavItem) {
        gsap.killTweensOf(link);
        gsap.to(link, {
          opacity: 0.4,
          duration: 0.2,
          ease: "power2.out",
        });
      }

      if (!isGoingToNavItem) {
        // Restore opacity to all nav links
        navLinks.forEach((otherLink) => {
          gsap.killTweensOf(otherLink);
          gsap.to(otherLink, {
            opacity: 1,
            duration: 0.3,
            ease: "power2.out",
          });
        });

        // Restore opacity to all dropdown triggers
        navDropdowns.forEach((dropdown) => {
          const trigger = dropdown.querySelector(".nav--dropdown-trigger");
          if (trigger) {
            gsap.killTweensOf(trigger);
            gsap.to(trigger, {
              opacity: 1,
              duration: 0.3,
              ease: "power2.out",
            });
          }
        });
      }
    });
  });

  // Close dropdown and restore opacity when hovering outside the nav menu
  if (navMenu) {
    navMenu.addEventListener("mouseleave", () => {
      if (currentOpenDropdown) {
        closeDropdown(currentOpenDropdown);
      }

      // Restore opacity to all nav links
      navLinks.forEach((link) => {
        gsap.killTweensOf(link);
        gsap.to(link, {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        });
      });

      // Restore opacity to all dropdown triggers
      navDropdowns.forEach((dropdown) => {
        const trigger = dropdown.querySelector(".nav--dropdown-trigger");
        if (trigger) {
          gsap.killTweensOf(trigger);
          gsap.to(trigger, {
            opacity: 1,
            duration: 0.3,
            ease: "power2.out",
          });
        }
      });
    });
  }

  // Close dropdown on escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && currentOpenDropdown) {
      closeDropdown(currentOpenDropdown);
    }
  });
});

// --------------------- Navbar Scroll Animation --------------------- //

runAfterWebflowIx3Ready(function () {
  const navbar = document.querySelector(".navbar");
  const navbarBg = document.querySelector(".navbar--bg");

  if (navbar && navbarBg) {
    // Create a timeline for the navbar scroll animation
    gsap
      .timeline({
        scrollTrigger: {
          trigger: "body", // Trigger on the body element
          start: "50vh top", // Start when scrolled 50vh
          end: "51vh top", // End shortly after for smooth transition
          scrub: 0.5, // Smooth scrubbing effect - animation follows scroll
          onEnter: () => console.log("Navbar animation: scrolled past 50vh"),
          onLeaveBack: () =>
            console.log("Navbar animation: scrolled back above 50vh"),
        },
      })
      .to(
        navbar,
        {
          color: "#243f3e",
          duration: 0.3,
          ease: "power2.out",
        },
        0,
      )
      .to(
        navbarBg,
        {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        },
        0,
      );

    refreshCustomScrollTriggers();
  }
});

// --------------------- Vimeo Video Background --------------------- //

function initVimeoBGVideo() {
  // Select all elements that have [data-vimeo-bg-init]
  const vimeoPlayers = document.querySelectorAll("[data-vimeo-bg-init]");
  const canHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  vimeoPlayers.forEach(function (vimeoElement, index) {
    const vimeoVideoID = vimeoElement.getAttribute("data-vimeo-video-id");
    if (!vimeoVideoID) return;

    // Card videos (.is--marketplace) are only visible on hover:
    // load the player when the card nears the viewport, play on hover only.
    // Touch devices have no hover, so they keep the static image.
    const hoverCard = vimeoElement.classList.contains("is--marketplace")
      ? vimeoElement.closest(".card--item")
      : null;
    if (!hoverCard) {
      setupVimeoBGPlayer(vimeoElement, index, vimeoVideoID, false);
      return;
    }
    if (!canHover) return;

    let controls = null;
    function ensurePlayer() {
      if (!controls) {
        controls = setupVimeoBGPlayer(vimeoElement, index, vimeoVideoID, true);
      }
      return controls;
    }

    const nearViewportObserver = new IntersectionObserver(
      function (entries) {
        if (entries.some((entry) => entry.isIntersecting)) {
          ensurePlayer();
          nearViewportObserver.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    nearViewportObserver.observe(vimeoElement);

    hoverCard.addEventListener("mouseenter", function () {
      ensurePlayer().play();
    });
    hoverCard.addEventListener("mouseleave", function () {
      if (controls) controls.pause();
    });
  });
}

function setupVimeoBGPlayer(vimeoElement, index, vimeoVideoID, playOnHover) {
  // Add Vimeo URL ID to the iframe [src]
  // Looks like: https://player.vimeo.com/video/1019191082
  // Keep muted + no chrome for background use, but avoid background=1
  // so the Player API can unmute when the sound button is clicked.
  // autopause=0 is required: without background=1, Vimeo pauses every
  // other player on the page as soon as one starts playing.
  const vimeoVideoURL = `https://player.vimeo.com/video/${vimeoVideoID}?api=1&autoplay=0&autopause=0&loop=1&muted=1&controls=0&title=0&byline=0&portrait=0`;
  vimeoElement.querySelector("iframe").setAttribute("src", vimeoVideoURL);

  // Assign an ID to each element
  const videoIndexID = "vimeo-bg-index-" + index;
  vimeoElement.setAttribute("id", videoIndexID);
  // Background videos always start muted for autoplay policies
  if (!vimeoElement.hasAttribute("data-vimeo-muted")) {
    vimeoElement.setAttribute("data-vimeo-muted", "true");
  }

  const iframeID = vimeoElement.id;
  const player = new Vimeo.Player(iframeID);

  let videoAspectRatio;

  // Update Aspect Ratio if [data-vimeo-update-size="true"]
  if (vimeoElement.getAttribute("data-vimeo-update-size") === "true") {
    player.getVideoWidth().then(function (width) {
      player.getVideoHeight().then(function (height) {
        videoAspectRatio = height / width;
        const beforeEl = vimeoElement.querySelector(".vimeo-bg__before");
        if (beforeEl) {
          beforeEl.style.paddingTop = videoAspectRatio * 100 + "%";
        }
      });
    });
  }

  // Function to adjust video sizing
  let lastAppliedWidth = null;

  function adjustVideoSizing() {
    const containerAspectRatio =
      (vimeoElement.offsetHeight / vimeoElement.offsetWidth) * 100;

    const iframeWrapper = vimeoElement.querySelector(
      ".vimeo-bg__iframe-wrapper",
    );
    if (iframeWrapper && videoAspectRatio) {
      let newWidth = "";
      if (containerAspectRatio > videoAspectRatio * 100) {
        // Round to avoid sub-pixel jitter on continuous resizes
        newWidth =
          ((containerAspectRatio / (videoAspectRatio * 100)) * 100).toFixed(2) +
          "%";
      }
      // Only touch the DOM when the value actually changed
      if (newWidth !== lastAppliedWidth) {
        lastAppliedWidth = newWidth;
        iframeWrapper.style.width = newWidth;
      }
    }
  }

  // Adjust video sizing initially
  if (vimeoElement.getAttribute("data-vimeo-update-size") === "true") {
    adjustVideoSizing();
    player.getVideoWidth().then(function () {
      player.getVideoHeight().then(function () {
        adjustVideoSizing();
      });
    });
  } else {
    adjustVideoSizing();
  }

  // Adjust video sizing whenever the container changes size
  // (window resize, animations, layout shifts, etc.)
  // Coalesce observer callbacks to one update per frame to avoid jitter
  let resizeRafId = null;
  const resizeObserver = new ResizeObserver(function () {
    if (resizeRafId) cancelAnimationFrame(resizeRafId);
    resizeRafId = requestAnimationFrame(function () {
      resizeRafId = null;
      adjustVideoSizing();
    });
  });
  resizeObserver.observe(vimeoElement);

  // Loaded
  player.on("play", function () {
    vimeoElement.setAttribute("data-vimeo-loaded", "true");
  });

  // Autoplay (hover-driven players are played/paused by the caller)
  if (playOnHover) {
    // No autoplay
  } else if (vimeoElement.getAttribute("data-vimeo-autoplay") === "false") {
    // Autoplay = false
    player.pause();
  } else {
    // Autoplay = true
    // If paused-by-user === false, do scroll-based autoplay
    if (vimeoElement.getAttribute("data-vimeo-paused-by-user") === "false") {
      function checkVisibility() {
        const rect = vimeoElement.getBoundingClientRect();
        const inView = rect.top < window.innerHeight && rect.bottom > 0;
        inView ? vimeoPlayerPlay() : vimeoPlayerPause();
      }

      // Initial check
      checkVisibility();

      // Handle scroll
      window.addEventListener("scroll", checkVisibility);
    }
  }

  // Function: Play Video
  function vimeoPlayerPlay() {
    vimeoElement.setAttribute("data-vimeo-activated", "true");
    vimeoElement.setAttribute("data-vimeo-playing", "true");
    player.play();
  }

  // Function: Pause Video
  function vimeoPlayerPause() {
    player.pause();
  }

  // Paused
  player.on("pause", function () {
    vimeoElement.setAttribute("data-vimeo-playing", "false");
  });

  // Click: Play
  const playBtn = vimeoElement.querySelector('[data-vimeo-control="play"]');
  if (playBtn) {
    playBtn.addEventListener("click", function () {
      vimeoPlayerPlay();
    });
  }

  // Click: Pause
  const pauseBtn = vimeoElement.querySelector('[data-vimeo-control="pause"]');
  if (pauseBtn) {
    pauseBtn.addEventListener("click", function () {
      vimeoPlayerPause();
      // If paused by user => kill the scroll-based autoplay
      if (vimeoElement.getAttribute("data-vimeo-autoplay") === "true") {
        vimeoElement.setAttribute("data-vimeo-paused-by-user", "true");
        // Removing scroll listener (if you’d like)
        window.removeEventListener("scroll", checkVisibility);
      }
    });
  }

  // Click: Sound on / off
  // Supports [data-vimeo-control="sound|mute"] and .vimeo-bg__sound
  const muteBtns = vimeoElement.querySelectorAll(
    '[data-vimeo-control="sound"], [data-vimeo-control="mute"], .vimeo-bg__sound',
  );
  muteBtns.forEach(function (muteBtn) {
    muteBtn.addEventListener("click", function () {
      const isMuted = vimeoElement.getAttribute("data-vimeo-muted") !== "false";
      if (isMuted) {
        // Enable sound → unmuted (CSS shows 2nd SVG)
        player.setVolume(1);
        player.setMuted(false);
        vimeoElement.setAttribute("data-vimeo-muted", "false");
      } else {
        // Disable sound → muted (CSS shows 1st SVG)
        player.setVolume(0);
        player.setMuted(true);
        vimeoElement.setAttribute("data-vimeo-muted", "true");
      }
    });
  });

  return { play: vimeoPlayerPlay, pause: vimeoPlayerPause };
}

// Initialize Vimeo Background Video
document.addEventListener("DOMContentLoaded", function () {
  initVimeoBGVideo();
});

// --------------------- Vimeo Player --------------------- //

function initVimeoPlayer() {
  // Select all elements that have [data-vimeo-player-init]
  const vimeoPlayers = document.querySelectorAll("[data-vimeo-player-init]");

  vimeoPlayers.forEach(function (vimeoElement, index) {
    // Add Vimeo URL ID to the iframe [src]
    // Looks like: https://player.vimeo.com/video/1019191082
    const vimeoVideoID = vimeoElement.getAttribute("data-vimeo-video-id");
    if (!vimeoVideoID) return;
    const vimeoVideoURL = `https://player.vimeo.com/video/${vimeoVideoID}?api=1&background=1&autoplay=0&loop=0&muted=1`;
    vimeoElement.querySelector("iframe").setAttribute("src", vimeoVideoURL);

    // Assign an ID to each element
    const videoIndexID = "vimeo-player-advanced-index-" + index;
    vimeoElement.setAttribute("id", videoIndexID);

    const iframeID = vimeoElement.id;
    const player = new Vimeo.Player(iframeID);

    // Update Aspect Ratio if [data-vimeo-update-size="true"]
    if (vimeoElement.getAttribute("data-vimeo-update-size") === "true") {
      player.getVideoWidth().then(function (width) {
        player.getVideoHeight().then(function (height) {
          const beforeEl = vimeoElement.querySelector(".vimeo-player__before");
          if (beforeEl) {
            beforeEl.style.paddingTop = (height / width) * 100 + "%";
          }
        });
      });
    }

    // Update sizing if [data-vimeo-update-size="cover"]
    let videoAspectRatio;

    if (vimeoElement.getAttribute("data-vimeo-update-size") === "cover") {
      player.getVideoWidth().then(function (width) {
        player.getVideoHeight().then(function (height) {
          videoAspectRatio = height / width;
          const beforeEl = vimeoElement.querySelector(".vimeo-player__before");
          if (beforeEl) {
            beforeEl.style.paddingTop = "0%";
          }
          adjustVideoSizing();
        });
      });
    }

    // Function to adjust video sizing (to cover the video)
    let lastAppliedWidth = null;
    let lastAppliedHeight = null;

    function adjustVideoSizing() {
      const containerRatio =
        vimeoElement.offsetHeight / vimeoElement.offsetWidth;

      const iframeWrapper = vimeoElement.querySelector(".vimeo-player__iframe");
      if (iframeWrapper && videoAspectRatio) {
        let newWidth, newHeight;
        if (containerRatio > videoAspectRatio) {
          // Container is taller relative to the video
          // Round to avoid sub-pixel jitter on continuous resizes
          const widthFactor = containerRatio / videoAspectRatio;
          newWidth = (widthFactor * 100).toFixed(2) + "%";
          newHeight = "100%";
        } else {
          // Container is wider relative to the video
          const heightFactor = videoAspectRatio / containerRatio;
          newHeight = (heightFactor * 100).toFixed(2) + "%";
          newWidth = "100%";
        }
        // Only touch the DOM when the values actually changed
        if (newWidth !== lastAppliedWidth || newHeight !== lastAppliedHeight) {
          lastAppliedWidth = newWidth;
          lastAppliedHeight = newHeight;
          iframeWrapper.style.width = newWidth;
          iframeWrapper.style.height = newHeight;
        }
      }
    }

    // Adjust video sizing whenever the container changes size
    // (window resize, animations, layout shifts, etc.)
    // Coalesce observer callbacks to one update per frame to avoid jitter
    if (vimeoElement.getAttribute("data-vimeo-update-size") === "cover") {
      let resizeRafId = null;
      const resizeObserver = new ResizeObserver(function () {
        if (resizeRafId) cancelAnimationFrame(resizeRafId);
        resizeRafId = requestAnimationFrame(function () {
          resizeRafId = null;
          adjustVideoSizing();
        });
      });
      resizeObserver.observe(vimeoElement);
    }

    // Loaded & play
    player.on("play", function () {
      vimeoElement.setAttribute("data-vimeo-loaded", "true");
      vimeoElement.setAttribute("data-vimeo-playing", "true");
    });

    // Autoplay
    if (vimeoElement.getAttribute("data-vimeo-autoplay") === "false") {
      // Autoplay = false
      player.setVolume(1);
      player.pause();
    } else {
      // Autoplay = true
      player.setVolume(0);
      vimeoElement.setAttribute("data-vimeo-muted", "true");

      // If paused-by-user === false, do scroll-based autoplay
      if (vimeoElement.getAttribute("data-vimeo-paused-by-user") === "false") {
        function checkVisibility() {
          const rect = vimeoElement.getBoundingClientRect();
          const inView = rect.top < window.innerHeight && rect.bottom > 0;
          inView ? vimeoPlayerPlay() : vimeoPlayerPause();
        }

        // Initial check
        checkVisibility();

        // Handle scroll
        window.addEventListener("scroll", checkVisibility);
      }
    }

    // Function: Play Video
    function vimeoPlayerPlay() {
      vimeoElement.setAttribute("data-vimeo-activated", "true");
      vimeoElement.setAttribute("data-vimeo-playing", "true");
      player.play();
    }

    // Function: Pause Video
    function vimeoPlayerPause() {
      player.pause();
    }

    // Paused
    player.on("pause", function () {
      vimeoElement.setAttribute("data-vimeo-playing", "false");
    });

    // Click: Play
    const playBtn = vimeoElement.querySelector('[data-vimeo-control="play"]');
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        // Always set volume to 0 first to avoid pop
        player.setVolume(0);
        vimeoPlayerPlay();

        // If muted attribute is 'true', keep volume at 0, else 1
        if (vimeoElement.getAttribute("data-vimeo-muted") === "true") {
          player.setVolume(0);
        } else {
          player.setVolume(1);
        }
      });
    }

    // Click: Pause
    const pauseBtn = vimeoElement.querySelector('[data-vimeo-control="pause"]');
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        vimeoPlayerPause();
        // If paused by user => kill the scroll-based autoplay
        if (vimeoElement.getAttribute("data-vimeo-autoplay") === "true") {
          vimeoElement.setAttribute("data-vimeo-paused-by-user", "true");
          // Removing scroll listener (if you’d like)
          window.removeEventListener("scroll", checkVisibility);
        }
      });
    }

    // Click: Mute
    const muteBtn = vimeoElement.querySelector('[data-vimeo-control="mute"]');
    if (muteBtn) {
      muteBtn.addEventListener("click", function () {
        if (vimeoElement.getAttribute("data-vimeo-muted") === "false") {
          player.setVolume(0);
          vimeoElement.setAttribute("data-vimeo-muted", "true");
        } else {
          player.setVolume(1);
          vimeoElement.setAttribute("data-vimeo-muted", "false");
        }
      });
    }

    // Fullscreen
    // Check if Fullscreen API is supported
    const fullscreenSupported = !!(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      document.mozFullScreenEnabled ||
      document.msFullscreenEnabled
    );

    const fullscreenBtn = vimeoElement.querySelector(
      '[data-vimeo-control="fullscreen"]',
    );

    // Hide the fullscreen button if not supported
    if (!fullscreenSupported && fullscreenBtn) {
      fullscreenBtn.style.display = "none";
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener("click", () => {
        const fullscreenElement = document.getElementById(iframeID);
        if (!fullscreenElement) return;

        const isFullscreen =
          document.fullscreenElement ||
          document.webkitFullscreenElement ||
          document.mozFullScreenElement ||
          document.msFullscreenElement;

        if (isFullscreen) {
          // Exit fullscreen
          vimeoElement.setAttribute("data-vimeo-fullscreen", "false");
          (
            document.exitFullscreen ||
            document.webkitExitFullscreen ||
            document.mozCancelFullScreen ||
            document.msExitFullscreen
          ).call(document);
        } else {
          // Enter fullscreen
          vimeoElement.setAttribute("data-vimeo-fullscreen", "true");
          (
            fullscreenElement.requestFullscreen ||
            fullscreenElement.webkitRequestFullscreen ||
            fullscreenElement.mozRequestFullScreen ||
            fullscreenElement.msRequestFullscreen
          ).call(fullscreenElement);
        }
      });
    }

    const handleFullscreenChange = () => {
      const isFullscreen =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement;

      vimeoElement.setAttribute(
        "data-vimeo-fullscreen",
        isFullscreen ? "true" : "false",
      );
    };

    // Add event listeners for fullscreen changes (with vendor prefixes)
    [
      "fullscreenchange",
      "webkitfullscreenchange",
      "mozfullscreenchange",
      "msfullscreenchange",
    ].forEach((event) => {
      document.addEventListener(event, handleFullscreenChange);
    });

    // Convert seconds to mm:ss
    function secondsTimeSpanToHMS(s) {
      let h = Math.floor(s / 3600);
      s -= h * 3600;
      let m = Math.floor(s / 60);
      s -= m * 60;
      return m + ":" + (s < 10 ? "0" + s : s);
    }

    // Duration
    const vimeoDuration = vimeoElement.querySelector("[data-vimeo-duration]");
    player.getDuration().then(function (duration) {
      if (vimeoDuration) {
        vimeoDuration.textContent = secondsTimeSpanToHMS(duration);
      }
      // Update timeline + progress max
      const timelineAndProgress = vimeoElement.querySelectorAll(
        '[data-vimeo-control="timeline"], progress',
      );
      timelineAndProgress.forEach((el) => {
        el.setAttribute("max", duration);
      });
    });

    // Timeline
    const timelineElem = vimeoElement.querySelector(
      '[data-vimeo-control="timeline"]',
    );
    const progressElem = vimeoElement.querySelector("progress");

    function updateTimelineValue() {
      player.getDuration().then(function () {
        const timeVal = timelineElem.value;
        player.setCurrentTime(timeVal);
        if (progressElem) {
          progressElem.value = timeVal;
        }
      });
    }

    if (timelineElem) {
      ["input", "change"].forEach((evt) => {
        timelineElem.addEventListener(evt, updateTimelineValue);
      });
    }

    // Progress Time & Timeline (timeupdate)
    player.on("timeupdate", function (data) {
      if (timelineElem) {
        timelineElem.value = data.seconds;
      }
      if (progressElem) {
        progressElem.value = data.seconds;
      }
      if (vimeoDuration) {
        vimeoDuration.textContent = secondsTimeSpanToHMS(
          Math.trunc(data.seconds),
        );
      }
    });

    // Hide controls after hover on Vimeo player
    let vimeoHoverTimer;
    vimeoElement.addEventListener("mousemove", function () {
      if (vimeoElement.getAttribute("data-vimeo-hover") === "false") {
        vimeoElement.setAttribute("data-vimeo-hover", "true");
      }
      clearTimeout(vimeoHoverTimer);
      vimeoHoverTimer = setTimeout(vimeoHoverTrue, 3000);
    });

    function vimeoHoverTrue() {
      vimeoElement.setAttribute("data-vimeo-hover", "false");
    }

    // Video Ended
    function vimeoOnEnd() {
      if (vimeoElement.getAttribute("data-vimeo-autoplay") === "false") {
        vimeoElement.setAttribute("data-vimeo-activated", "false");
        vimeoElement.setAttribute("data-vimeo-playing", "false");
        player.unload();
      } else {
        player.play();
      }
    }
    player.on("ended", vimeoOnEnd);
  });
}

// Initialize Vimeo Player
document.addEventListener("DOMContentLoaded", function () {
  initVimeoPlayer();
});

// --------------------- Vimeo Lightbox Advanced --------------------- //

function initVimeoLightboxAdvanced() {
  // Single lightbox container
  const lightbox = document.querySelector("[data-vimeo-lightbox-init]");
  if (!lightbox) return;

  // Open & close buttons
  const openButtons = document.querySelectorAll(
    '[data-vimeo-lightbox-control="open"]',
  );
  const closeButtons = document.querySelectorAll(
    '[data-vimeo-lightbox-control="close"]',
  );

  // Core elements inside lightbox
  let iframe = lightbox.querySelector("iframe"); // ← now let
  const placeholder = lightbox.querySelector(".vimeo-lightbox__placeholder");
  const calcEl = lightbox.querySelector(".vimeo-lightbox__calc");
  const wrapEl = lightbox.querySelector(".vimeo-lightbox__calc-wrap");
  const playerContainer = lightbox.querySelector(
    "[data-vimeo-lightbox-player]",
  );

  // State
  let player = null;
  let currentVideoID = null;
  let videoAspectRatio = null;
  let globalMuted = lightbox.getAttribute("data-vimeo-muted") === "true";
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  const playedOnce = new Set(); // track first play on touch

  // Format time (seconds → "m:ss")
  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60)
      .toString()
      .padStart(2, "0");
    return `${m}:${sec}`;
  }

  // Clamp wrap height
  function clampWrapSize(ar) {
    const w = calcEl.offsetWidth;
    const h = calcEl.offsetHeight;
    wrapEl.style.maxWidth = Math.min(w, h / ar) + "px";
  }

  // Adjust sizing in "cover" mode
  function adjustCoverSizing() {
    if (!videoAspectRatio) return;
    const cH = playerContainer.offsetHeight;
    const cW = playerContainer.offsetWidth;
    const r = cH / cW;
    const wEl = lightbox.querySelector(".vimeo-lightbox__iframe");
    if (r > videoAspectRatio) {
      wEl.style.width = (r / videoAspectRatio) * 100 + "%";
      wEl.style.height = "100%";
    } else {
      wEl.style.height = (videoAspectRatio / r) * 100 + "%";
      wEl.style.width = "100%";
    }
  }

  // Close & pause lightbox
  function closeLightbox() {
    lightbox.setAttribute("data-vimeo-activated", "false");
    if (player) {
      player.pause();
      lightbox.setAttribute("data-vimeo-playing", "false");
    }
  }

  // Wire Escape key & close buttons
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
  closeButtons.forEach((btn) => btn.addEventListener("click", closeLightbox));

  // Setup Vimeo Player event handlers
  function setupPlayerEvents() {
    // Hide placeholder when playback starts
    player.on("play", () => {
      lightbox.setAttribute("data-vimeo-loaded", "true");
      lightbox.setAttribute("data-vimeo-playing", "true");
    });
    // Close on video end
    player.on("ended", closeLightbox);

    // Paused
    player.on("pause", () => {
      lightbox.setAttribute("data-vimeo-playing", "false");
    });

    // Duration UI
    const durEl = lightbox.querySelector("[data-vimeo-duration]");
    player.getDuration().then((d) => {
      if (durEl) durEl.textContent = formatTime(d);
      lightbox
        .querySelectorAll('[data-vimeo-control="timeline"],progress')
        .forEach((el) => (el.max = d));
    });

    // Timeline & progress updates
    const tl = lightbox.querySelector('[data-vimeo-control="timeline"]');
    const pr = lightbox.querySelector("progress");
    player.on("timeupdate", (data) => {
      if (tl) tl.value = data.seconds;
      if (pr) pr.value = data.seconds;
      if (durEl) durEl.textContent = formatTime(Math.trunc(data.seconds));
    });
    if (tl) {
      ["input", "change"].forEach((evt) =>
        tl.addEventListener(evt, (e) => {
          const v = e.target.value;
          player.setCurrentTime(v);
          if (pr) pr.value = v;
        }),
      );
    }

    // Hover → hide controls after a timeout
    let hoverTimer;
    playerContainer.addEventListener("mousemove", () => {
      lightbox.setAttribute("data-vimeo-hover", "true");
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => {
        lightbox.setAttribute("data-vimeo-hover", "false");
      }, 3000);
    });

    // Fullscreen toggle on player container
    const fsBtn = lightbox.querySelector('[data-vimeo-control="fullscreen"]');
    if (fsBtn) {
      const isFS = () =>
        document.fullscreenElement || document.webkitFullscreenElement;
      if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
        fsBtn.style.display = "none";
      }
      fsBtn.addEventListener("click", () => {
        if (isFS()) {
          lightbox.setAttribute("data-vimeo-fullscreen", "false");
          (document.exitFullscreen || document.webkitExitFullscreen).call(
            document,
          );
        } else {
          lightbox.setAttribute("data-vimeo-fullscreen", "true");
          (
            playerContainer.requestFullscreen ||
            playerContainer.webkitRequestFullscreen
          ).call(playerContainer);
        }
      });
      ["fullscreenchange", "webkitfullscreenchange"].forEach((evt) =>
        document.addEventListener(evt, () =>
          lightbox.setAttribute(
            "data-vimeo-fullscreen",
            isFS() ? "true" : "false",
          ),
        ),
      );
    }
  }

  // Run sizing logic
  async function runSizing() {
    const mode = lightbox.getAttribute("data-vimeo-update-size");
    const w = await player.getVideoWidth();
    const h = await player.getVideoHeight();
    const ar = h / w;
    const bef = lightbox.querySelector(".vimeo-lightbox__before");

    if (mode === "true") {
      if (bef) bef.style.paddingTop = ar * 100 + "%";
      clampWrapSize(ar);
    } else if (mode === "cover") {
      videoAspectRatio = ar;
      if (bef) bef.style.paddingTop = "0%";
      adjustCoverSizing();
    } else {
      clampWrapSize(ar);
    }
  }

  // Re-run sizing on viewport resize
  window.addEventListener("resize", () => {
    if (player) runSizing();
  });

  // Open or switch video
  async function openLightbox(id, placeholderBtn) {
    // Enter loading state immediately
    lightbox.setAttribute("data-vimeo-activated", "loading");
    lightbox.setAttribute("data-vimeo-loaded", "false");

    // — FULL RESET if new video ID —
    if (player && id !== currentVideoID) {
      await player.pause();
      await player.unload();

      // Replace old iframe with a fresh one
      const oldIframe = iframe;
      const newIframe = document.createElement("iframe");
      newIframe.className = oldIframe.className;
      newIframe.setAttribute("allow", oldIframe.getAttribute("allow"));
      newIframe.setAttribute("frameborder", "0");
      newIframe.setAttribute("allowfullscreen", "true");
      newIframe.setAttribute("allow", "autoplay; encrypted-media");
      oldIframe.parentNode.replaceChild(newIframe, oldIframe);

      // Reset state
      iframe = newIframe;
      player = null;
      currentVideoID = null;
      lightbox.setAttribute("data-vimeo-playing", "false");
    }

    // Update placeholder image attributes
    if (placeholderBtn) {
      ["src", "srcset", "sizes", "alt", "width"].forEach((attr) => {
        const val = placeholderBtn.getAttribute(attr);
        if (val != null) placeholder.setAttribute(attr, val);
      });
    }

    // Build a brand-new player if needed
    if (!player) {
      iframe.src = `https://player.vimeo.com/video/${id}?api=1&background=1&autoplay=0&loop=0&muted=0`;
      player = new Vimeo.Player(iframe);
      setupPlayerEvents();
      currentVideoID = id;
      await runSizing();
    }

    // Now sizing is ready — show lightbox
    lightbox.setAttribute("data-vimeo-activated", "true");

    // Autoplay logic
    if (!isTouch) {
      player.setVolume(globalMuted ? 0 : 1).then(() => {
        lightbox.setAttribute("data-vimeo-playing", "true");
        setTimeout(() => player.play(), 50);
      });
    } else if (playedOnce.has(currentVideoID)) {
      player.setVolume(globalMuted ? 0 : 1).then(() => {
        lightbox.setAttribute("data-vimeo-playing", "true");
        player.play();
      });
    }
  }

  // Internal controls
  lightbox
    .querySelector('[data-vimeo-control="play"]')
    .addEventListener("click", () => {
      if (isTouch) {
        if (!playedOnce.has(currentVideoID)) {
          player.setVolume(0).then(() => {
            lightbox.setAttribute("data-vimeo-playing", "true");
            player.play();
            if (!globalMuted) {
              setTimeout(() => {
                player.setVolume(1);
                lightbox.setAttribute("data-vimeo-muted", "false");
              }, 100);
            }
            playedOnce.add(currentVideoID);
          });
        } else {
          player.setVolume(globalMuted ? 0 : 1).then(() => {
            lightbox.setAttribute("data-vimeo-playing", "true");
            player.play();
          });
        }
      } else {
        player.setVolume(globalMuted ? 0 : 1).then(() => {
          lightbox.setAttribute("data-vimeo-playing", "true");
          setTimeout(() => player.play(), 50);
        });
      }
    });

  lightbox
    .querySelector('[data-vimeo-control="pause"]')
    .addEventListener("click", () => {
      player.pause();
    });

  lightbox
    .querySelector('[data-vimeo-control="mute"]')
    .addEventListener("click", () => {
      globalMuted = !globalMuted;
      player
        .setVolume(globalMuted ? 0 : 1)
        .then(() =>
          lightbox.setAttribute(
            "data-vimeo-muted",
            globalMuted ? "true" : "false",
          ),
        );
    });

  // Wire up open buttons
  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const vid = btn.getAttribute("data-vimeo-lightbox-id");
      const img = btn.querySelector("[data-vimeo-lightbox-placeholder]");
      openLightbox(vid, img);
    });
  });
}

// Initialize Vimeo Lightbox (Advanced)
document.addEventListener("DOMContentLoaded", function () {
  initVimeoLightboxAdvanced();
});

// --------------------- Back to Top Button --------------------- //
document.addEventListener("DOMContentLoaded", function () {
  const backToTopBtn = document.querySelector(".backtotop");

  if (!backToTopBtn) return;

  // Show/hide button based on scroll position
  function toggleBackToTop() {
    const scrollPosition =
      window.pageYOffset || document.documentElement.scrollTop;
    const windowHeight = window.innerHeight;

    // Show button when scrolled below the fold (one viewport height)
    if (scrollPosition > windowHeight) {
      backToTopBtn.classList.add("is-visible");
    } else {
      backToTopBtn.classList.remove("is-visible");
    }
  }

  // Scroll to top when clicked
  backToTopBtn.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  // Listen to scroll events
  let scrollTimeout;
  window.addEventListener("scroll", function () {
    // Debounce scroll event for better performance
    if (scrollTimeout) {
      window.cancelAnimationFrame(scrollTimeout);
    }
    scrollTimeout = window.requestAnimationFrame(toggleBackToTop);
  });

  // Initial check
  toggleBackToTop();
});

// --------------------- Home Images --------------------- //

document.addEventListener("DOMContentLoaded", function () {
  const items = Array.from(document.querySelectorAll(".home--images--item"));
  if (!items.length) return;

  const activate = (el) => {
    items.forEach((i) => i.classList.toggle("is-active", i === el));
  };

  activate(items[0]); // 1er actif par défaut

  items.forEach((item) => {
    item.addEventListener("mouseenter", () => activate(item), {
      passive: true,
    });
    item.addEventListener("focus", () => activate(item), { passive: true });
  });
});

// --------------------- Locale switcher dropdown --------------------- //

document.addEventListener("DOMContentLoaded", () => {
  const roots = document.querySelectorAll(".localisation");
  if (!roots.length) return;

  const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)")
    .matches;
  const durOpen = motionOk ? 0.28 : 0.01;
  const durClose = motionOk ? 0.22 : 0.01;
  const easeOpen = "power2.out";
  const easeClose = "power2.in";

  function syncTriggerLabel(root) {
    const trigger = root.querySelector(".localisation--trigger");
    if (!trigger) return;
    const labelEl =
      trigger.querySelector(":scope > div:first-of-type") ||
      trigger.querySelector("div");
    const current =
      root.querySelector(".licalisation--link.w--current") ||
      root.querySelector(".localisation--link.w--current") ||
      root.querySelector("a.w--current");
    if (labelEl && current) {
      labelEl.textContent = current.textContent.trim();
    }
  }

  const localeCloseFns = [];

  roots.forEach((root) => {
    syncTriggerLabel(root);

    const trigger = root.querySelector(".localisation--trigger");
    const list = root.querySelector(".localisation--list");
    const icon = root.querySelector(".localisation--trigger-icon");
    if (!trigger || !list) return;

    trigger.setAttribute("role", "button");
    trigger.setAttribute("tabindex", "0");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "true");

    gsap.set(list, { autoAlpha: 0, y: -6 });
    list.style.pointerEvents = "none";
    if (icon) gsap.set(icon, { rotation: 0, transformOrigin: "50% 50%" });

    let leaveTimer = null;

    const open = () => {
      if (leaveTimer) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (root.classList.contains("is--open")) return;

      root.classList.add("is--open");
      trigger.setAttribute("aria-expanded", "true");

      gsap.killTweensOf([list, icon].filter(Boolean));
      gsap.to(list, {
        autoAlpha: 1,
        y: 0,
        duration: durOpen,
        ease: easeOpen,
        onStart: () => {
          list.style.pointerEvents = "auto";
        },
      });
      if (icon) {
        gsap.to(icon, {
          rotation: 180,
          duration: durOpen,
          ease: easeOpen,
        });
      }
    };

    const close = () => {
      if (leaveTimer) {
        clearTimeout(leaveTimer);
        leaveTimer = null;
      }
      if (!root.classList.contains("is--open")) return;

      root.classList.remove("is--open");
      trigger.setAttribute("aria-expanded", "false");

      gsap.killTweensOf([list, icon].filter(Boolean));
      gsap.to(list, {
        autoAlpha: 0,
        y: -6,
        duration: durClose,
        ease: easeClose,
        onComplete: () => {
          list.style.pointerEvents = "none";
        },
      });
      if (icon) {
        gsap.to(icon, {
          rotation: 0,
          duration: durClose,
          ease: easeClose,
        });
      }
    };

    localeCloseFns.push(close);

    root.addEventListener("mouseenter", () => {
      open();
    });

    root.addEventListener("mouseleave", (e) => {
      const related = e.relatedTarget;
      if (related && root.contains(related)) return;
      leaveTimer = setTimeout(() => {
        close();
        leaveTimer = null;
      }, 120);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    localeCloseFns.forEach((fn) => fn());
  });
});
