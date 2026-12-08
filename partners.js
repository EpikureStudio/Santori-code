// --------------------- Partners list pagination --------------------- //
(function () {
  const LOG = "[partners.js]";
  const SECTION_SELECTOR = ".section.is--list.is--residences-list";
  const PAGINATION_SELECTOR = ".container--1344.is--pagination";
  const ITEMS_PER_PAGE = 18;
  const FADE_MS = 300;

  console.log(LOG, "script loaded", {
    readyState: document.readyState,
    href: window.location.href,
  });

  const paginationState = {
    currentPage: 1,
    itemsPerPage: ITEMS_PER_PAGE,
    totalPages: 1,
    visibleItems: [],
  };

  let allItems = [];
  let listSection = null;
  let paginationContainer = null;
  let isAnimating = false;

  function getPartnerItems(section) {
    return Array.from(section.querySelectorAll(".grid--list > .w-dyn-item"));
  }

  function injectPaginationStyles() {
    if (document.getElementById("partners-pagination-styles")) return;
    var style = document.createElement("style");
    style.id = "partners-pagination-styles";
    style.textContent =
      ".pagination--prev," +
      ".pagination--next {" +
      "cursor: pointer !important;" +
      "user-select: none;" +
      "background: none;" +
      "border: 0;" +
      "padding: 0;" +
      "font: inherit;" +
      "color: inherit;" +
      "}" +
      ".section.is--list.is--residences-list .grid--list > .w-dyn-item {" +
      "transition: opacity " + FADE_MS + "ms ease;" +
      "}";
    document.head.appendChild(style);
    console.log(LOG, "injected pagination styles");
  }

  function toButton(el, className) {
    if (!el) {
      console.log(LOG, "toButton: element missing for", className);
      return el;
    }

    if (el.tagName === "BUTTON") {
      el.classList.add(className);
      console.log(LOG, "toButton: already a button", className, el);
      return el;
    }

    var button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = (el.textContent || "").trim();
    el.parentNode.replaceChild(button, el);
    console.log(LOG, "toButton: replaced", el.tagName, "with button", className, button);
    return button;
  }

  function getControls(container) {
    return {
      prev: container.querySelector(".pagination--prev") || container.children[0] || null,
      numbers: container.querySelector(".pagination--numbers"),
      next: container.querySelector(".pagination--next") || container.children[2] || null,
    };
  }

  function initializePartnersPagination() {
    console.log(LOG, "initialize start");

    listSection = document.querySelector(SECTION_SELECTOR);
    console.log(LOG, "section", SECTION_SELECTOR, listSection);

    if (!listSection) {
      console.log(LOG, "STOP: partners section not found");
      return;
    }

    paginationContainer = listSection.querySelector(PAGINATION_SELECTOR);
    console.log(LOG, "pagination container", paginationContainer);
    console.log(
      LOG,
      "pagination children",
      paginationContainer
        ? Array.from(paginationContainer.children).map(function (child, index) {
            return {
              index: index,
              tag: child.tagName,
              className: child.className,
              text: (child.textContent || "").trim().slice(0, 40),
            };
          })
        : []
    );

    if (!paginationContainer) {
      console.log(LOG, "STOP: pagination container not found");
      return;
    }

    injectPaginationStyles();

    allItems = getPartnerItems(listSection);
    paginationState.visibleItems = allItems.slice();
    paginationState.currentPage = 1;
    paginationState.totalPages = Math.ceil(
      allItems.length / paginationState.itemsPerPage
    );

    console.log(LOG, "items", {
      count: allItems.length,
      itemsPerPage: paginationState.itemsPerPage,
      totalPages: paginationState.totalPages,
    });

    var prev = toButton(paginationContainer.children[0], "pagination--prev");
    var next = toButton(paginationContainer.children[2], "pagination--next");

    console.log(LOG, "controls after toButton", { prev: prev, next: next });

    if (prev) {
      prev.addEventListener("click", function (e) {
        console.log(LOG, "Prev clicked", {
          currentPage: paginationState.currentPage,
          totalPages: paginationState.totalPages,
        });
        e.preventDefault();
        e.stopPropagation();
        goToPage(paginationState.currentPage - 1);
      });
    } else {
      console.log(LOG, "Prev control not found, no click handler");
    }

    if (next) {
      next.addEventListener("click", function (e) {
        console.log(LOG, "Next clicked", {
          currentPage: paginationState.currentPage,
          totalPages: paginationState.totalPages,
        });
        e.preventDefault();
        e.stopPropagation();
        goToPage(paginationState.currentPage + 1);
      });
    } else {
      console.log(LOG, "Next control not found, no click handler");
    }

    if (allItems.length > paginationState.itemsPerPage) {
      console.log(LOG, "applying pagination");
      renderPaginatedItems(false);
      renderPaginationNumbers();
    } else {
      console.log(LOG, "not enough items to paginate, hiding controls");
      allItems.forEach(function (item) {
        item.style.display = "";
        item.style.opacity = "1";
      });
      paginationContainer.style.display = "none";
    }

    console.log(LOG, "initialize done", {
      nextTag: next && next.tagName,
      nextClass: next && next.className,
      nextText: next && next.textContent,
    });
  }

  function getItemsForPage(page) {
    var startIndex = (page - 1) * paginationState.itemsPerPage;
    var endIndex = startIndex + paginationState.itemsPerPage;
    return paginationState.visibleItems.slice(startIndex, endIndex);
  }

  function renderPaginatedItems(fadeIn) {
    if (paginationState.visibleItems.length <= paginationState.itemsPerPage) {
      console.log(LOG, "renderPaginatedItems skipped, not enough items");
      return;
    }

    var startIndex =
      (paginationState.currentPage - 1) * paginationState.itemsPerPage;
    var endIndex = startIndex + paginationState.itemsPerPage;

    console.log(LOG, "renderPaginatedItems", {
      page: paginationState.currentPage,
      startIndex: startIndex,
      endIndex: endIndex,
      total: allItems.length,
      fadeIn: !!fadeIn,
    });

    allItems.forEach(function (item, index) {
      var onPage = index >= startIndex && index < endIndex;
      if (onPage) {
        item.style.display = "";
        item.style.opacity = fadeIn ? "0" : "1";
      } else {
        item.style.display = "none";
        item.style.opacity = "0";
      }
    });
  }

  function renderPaginationNumbers() {
    if (!paginationContainer) {
      console.log(LOG, "renderPaginationNumbers skipped, no container");
      return;
    }

    var controls = getControls(paginationContainer);
    console.log(LOG, "renderPaginationNumbers controls", controls);

    if (!controls.numbers) {
      console.log(LOG, "renderPaginationNumbers skipped, no numbers container");
      return;
    }

    var currentPage = paginationState.currentPage;
    var totalPages = paginationState.totalPages;

    if (
      totalPages <= 1 ||
      paginationState.visibleItems.length <= paginationState.itemsPerPage
    ) {
      console.log(LOG, "hiding pagination, not needed");
      paginationContainer.style.display = "none";
      return;
    }

    paginationContainer.style.display = "flex";
    controls.numbers.innerHTML = "";

    if (controls.prev) {
      controls.prev.style.opacity = currentPage === 1 ? "0.3" : "1";
      controls.prev.style.pointerEvents = currentPage === 1 ? "none" : "auto";
      controls.prev.disabled = currentPage === 1;
    }

    if (controls.next) {
      controls.next.style.opacity = currentPage === totalPages ? "0.3" : "1";
      controls.next.style.pointerEvents =
        currentPage === totalPages ? "none" : "auto";
      controls.next.disabled = currentPage === totalPages;
      console.log(LOG, "Next button state", {
        tag: controls.next.tagName,
        className: controls.next.className,
        opacity: controls.next.style.opacity,
        pointerEvents: controls.next.style.pointerEvents,
        disabled: controls.next.disabled,
      });
    } else {
      console.log(LOG, "Next still missing during renderPaginationNumbers");
    }

    var pagesToShow = [];

    if (totalPages <= 5) {
      for (var i = 1; i <= totalPages; i++) {
        pagesToShow.push(i);
      }
    } else if (currentPage <= 3) {
      pagesToShow = [1, 2, 3, 4, "...", totalPages];
    } else if (currentPage >= totalPages - 2) {
      pagesToShow = [
        1,
        "...",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ];
    } else {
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

    pagesToShow.forEach(function (page) {
      var pageDiv = document.createElement("div");

      if (page === "...") {
        pageDiv.textContent = "...";
        pageDiv.style.cursor = "default";
        pageDiv.style.opacity = "0.5";
      } else {
        pageDiv.textContent = String(page).padStart(2, "0");
        pageDiv.style.cursor = "pointer";

        if (page === currentPage) {
          pageDiv.style.fontWeight = "bold";
          pageDiv.style.textDecoration = "underline";
        }

        pageDiv.addEventListener("click", function () {
          console.log(LOG, "page number clicked", page);
          goToPage(page);
        });
      }

      controls.numbers.appendChild(pageDiv);
    });
  }

  function goToPage(page) {
    console.log(LOG, "goToPage", {
      requested: page,
      current: paginationState.currentPage,
      totalPages: paginationState.totalPages,
    });

    if (isAnimating) {
      console.log(LOG, "goToPage ignored, animation in progress");
      return;
    }
    if (page < 1 || page > paginationState.totalPages) {
      console.log(LOG, "goToPage ignored, out of range");
      return;
    }
    if (page === paginationState.currentPage) {
      console.log(LOG, "goToPage same page, only scrolling");
      scrollToSection();
      return;
    }

    isAnimating = true;

    var grid = listSection && listSection.querySelector(".grid--list");
    var lockedHeight = grid ? grid.offsetHeight : 0;
    if (grid && lockedHeight) {
      grid.style.minHeight = lockedHeight + "px";
    }

    getItemsForPage(paginationState.currentPage).forEach(function (item) {
      item.style.opacity = "0";
    });

    setTimeout(function () {
      paginationState.currentPage = page;
      renderPaginatedItems(true);
      renderPaginationNumbers();
      refreshScrollEngine();
      scrollToSection();

      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          getItemsForPage(page).forEach(function (item) {
            item.style.opacity = "1";
          });
        });
      });

      setTimeout(function () {
        if (grid) grid.style.minHeight = "";
        refreshScrollEngine();
        isAnimating = false;
      }, FADE_MS);
    }, FADE_MS);
  }

  function refreshScrollEngine() {
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === "function") {
      window.ScrollTrigger.refresh();
    }
  }

  function scrollToSection() {
    var section = listSection || document.querySelector(SECTION_SELECTOR);
    if (!section) {
      console.log(LOG, "scrollToSection: section missing");
      return;
    }

    console.log(LOG, "scrollToSection", {
      hasScrollSmoother: !!(
        window.ScrollSmoother &&
        window.ScrollSmoother.get &&
        window.ScrollSmoother.get()
      ),
      hasLenis: !!(window.lenis && window.lenis.scrollTo),
    });

    if (window.ScrollSmoother && typeof window.ScrollSmoother.get === "function") {
      var smoother = window.ScrollSmoother.get();
      if (smoother) {
        refreshScrollEngine();
        smoother.scrollTo(section, true, "top top");
        console.log(LOG, "scrolled with ScrollSmoother");
        return;
      }
    }

    if (window.lenis && typeof window.lenis.scrollTo === "function") {
      window.lenis.scrollTo(section, { immediate: false });
      console.log(LOG, "scrolled with Lenis");
      return;
    }

    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    console.log(LOG, "scrolled with scrollIntoView");
  }

  function start() {
    console.log(LOG, "start scheduled in 400ms");
    setTimeout(initializePartnersPagination, 400);
  }

  if (document.readyState === "loading") {
    console.log(LOG, "waiting for DOMContentLoaded");
    document.addEventListener("DOMContentLoaded", start);
  } else {
    console.log(LOG, "DOM already ready");
    start();
  }
})();
