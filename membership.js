// Memberstack integration to display membership plan
document.addEventListener("DOMContentLoaded", async function () {
  // Define tier hierarchy (lower number = lower tier)
  const tierHierarchy = {
    gold: 1,
    platinum: 2,
    titanium: 3,
  };

  // Function to extract plan name from plan ID
  function extractPlanName(planId) {
    if (!planId) return null;
    // Extract plan name from ID format: pln_titanium-432f035u -> titanium
    const match = planId.match(/pln_([a-zA-Z]+)/);
    if (!match) return null;

    let planName = match[1].toLowerCase();
    // Normalize common misspelling: platinium -> platinum
    if (planName === "platinium") {
      planName = "platinum";
    }
    return planName;
  }

  // Function to get plan name from card title
  function getPlanNameFromCard(cardElement) {
    // Try multiple selectors to find the title
    let titleElement = cardElement.querySelector(".heading-style-20.is--title");

    if (!titleElement) {
      // Try alternative selectors
      titleElement = cardElement.querySelector(".heading-style-20");
      console.log(
        "    Trying alternative selector .heading-style-20:",
        !!titleElement
      );
    }

    if (!titleElement) {
      titleElement = cardElement.querySelector("[class*='heading']");
      console.log("    Trying selector [class*='heading']:", !!titleElement);
    }

    if (!titleElement) {
      console.log("    ERROR: Could not find title element");
      console.log("    Card HTML:", cardElement.innerHTML.substring(0, 200));
      return null;
    }

    const titleText = titleElement.textContent.toLowerCase().trim();
    console.log(`    Title text found: "${titleText}"`);

    // Map card titles to plan names
    if (titleText.includes("gold")) return "gold";
    if (titleText.includes("platinum") || titleText.includes("platinium"))
      return "platinum";
    if (titleText.includes("titanium")) return "titanium";

    console.log(
      `    WARNING: Title text doesn't match any plan: "${titleText}"`
    );
    return null;
  }

  // Function to capitalize plan name
  function capitalizePlanName(planName) {
    return planName.charAt(0).toUpperCase() + planName.slice(1);
  }

  // Function to update pricing cards based on user membership
  function updatePricingCards() {
    console.log("=== updatePricingCards called ===");

    // Get user's membership from localStorage (set by script.js)
    const membershipPlanId = localStorage.getItem("userMembership");
    console.log("Membership plan ID from localStorage:", membershipPlanId);

    if (!membershipPlanId) {
      console.log("No membership found, skipping pricing card updates");
      return;
    }

    const userPlan = extractPlanName(membershipPlanId);
    console.log("Extracted plan name:", userPlan);

    if (!userPlan || !tierHierarchy[userPlan]) {
      console.log("Could not determine user's plan tier");
      return;
    }

    const userTierLevel = tierHierarchy[userPlan];
    console.log(`User plan: ${userPlan} (tier level: ${userTierLevel})`);

    // Find all pricing cards
    const pricingCards = document.querySelectorAll(".pricing--item-parent");
    console.log(`Found ${pricingCards.length} pricing cards`);

    pricingCards.forEach((card, index) => {
      console.log(`\n--- Processing card ${index + 1} ---`);
      const cardPlan = getPlanNameFromCard(card);
      console.log(`  Card plan name: ${cardPlan}`);

      if (!cardPlan || !tierHierarchy[cardPlan]) {
        console.log(`  Skipping card - invalid plan name`);
        return;
      }

      const cardTierLevel = tierHierarchy[cardPlan];
      const buttonContainer = card.querySelector(".div-block-12");
      const buttonLink = card.querySelector(".btn");

      console.log(`  Button container found: ${!!buttonContainer}`);
      console.log(`  Button link found: ${!!buttonLink}`);

      if (!buttonContainer || !buttonLink) {
        console.log(`  Skipping card - missing button elements`);
        return;
      }

      console.log(`Processing ${cardPlan} card (tier level: ${cardTierLevel})`);

      if (cardTierLevel < userTierLevel) {
        // Lower tier: Remove the button
        buttonContainer.style.display = "none";
        console.log(`  -> Hiding button for lower tier ${cardPlan}`);
      } else if (cardTierLevel === userTierLevel) {
        // Current tier: Change to "you are [plan]", convert to div, add is--inactive
        console.log(`  -> Current tier match! Updating ${cardPlan} card`);
        console.log(`  -> Button link found:`, buttonLink);

        const buttonText = buttonLink.querySelector(".btn-animate-chars__text");
        console.log(`  -> Button text element:`, buttonText);

        if (buttonText) {
          // Clear existing spans and set new text
          buttonText.innerHTML = "";
          const text = `you are ${capitalizePlanName(cardPlan)}`;
          text.split("").forEach((char) => {
            const span = document.createElement("span");
            span.textContent = char;
            span.style.transitionDelay = "0s";
            if (char === " ") span.style.whiteSpace = "pre";
            buttonText.appendChild(span);
          });
          console.log(`  -> Updated button text to: "${text}"`);
        } else {
          console.log(
            `  -> ERROR: Could not find .btn-animate-chars__text element`
          );
        }

        // Convert <a> to <div>
        const newDiv = document.createElement("div");
        newDiv.className = buttonLink.className + " is--inactive";
        newDiv.innerHTML = buttonLink.innerHTML;
        buttonLink.parentNode.replaceChild(newDiv, buttonLink);

        console.log(
          `  -> Converted link to div with class: ${newDiv.className}`
        );
      } else {
        // Higher tier: Change to "Request upgrade"
        const buttonText = buttonLink.querySelector(".btn-animate-chars__text");
        if (buttonText) {
          buttonText.innerHTML = "";
          const text = "Request upgrade";
          text.split("").forEach((char) => {
            const span = document.createElement("span");
            span.textContent = char;
            span.style.transitionDelay = "0s";
            if (char === " ") span.style.whiteSpace = "pre";
            buttonText.appendChild(span);
          });
        }

        // Update link to /concierge-on-demand
        buttonLink.href = "/concierge-on-demand";

        console.log(`  -> Updated to upgrade link for higher tier ${cardPlan}`);
      }
    });
  }

  // Try to update immediately if membership is already detected
  updatePricingCards();

  // Also check after delays to ensure script.js has run
  setTimeout(updatePricingCards, 500);
  setTimeout(updatePricingCards, 1000);
});
