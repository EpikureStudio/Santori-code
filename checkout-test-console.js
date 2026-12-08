// =====================================================
// CHECKOUT POPULATION TEST - Paste this in browser console
// =====================================================
// This is a standalone version for testing in the browser console
// Use this to test if the population logic works before adding to Webflow

(function() {
  console.log("🧪 Testing checkout population...");

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);

  // Extract data
  const data = {
    formType: urlParams.get("formType"),
    productName: urlParams.get("productName") || urlParams.get("property") || urlParams.get("yacht"),
    firstname: urlParams.get("firstname"),
    lastname: urlParams.get("lastname"),
    email: urlParams.get("email") || urlParams.get("Email"),
    phone: urlParams.get("phone"),
    checkin: urlParams.get("checkin"),
    checkout: urlParams.get("checkout"),
    departure: urlParams.get("departure"),
    guests: urlParams.get("guests"),
    children: urlParams.get("children"),
    price: urlParams.get("price"),
    currency: urlParams.get("currency"),
    budget: urlParams.get("budget"),
    nights: urlParams.get("nights"),
  };

  console.log("📦 Extracted data:", data);

  // 1. POPULATE PRODUCT NAME
  if (data.productName) {
    const descElements = Array.from(document.querySelectorAll("div, p, span"));
    let descriptionElement = descElements.find(el => 
      el.textContent.trim() === "Little description" && 
      !el.querySelector("*")
    );
    
    if (descriptionElement) {
      descriptionElement.textContent = data.productName;
      console.log("✅ Product name:", data.productName);
    } else {
      console.log("❌ Product name element not found");
    }
  }

  // 2. POPULATE DATES
  if (data.checkin && data.checkout) {
    const checkinDate = new Date(data.checkin);
    const checkoutDate = new Date(data.checkout);
    
    const formatDate = (date) => {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    };

    const dateRangeText = `${formatDate(checkinDate)} - ${formatDate(checkoutDate)}`;
    
    const allElements = Array.from(document.querySelectorAll("div, span, p, a"));
    let dateElement = allElements.find(el => 
      el.textContent.trim().toUpperCase().includes("CHECK-IN") && 
      el.textContent.trim().toUpperCase().includes("CHECK-OUT") &&
      !el.querySelector("*")
    );
    
    if (dateElement) {
      dateElement.textContent = dateRangeText;
      console.log("✅ Date range:", dateRangeText);
    } else {
      console.log("❌ Date element not found");
    }
  }

  // 3. POPULATE ADULTS
  if (data.guests) {
    const allInputs = Array.from(document.querySelectorAll('input[type="text"], input[type="number"], input:not([type])'));
    
    let adultsInput = null;
    for (const input of allInputs) {
      const parent = input.closest('div');
      if (parent && parent.textContent.toUpperCase().includes("ADULTS")) {
        adultsInput = input;
        break;
      }
    }
    
    if (adultsInput) {
      adultsInput.value = data.guests;
      adultsInput.dispatchEvent(new Event('input', { bubbles: true }));
      adultsInput.dispatchEvent(new Event('change', { bubbles: true }));
      console.log("✅ Adults:", data.guests);
    } else {
      console.log("❌ Adults input not found");
    }
  }

  // 4. POPULATE CHILDREN
  if (data.children) {
    const allInputs = Array.from(document.querySelectorAll('input[type="text"], input[type="number"], input:not([type])'));
    
    let childrenInput = null;
    for (const input of allInputs) {
      const parent = input.closest('div');
      if (parent && parent.textContent.toUpperCase().includes("CHILDREN")) {
        childrenInput = input;
        break;
      }
    }
    
    if (childrenInput) {
      childrenInput.value = data.children;
      childrenInput.dispatchEvent(new Event('input', { bubbles: true }));
      console.log("✅ Children:", data.children);
    } else {
      console.log("❌ Children input not found");
    }
  }

  // 5. POPULATE PRICE
  if (data.budget || data.price) {
    const priceText = data.budget || data.price;
    
    const allElements = Array.from(document.querySelectorAll("div, span, p"));
    let totalPriceElement = allElements.find(el => 
      (el.textContent.trim() === "€00" || el.textContent.trim() === "€0" || el.textContent.trim() === "¢00") &&
      !el.querySelector("*")
    );
    
    if (totalPriceElement) {
      totalPriceElement.textContent = priceText;
      console.log("✅ Total price:", priceText);
    } else {
      console.log("❌ Total price element not found");
    }

    // Update nights
    if (data.nights) {
      const nightsElements = allElements.filter(el => 
        el.textContent.includes("16") && el.textContent.includes("nights")
      );
      
      for (const nightsEl of nightsElements) {
        nightsEl.textContent = nightsEl.textContent.replace("16", data.nights);
        console.log("✅ Nights:", data.nights);
      }
      
      // Update stay price (second €00)
      const priceElements = allElements.filter(el => 
        (el.textContent.trim() === "€00" || el.textContent.trim() === "¢00") &&
        !el.querySelector("*")
      );
      
      if (priceElements.length >= 2) {
        priceElements[1].textContent = priceText;
        console.log("✅ Stay price:", priceText);
      }
    }
  }

  // 6. POPULATE USER DETAILS
  const fieldMappings = [
    { selector: 'input[placeholder*="First name"]', value: data.firstname },
    { selector: 'input[placeholder*="Last name"]', value: data.lastname },
    { selector: 'input[placeholder*="Phone"]', value: data.phone },
    { selector: 'input[placeholder*="Email"]', value: data.email },
  ];

  fieldMappings.forEach((mapping) => {
    if (mapping.value) {
      const field = document.querySelector(mapping.selector);
      if (field) {
        field.value = mapping.value;
        console.log(`✅ Populated: ${mapping.selector.substring(0, 30)}...`);
      }
    }
  });

  console.log("🎉 Checkout population test complete!");
})();
