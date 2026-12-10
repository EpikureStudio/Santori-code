// =====================================================
// PROFILE.JS – Member reservation history + PassKit membership card (Memberstack profile page)
// =====================================================
// Loads reservations for the logged-in member and renders them into .reservation--rows
// Renders membership card preview + "Add to Apple Wallet" (calls get-membership-pass)
// KYC files: inputs with data-santori-profile-doc sync to Webflow CMS Profiles via profile-documents
// Requires: Memberstack ($memberstackDom), Netlify get-reservations, get-membership-pass, profile-documents

(function () {
  "use strict";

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

  const NETLIFY_BASE = "https://santori-codes.netlify.app";
  const GET_RESERVATIONS_URL =
    NETLIFY_BASE + "/.netlify/functions/get-reservations";
  const GET_MEMBERSHIP_PASS_URL =
    NETLIFY_BASE + "/.netlify/functions/get-membership-pass";
  const PROFILE_DOCUMENTS_URL =
    NETLIFY_BASE + "/.netlify/functions/profile-documents";
  var PROFILE_DOC_MAX_BYTES = 4 * 1024 * 1024;

  /** PassKit tier id → profile preview. `base` = Memberstack Platinum. Fallback = your “base” palette. */
  var TIER_CARD_STYLES = {
    gold: { bg: "#DDDABA", text: "#243F3E" },
    base: { bg: "#9F9A74", text: "#F3EFE4" },
    titanium: { bg: "#243F3E", text: "#F3EFE4" },
    silver: { bg: "#E6DACB", text: "#243F3E" },
    diamond: { bg: "#262626", text: "#F3EFE4" },
  };
  var TIER_CARD_FALLBACK = { bg: "#F3EFE4", text: "#243F3E" };

  function getCurrentMemberEmail() {
    if (typeof window.$memberstackDom === "undefined") {
      return Promise.resolve(null);
    }
    function getMember() {
      return window.$memberstackDom
        .getCurrentMember()
        .then(function (res) {
          var member = res && res.data;
          return member && member.auth && member.auth.email
            ? member.auth.email
            : null;
        })
        .catch(function (err) {
          console.warn("Profile.js: Memberstack getCurrentMember failed", err);
          return null;
        });
    }
    var ready = window.$memberstackReady;
    if (ready && typeof ready.then === "function") {
      return ready.then(getMember);
    }
    return getMember();
  }

  function getCurrentMember() {
    if (typeof window.$memberstackDom === "undefined")
      return Promise.resolve(null);
    function getMember() {
      return window.$memberstackDom
        .getCurrentMember()
        .then(function (res) {
          return res && res.data ? res.data : null;
        })
        .catch(function (err) {
          console.warn("Profile.js: getCurrentMember failed", err);
          return null;
        });
    }
    var ready = window.$memberstackReady;
    if (ready && typeof ready.then === "function") return ready.then(getMember);
    return getMember();
  }

  function extractPlanName(planId) {
    if (!planId || typeof planId !== "string") return null;
    var match = planId.match(/pln_([a-zA-Z]+)/);
    if (!match) return null;
    var name = match[1].toLowerCase();
    if (name === "platinium") name = "platinum";
    return name;
  }

  function tierDisplayName(tierId) {
    if (tierId === "base") return "Platinum";
    return (
      (tierId || "").charAt(0).toUpperCase() +
      (tierId || "").slice(1).toLowerCase()
    );
  }

  function loadMembershipCard() {
    var main = document.querySelector(".main-container.is--main");
    if (!main) return;
    var existing = document.getElementById("profile-membership-card-wrapper");
    if (existing) existing.remove();

    getCurrentMember().then(function (member) {
      if (!member || !member.auth || !member.auth.email) return;
      var email = member.auth.email;
      var custom = member.customFields || {};
      var firstName = custom["first-name"] || "";
      var lastName = custom["last-name"] || "";
      var displayName =
        [firstName, lastName].filter(Boolean).join(" ") || email;
      var planId = null;
      if (member.planConnections && member.planConnections.length) {
        var active = member.planConnections.find(function (p) {
          return p.active === true;
        });
        if (active && active.planId) planId = active.planId;
      }
      var planName = extractPlanName(planId);
      var tierId = planName === "platinum" ? "base" : planName;
      if (!tierId) {
        var msg = document.createElement("div");
        msg.id = "profile-membership-card-wrapper";
        msg.className = "profile-membership-card-wrapper";
        msg.innerHTML =
          '<p class="profile-membership-empty">Join a membership plan to get your digital member card.</p>';
        main.insertBefore(msg, main.firstChild);
        msg.addEventListener(
          "click",
          function (e) {
            e.stopPropagation();
          },
          false,
        );
        return;
      }
      var cardStyle = TIER_CARD_STYLES[tierId] || TIER_CARD_FALLBACK;
      var tierLabel = tierDisplayName(tierId);
      var wrapper = document.createElement("div");
      wrapper.id = "profile-membership-card-wrapper";
      wrapper.className = "profile-membership-card-wrapper";
      wrapper.innerHTML =
        '<div class="profile-membership-card-preview" style="background-color:' +
        cardStyle.bg +
        "; color:" +
        cardStyle.text +
        '; padding:1rem 1.25rem; border-radius:8px; margin-bottom:1rem; min-width:200px;">' +
        '<div class="profile-membership-card-name" style="font-weight:600; font-size:1rem;">' +
        (displayName.replace(/</g, "&lt;") || "Member") +
        "</div>" +
        '<div class="profile-membership-card-tier" style="font-size:0.875rem; opacity:0.95;">' +
        tierLabel.replace(/</g, "&lt;") +
        "</div>" +
        "</div>" +
        '<button type="button" id="profile-add-to-wallet-btn" class="profile-add-to-wallet-btn" data-email="' +
        email.replace(/"/g, "&quot;") +
        '" data-first-name="' +
        String(firstName).replace(/"/g, "&quot;") +
        '" data-last-name="' +
        String(lastName).replace(/"/g, "&quot;") +
        '" data-plan-id="' +
        String(planId || "").replace(/"/g, "&quot;") +
        '">Add to Apple Wallet</button>' +
        '<p id="profile-membership-card-status" class="profile-membership-card-status" style="margin-top:0.5rem; font-size:0.875rem; display:none;"></p>';
      main.insertBefore(wrapper, main.firstChild);
      wrapper.style.setProperty("--passkit-card-bg", cardStyle.bg);
      wrapper.style.setProperty("--passkit-card-text", cardStyle.text);
      console.log("[profile.js]", "membership card mounted", {
        displayName: displayName,
        tierLabel: tierLabel,
        walletFnUrl: GET_MEMBERSHIP_PASS_URL,
      });

      wrapper.addEventListener(
        "click",
        function (e) {
          e.stopPropagation();
        },
        false,
      );

      var btn = document.getElementById("profile-add-to-wallet-btn");
      var statusEl = document.getElementById("profile-membership-card-status");
      if (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          e.preventDefault();
          var logPrefix = "[profile.js Add to Wallet]";
          var emailVal = btn.getAttribute("data-email") || "";
          var firstVal = btn.getAttribute("data-first-name") || "";
          var lastVal = btn.getAttribute("data-last-name") || "";
          var planIdVal = btn.getAttribute("data-plan-id") || "";
          console.log(logPrefix, "click", {
            url: GET_MEMBERSHIP_PASS_URL,
            hasEmail: !!emailVal,
            planId: planIdVal,
          });
          if (!emailVal) {
            console.warn(logPrefix, "aborted: no data-email on button");
            return;
          }
          btn.disabled = true;
          if (statusEl) {
            statusEl.style.display = "block";
            statusEl.textContent = "Loading…";
          }
          // Open a tab synchronously on click so popup blockers allow navigation after fetch completes.
          var pendingTab = null;
          try {
            pendingTab = window.open("about:blank", "_blank");
          } catch (e) {
            pendingTab = null;
          }
          console.log(
            logPrefix,
            "window.open(blank)",
            pendingTab
              ? "tab opened"
              : "blocked or null — will use same-tab redirect if passUrl exists",
          );
          fetch(GET_MEMBERSHIP_PASS_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: emailVal,
              firstName: firstVal,
              lastName: lastVal,
              planId: planIdVal,
            }),
          })
            .then(function (r) {
              return r.text().then(function (text) {
                console.log(
                  logPrefix,
                  "response status",
                  r.status,
                  "body length",
                  (text && text.length) || 0,
                );
                var data = {};
                try {
                  data = text ? JSON.parse(text) : {};
                } catch (e) {
                  data = {
                    error: "Invalid response",
                    details: (text || "").slice(0, 120),
                  };
                  console.warn(
                    logPrefix,
                    "JSON parse failed",
                    e && e.message,
                    "snippet:",
                    (text || "").slice(0, 200),
                  );
                }
                if (!r.ok && !data.error) {
                  data.error = "Request failed (" + r.status + ")";
                }
                return data;
              });
            })
            .then(function (data) {
              console.log(logPrefix, "parsed", {
                hasError: !!data.error,
                error: data.error || null,
                memberId: data.memberId || null,
                passUrl: data.passUrl ? data.passUrl.slice(0, 80) + "…" : null,
                tierId: data.tierId || null,
              });
              if (data.error) {
                if (pendingTab) {
                  try {
                    pendingTab.close();
                  } catch (e) {}
                }
                if (statusEl) {
                  statusEl.textContent =
                    data.error + (data.details ? " " + data.details : "");
                }
                btn.disabled = false;
                return;
              }
              if (data.passUrl) {
                console.log(logPrefix, "navigating to passUrl", data.passUrl);
                if (pendingTab) {
                  try {
                    pendingTab.location.href = data.passUrl;
                    console.log(logPrefix, "set pendingTab.location.href OK");
                  } catch (e) {
                    console.warn(
                      logPrefix,
                      "pendingTab.location failed, same-tab fallback",
                      e && e.message,
                    );
                    window.location.href = data.passUrl;
                  }
                } else {
                  console.log(logPrefix, "same-tab window.location.href");
                  window.location.href = data.passUrl;
                }
                if (statusEl) {
                  statusEl.textContent = pendingTab
                    ? "Opened in a new tab — add the pass on your iPhone if you see the Wallet page there."
                    : "";
                  if (!pendingTab) statusEl.style.display = "none";
                }
              } else {
                console.warn(
                  logPrefix,
                  "no passUrl in response — check PASSKIT_PASS_URL_TEMPLATE on Netlify function deploy",
                );
                if (pendingTab) {
                  try {
                    pendingTab.close();
                  } catch (e) {}
                }
                if (statusEl) {
                  statusEl.textContent =
                    "Card ready in PassKit. Set PASSKIT_PASS_URL_TEMPLATE in Netlify (e.g. https://pub1.pskt.io/{{memberId}}) to open Wallet from here.";
                }
              }
              btn.disabled = false;
            })
            .catch(function (err) {
              console.error(logPrefix, "fetch catch", err && err.message, err);
              if (pendingTab) {
                try {
                  pendingTab.close();
                } catch (e) {}
              }
              if (statusEl)
                statusEl.textContent = "Could not load pass. Try again later.";
              btn.disabled = false;
            });
        });
      }
    });
  }

  function fetchReservations(email) {
    var url = GET_RESERVATIONS_URL + "?email=" + encodeURIComponent(email);
    return fetch(url, { method: "GET" })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        if (data && Array.isArray(data.reservations)) {
          return data.reservations;
        }
        return [];
      })
      .catch(function (err) {
        console.warn("Profile.js: Failed to fetch reservations", err);
        return [];
      });
  }

  function reservationImageSrc(reservation) {
    if (reservation && reservation.imageUrl) return reservation.imageUrl;
    return "https://cdn.prod.website-files.com/plugins/Basic/assets/placeholder.60f9b1840c.svg";
  }

  function renderRow(container, reservation, templateRow) {
    var row;
    var imgSrc = reservationImageSrc(reservation);
    var imgAlt = reservation && reservation.name ? reservation.name : "";
    if (templateRow) {
      row = templateRow.cloneNode(true);
      var imgEl = row.querySelector(".reservation--history-img");
      if (imgEl) {
        imgEl.src = imgSrc;
        imgEl.alt = imgAlt;
      }
      var nameEl = row.querySelector('[reservation="name"]');
      var typeEl = row.querySelector('[reservation="type"]');
      var guestsEl = row.querySelector('[reservation="guests"]');
      var checkinEl = row.querySelector('[reservation="checkin"]');
      var checkoutEl = row.querySelector('[reservation="checkout"]');
      var priceEl = row.querySelector('[reservation="price"]');
      if (nameEl) nameEl.textContent = reservation.name || "—";
      if (typeEl) typeEl.textContent = reservation.type || "—";
      if (guestsEl)
        guestsEl.textContent =
          reservation.guests != null ? reservation.guests : "—";
      if (checkinEl) checkinEl.textContent = reservation.checkin || "—";
      if (checkoutEl) checkoutEl.textContent = reservation.checkout || "—";
      if (priceEl) priceEl.textContent = reservation.price || "—";
    } else {
      row = document.createElement("div");
      row.setAttribute("data", "reservation");
      row.className = "reservation-history-row";
      row.innerHTML =
        '<img loading="lazy" alt="' +
        (imgAlt.replace(/"/g, "&quot;") || "") +
        '" class="reservation--history-img" src="' +
        imgSrc.replace(/"/g, "&quot;") +
        '">' +
        '<div reservation="name">' +
        (reservation.name || "—") +
        '</div><div reservation="type" class="reservation-type">' +
        (reservation.type || "—") +
        '</div><div class="guests--number-wrapper"><div>Guests :</div><div reservation="guests" class="resrvation--row-guests">' +
        (reservation.guests != null ? reservation.guests : "—") +
        '</div></div><div class="reservation--row-dates"><div reservation="checkin">' +
        (reservation.checkin || "—") +
        '</div><div reservation="checkout">' +
        (reservation.checkout || "—") +
        '</div></div><div reservation="price" class="reservation-row-price">' +
        (reservation.price || "—") +
        "</div>";
    }
    container.appendChild(row);
  }

  function loadReservationHistory() {
    var container = document.querySelector(".reservation--rows");
    if (!container) return;

    var templateRow =
      container.querySelector(".reservation-history-row") || null;

    getCurrentMemberEmail().then(function (email) {
      if (!email) {
        container.innerHTML =
          '<p class="profile-history-empty">Sign in to see your reservation history.</p>';
        return;
      }

      container.innerHTML = '<p class="profile-history-loading">Loading…</p>';

      fetchReservations(email).then(function (reservations) {
        container.innerHTML = "";

        if (reservations.length === 0) {
          container.innerHTML =
            '<p class="profile-history-empty">You have no reservations yet.</p>';
          var historyTrigger = document.querySelector(
            '[data-trigger="history"]',
          );
          if (historyTrigger) historyTrigger.style.display = "none";
          return;
        }

        reservations.forEach(function (r) {
          renderRow(container, r, templateRow);
        });
      });
    });
  }

  function setActiveTrigger(triggerName) {
    var accountTrigger = document.querySelector('[data-trigger="account"]');
    var historyTrigger = document.querySelector('[data-trigger="history"]');
    if (accountTrigger) accountTrigger.classList.remove("is--active");
    if (historyTrigger) historyTrigger.classList.remove("is--active");
    if (triggerName === "account" && accountTrigger)
      accountTrigger.classList.add("is--active");
    if (triggerName === "history" && historyTrigger)
      historyTrigger.classList.add("is--active");
  }

  function showHistoryView() {
    var main = document.querySelector(".main-container.is--main");
    var history = document.querySelector(".main-container.is--history");
    if (main) main.style.setProperty("display", "none", "important");
    if (history) history.style.setProperty("display", "block", "important");
    setActiveTrigger("history");
  }

  function showMainView() {
    var main = document.querySelector(".main-container.is--main");
    var history = document.querySelector(".main-container.is--history");
    if (main) main.style.setProperty("display", "", "important");
    if (history) history.style.setProperty("display", "none", "important");
    setActiveTrigger("account");
  }

  function onHistoryTriggerClick(e) {
    e.preventDefault();
    e.stopPropagation();
    showHistoryView();
  }

  function onAccountTriggerClick(e) {
    e.preventDefault();
    e.stopPropagation();
    showMainView();
  }

  /** Inputs bound to Memberstack on profile forms (exclude hidden/submit). */
  function getProfileTrackedFields(form) {
    var nodes = form.querySelectorAll(
      "input[data-ms-member], select[data-ms-member], textarea[data-ms-member]",
    );
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var t = (el.type || "").toLowerCase();
      if (t === "hidden" || t === "submit" || t === "button") continue;
      list.push(el);
    }
    return list;
  }

  function snapshotProfileFormValues(fields, intoMap) {
    for (var i = 0; i < fields.length; i++) {
      intoMap.set(fields[i], fields[i].value);
    }
  }

  function profileFormIsDirty(form, initialSnap) {
    if (form._santoriProfileDocsDirty) return true;
    var fields = getProfileTrackedFields(form);
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      var start = initialSnap.get(el);
      if (start === undefined) return true;
      if (el.value !== start) return true;
    }
    return false;
  }

  function markProfileFormDirtyFromKycDocs(form) {
    if (!form) return;
    form._santoriProfileDocsDirty = true;
    updateProfileSubmitButtonState(form);
  }

  function updateProfileSubmitButtonState(form) {
    var submit = form.querySelector(
      'input[type="submit"], button[type="submit"]',
    );
    if (!submit) return;
    var snap = form._profileInitialSnap;
    var dirty;
    if (!snap) {
      dirty = !!form._santoriProfileDocsDirty;
    } else {
      dirty = profileFormIsDirty(form, snap);
    }
    if (dirty) {
      submit.classList.remove("is--disabled");
      submit.disabled = false;
    } else {
      submit.classList.add("is--disabled");
      submit.disabled = true;
    }
  }

  /** Replace snapshot with current values (after a successful save). */
  function reSnapshotProfileForm(form) {
    form._santoriProfileDocsDirty = false;
    var fields = getProfileTrackedFields(form);
    if (fields.length > 0) {
      var snap = new WeakMap();
      snapshotProfileFormValues(fields, snap);
      form._profileInitialSnap = snap;
    }
    updateProfileSubmitButtonState(form);
  }

  function isWebflowFormMessageVisible(el) {
    if (!el) return false;
    var style = window.getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    var rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  /**
   * When Webflow shows .w-form-done (success), re-snapshot so the submit is is--disabled again.
   */
  function wireProfileFormSaveSuccessReset(form) {
    function tryResetAfterSuccess() {
      var wrap = form.closest(".w-form");
      if (!wrap) return false;
      var done = wrap.querySelector(".w-form-done");
      if (done && isWebflowFormMessageVisible(done)) {
        reSnapshotProfileForm(form);
        return true;
      }
      return false;
    }

    form.addEventListener("submit", function () {
      var attempts = 0;
      var maxAttempts = 30;
      var intervalId = window.setInterval(function () {
        attempts++;
        var wrap = form.closest(".w-form");
        if (wrap) {
          var fail = wrap.querySelector(".w-form-fail");
          if (fail && isWebflowFormMessageVisible(fail)) {
            window.clearInterval(intervalId);
            return;
          }
        }
        if (tryResetAfterSuccess() || attempts >= maxAttempts) {
          window.clearInterval(intervalId);
        }
      }, 200);
    });

    var wrap = form.closest(".w-form");
    var done = wrap && wrap.querySelector(".w-form-done");
    if (done) {
      var obs = new MutationObserver(function () {
        tryResetAfterSuccess();
      });
      obs.observe(done, {
        attributes: true,
        attributeFilter: ["style", "class", "hidden", "aria-hidden"],
      });
    }
  }

  function wireProfileFormDirtyState(form) {
    var fields = getProfileTrackedFields(form);
    if (fields.length === 0) return;

    var initialSnap = new WeakMap();
    snapshotProfileFormValues(fields, initialSnap);
    form._profileInitialSnap = initialSnap;

    function onFieldChange() {
      updateProfileSubmitButtonState(form);
    }
    for (var j = 0; j < fields.length; j++) {
      fields[j].addEventListener("input", onFieldChange);
      fields[j].addEventListener("change", onFieldChange);
    }
    updateProfileSubmitButtonState(form);
    wireProfileFormSaveSuccessReset(form);
  }

  /**
   * After Memberstack hydrates field values, snapshot each profile/email/password form
   * and add is--disabled (+ disabled) to submit until the user changes something.
   */
  function initProfileFormSaveButtonStates() {
    var container = document.querySelector(
      '.main-container.is--main[data-ms-modal="profile"]',
    );
    if (!container) return;
    var forms = container.querySelectorAll(
      'form[data-ms-form="profile"], form[data-ms-form="email"], form[data-ms-form="password"]',
    );
    for (var i = 0; i < forms.length; i++) {
      wireProfileFormDirtyState(forms[i]);
    }
  }

  function memberDisplayNameForCms(member) {
    if (!member) return "Member";
    var custom = member.customFields || {};
    var firstName = custom["first-name"] || "";
    var lastName = custom["last-name"] || "";
    var joined = [firstName, lastName].filter(Boolean).join(" ").trim();
    if (joined) return joined;
    if (member.auth && member.auth.email) return member.auth.email;
    return "Member";
  }

  function fileToBase64(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var s = reader.result;
        if (typeof s !== "string" || s.indexOf(",") === -1) {
          reject(new Error("Could not read file"));
          return;
        }
        resolve(s.split(",")[1]);
      };
      reader.onerror = function () {
        reject(reader.error || new Error("Read failed"));
      };
      reader.readAsDataURL(file);
    });
  }

  function fileNameFromCmsUrl(url) {
    if (!url || typeof url !== "string") return "Open file";
    try {
      var path = url.split("?")[0];
      var seg = path.split("/").filter(Boolean).pop() || "";
      seg = decodeURIComponent(seg);
      return seg.length > 80 ? seg.slice(0, 77) + "…" : seg || "Open file";
    } catch (e) {
      return "Open file";
    }
  }

  /**
   * Webflow file inputs cannot be pre-filled from CMS. Show a stable row under each upload with a link to the live asset.
   */
  function setExistingProfileDocFromCms(field, url) {
    var input = document.querySelector(
      'input[type="file"][data-santori-profile-doc="' + field + '"]',
    );
    if (!input) return;
    var host = input.closest(".w-file-upload");
    var parent = host && host.parentNode;
    if (!parent) return;

    var row = parent.querySelector(
      '[data-santori-profile-doc-current="' + field + '"]',
    );
    if (!row) {
      row = document.createElement("div");
      row.setAttribute("data-santori-profile-doc-current", field);
      row.className = "santori-profile-doc-current";
      row.setAttribute("role", "status");
      parent.insertBefore(row, host.nextSibling);
    }

    if (!url || !/^https?:\/\//i.test(String(url))) {
      row.textContent = "";
      row.style.display = "none";
      return;
    }

    row.style.display = "block";
    row.textContent = "";
    var lead = document.createElement("span");
    lead.className = "santori-profile-doc-current-label";
    lead.textContent = "Current document ";
    var a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = "santori-profile-doc-current-link";
    a.textContent = "here";
    var nameHint = fileNameFromCmsUrl(url);
    a.setAttribute("title", nameHint);
    a.setAttribute("aria-label", "Open current document (" + nameHint + ")");
    row.appendChild(lead);
    row.appendChild(a);
  }

  function setProfileDocLink(field, url) {
    setExistingProfileDocFromCms(field, url);
    var sel = '[data-santori-profile-doc-link="' + field + '"]';
    var anchors = document.querySelectorAll(sel);
    for (var a = 0; a < anchors.length; a++) {
      var el = anchors[a];
      if (url) {
        el.href = url;
        el.style.setProperty("display", "inline-block", "important");
        el.setAttribute("aria-hidden", "false");
      } else {
        el.removeAttribute("href");
        el.style.setProperty("display", "none", "important");
        el.setAttribute("aria-hidden", "true");
      }
    }
  }

  function ensureProfileDocStatusHost(input, field) {
    var sel = '[data-santori-profile-doc-status="' + field + '"]';
    if (document.querySelector(sel)) return;
    var span = document.createElement("span");
    span.setAttribute("data-santori-profile-doc-status", field);
    span.className = "santori-profile-doc-status";
    span.style.cssText = "display:none;font-size:0.875rem;margin-top:0.35rem;";
    var host = input.closest(".w-file-upload");
    if (host && host.parentNode) {
      host.parentNode.insertBefore(span, host.nextSibling);
    } else if (input.parentNode) {
      input.parentNode.appendChild(span);
    }
  }

  function setProfileDocStatus(field, message, isError) {
    var sel = '[data-santori-profile-doc-status="' + field + '"]';
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = message || "";
      if (message) nodes[i].style.setProperty("display", "block", "important");
      else nodes[i].style.setProperty("display", "none", "important");
      if (isError) nodes[i].setAttribute("data-santori-doc-err", "1");
      else nodes[i].removeAttribute("data-santori-doc-err");
    }
    if (message && isError) {
      console.warn("[Santori profile-docs]", field, message);
    }
  }

  function loadProfileDocumentsFromCms(member) {
    var inputs = document.querySelectorAll(
      'input[type="file"][data-santori-profile-doc]',
    );
    if (!inputs.length) return;

    var memberId =
      member && (member.id || member._id)
        ? String(member.id || member._id)
        : "";
    if (!memberId) {
      console.warn(
        "Profile.js: Memberstack member id missing; CMS profile documents skipped.",
      );
      return;
    }

    var url =
      PROFILE_DOCUMENTS_URL + "?memberId=" + encodeURIComponent(memberId);
    fetch(url, { method: "GET" })
      .then(function (r) {
        return r.text().then(function (text) {
          try {
            return text ? JSON.parse(text) : {};
          } catch (e) {
            console.warn(
              "Profile.js: profile-documents GET bad JSON",
              text.slice(0, 120),
            );
            return { error: "Bad response" };
          }
        });
      })
      .then(function (data) {
        if (data.error) {
          console.warn("Profile.js: profile-documents GET", data.error);
          return;
        }
        var p = data.passportId && data.passportId.url;
        var addr = data.proofOfAddress && data.proofOfAddress.url;
        setProfileDocLink("passport-id", p || "");
        setProfileDocLink("proof-of-address", addr || "");
      })
      .catch(function (err) {
        console.warn("Profile.js: profile-documents fetch failed", err);
      });
  }

  function wireProfileDocumentUploads(member) {
    var inputs = document.querySelectorAll(
      'input[type="file"][data-santori-profile-doc]',
    );
    if (!inputs.length) return;

    var memberId =
      member && (member.id || member._id)
        ? String(member.id || member._id)
        : "";
    if (!memberId) return;

    for (var i = 0; i < inputs.length; i++) {
      (function (input) {
        var field = input.getAttribute("data-santori-profile-doc");
        if (!field || (field !== "passport-id" && field !== "proof-of-address"))
          return;

        ensureProfileDocStatusHost(input, field);

        input.addEventListener("change", function () {
          var form = input.closest('form[data-ms-form="profile"]');
          if (form) markProfileFormDirtyFromKycDocs(form);

          var file = input.files && input.files[0];
          if (!file) {
            setProfileDocStatus(field, "", false);
            return;
          }

          if (file.size > PROFILE_DOC_MAX_BYTES) {
            setProfileDocStatus(
              field,
              "File is too large (max 4 MB). Try a smaller scan or photo.",
              true,
            );
            input.value = "";
            return;
          }

          setProfileDocStatus(field, "Uploading…", false);

          fileToBase64(file)
            .then(function (b64) {
              return fetch(PROFILE_DOCUMENTS_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  memberId: memberId,
                  memberName: memberDisplayNameForCms(member),
                  documentField: field,
                  fileBase64: b64,
                  fileName: file.name || "document.bin",
                  contentType: file.type || "application/octet-stream",
                }),
              });
            })
            .then(function (r) {
              return r.text().then(function (text) {
                var data = {};
                try {
                  data = text ? JSON.parse(text) : {};
                } catch (e) {
                  data = {
                    error: text ? text.slice(0, 200) : "Invalid response",
                  };
                }
                return { ok: r.ok, status: r.status, data: data };
              });
            })
            .then(function (res) {
              if (!res.ok || res.data.error) {
                var msg =
                  res.data.error ||
                  (res.status === 500
                    ? "Server error — check Netlify env WEBFLOW_SITE_ID + WEBFLOW_COLLECTION_PROFILES."
                    : "Upload failed (" + res.status + ")");
                setProfileDocStatus(field, msg, true);
                return;
              }
              setProfileDocStatus(field, "", false);
              if (res.data.url) {
                setProfileDocLink(field, res.data.url);
              }
            })
            .catch(function (err) {
              setProfileDocStatus(
                field,
                err && err.message ? err.message : "Upload failed. Try again.",
                true,
              );
            });
        });
      })(inputs[i]);
    }
  }

  /**
   * Webflow file remove control does not always emit input change; mark profile dirty so Save can stay in sync.
   */
  function wireProfileKycRemoveClicks() {
    var container = document.querySelector(
      '.main-container.is--main[data-ms-modal="profile"]',
    );
    if (!container) return;
    container.addEventListener(
      "click",
      function (e) {
        var btn =
          e.target &&
          e.target.closest &&
          e.target.closest(".w-file-remove-link");
        if (!btn) return;
        var wrap = btn.closest(".w-file-upload");
        if (!wrap) return;
        var inp = wrap.querySelector(
          'input[type="file"][data-santori-profile-doc]',
        );
        if (!inp) return;
        var form = inp.closest('form[data-ms-form="profile"]');
        if (!form) return;
        window.setTimeout(function () {
          markProfileFormDirtyFromKycDocs(form);
        }, 0);
      },
      true,
    );
  }

  function initProfileCmsDocuments() {
    function run() {
      getCurrentMember().then(function (member) {
        if (!member || !(member.id || member._id)) return;
        loadProfileDocumentsFromCms(member);
        wireProfileDocumentUploads(member);
      });
    }
    var ready = window.$memberstackReady;
    if (ready && typeof ready.then === "function") {
      ready.then(function () {
        setTimeout(run, 500);
      });
    } else {
      setTimeout(run, 2000);
    }
  }

  function scheduleProfileFormSaveButtonStates() {
    function run() {
      initProfileFormSaveButtonStates();
    }
    var ready = window.$memberstackReady;
    if (ready && typeof ready.then === "function") {
      ready.then(function () {
        setTimeout(run, 450);
      });
    } else {
      setTimeout(run, 2000);
    }
  }

  function init() {
    var hasProfileChrome =
      document.querySelector(".profile-columns") ||
      document.querySelector(".reservation--rows");
    var hasKycFileInputs = document.querySelector(
      'input[type="file"][data-santori-profile-doc]',
    );
    if (!hasProfileChrome && !hasKycFileInputs) {
      return;
    }

    var historyEl = document.querySelector(".main-container.is--history");
    if (historyEl) {
      historyEl.style.setProperty("display", "none", "important");
    }
    setActiveTrigger("account");

    if (document.querySelector(".reservation--rows")) {
      var ready = window.$memberstackReady;
      if (ready && typeof ready.then === "function") {
        ready.then(loadReservationHistory);
      } else {
        setTimeout(loadReservationHistory, 2000);
      }
    }

    var ready = window.$memberstackReady;
    if (ready && typeof ready.then === "function") {
      ready.then(loadMembershipCard);
    } else {
      setTimeout(loadMembershipCard, 1500);
    }

    scheduleProfileFormSaveButtonStates();
    wireProfileKycRemoveClicks();
    initProfileCmsDocuments();

    document.addEventListener(
      "click",
      function (e) {
        var target = e.target;
        if (
          target &&
          target.closest &&
          target.closest("#profile-membership-card-wrapper")
        ) {
          return;
        }
        var trigger = null;
        if (target && target.getAttribute) {
          var triggerVal = target.getAttribute("data-trigger");
          if (triggerVal === "history" || triggerVal === "account")
            trigger = target;
        }
        if (!trigger && target && target.closest) {
          trigger =
            target.closest('[data-trigger="history"]') ||
            target.closest('[data-trigger="account"]');
        }
        if (trigger) {
          var which = trigger.getAttribute("data-trigger");
          if (which === "history") onHistoryTriggerClick(e);
          else if (which === "account") onAccountTriggerClick(e);
        }
      },
      true,
    );

    // Prevent Memberstack profile modal from opening when clicking inside the profile form area.
    // data-ms-modal="profile" on .main-container.is--main triggers the popup; stop propagation
    // so Memberstack's listener never receives the click. Membership card uses wrapper bubble
    // stopPropagation + button stopPropagation so Wallet works without opening the modal.
    document.addEventListener(
      "click",
      function (e) {
        var target = e.target;
        if (!target || !target.closest) return;
        if (target.closest("#profile-membership-card-wrapper")) {
          return;
        }
        var insideProfileModal = target.closest(
          '.main-container.is--main[data-ms-modal="profile"]',
        );
        if (insideProfileModal) {
          e.stopPropagation();
        }
      },
      true,
    );
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
