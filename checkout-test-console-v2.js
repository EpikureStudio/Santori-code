// =====================================================
// CHECKOUT POPULATION TEST v2 - Uses data-checkout attributes
// =====================================================
// Paste this in browser console to test checkout population

(function() {
  console.log("🧪 Testing checkout population with data-checkout attributes...");

  // Get URL parameters
  const urlParams = new URLSearchParams(window.location.search);

  // Extract data
  const data = {
    formType: urlParams.get("formType"),
    productName: urlParams.get("productName") || urlParams.get("property") || urlParams.get("yacht"),
    productImage: urlParams.get("productImage"),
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

  // 1. POPULATE PRODUCT IMAGE
  if (data.productImage) {
    const imageElement = document.querySelector('.image-absolute-100.is--checkout');
    if (imageElement) {
      imageElement.src = data.productImage;
      imageElement.alt = data.productName || 'Product image';
      console.log("✅ Product image:", data.productImage);
    } else {
      console.log("❌ Image element not found (.image-absolute-100.is--checkout)");
    }
  }

  // 2. POPULATE PRODUCT NAME using data-checkout="name"
  if (data.productName) {
    const nameElement = document.querySelector('[data-checkout="name"]');
    if (nameElement) {
      nameElement.textContent = data.productName;
      console.log("✅ Product name:", data.productName);
    } else {
      console.log("❌ Name element not found ([data-checkout='name'])");
    }
  }

  // 3. POPULATE DATES
  if (data.checkin && data.checkout) {
    const checkinDate = new Date(data.checkin);
    const checkoutDate = new Date(data.checkout);
    
    const formatDate = (date) => {
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      return `${month}/${day}/${year}`;
    };

    // Update .checkin-date (check-in)
    const checkinElement = document.querySelector('.checkin-date');
    if (checkinElement) {
      checkinElement.textContent = formatDate(checkinDate);
      console.log("✅ Check-in:", formatDate(checkinDate));
    } else {
      console.log("❌ Check-in element not found (.checkin-date)");
    }
    
    // Update .checkout-date (check-out)
    const checkoutElement = document.querySelector('.checkout-date');
    if (checkoutElement) {
      checkoutElement.textContent = formatDate(checkoutDate);
      console.log("✅ Check-out:", formatDate(checkoutDate));
    } else {
      console.log("❌ Check-out element not found (.checkout-date)");
    }

    // Calculate and update stay duration
    if (data.nights) {
      const stayDurationElement = document.querySelector('[data-checkout="stay_duration"]');
      if (stayDurationElement) {
        stayDurationElement.textContent = data.nights;
        console.log("✅ Stay duration:", data.nights, "nights");
      } else {
        console.log("❌ Stay duration element not found ([data-checkout='stay_duration'])");
      }
    }

    // Populate "date" field with both dates
    const dateField = document.getElementById('date') || 
                     document.querySelector('input[name="date"]');
    if (dateField) {
      dateField.value = `${data.checkin} | ${data.checkout}`;
      console.log("✅ Date field populated with both dates:", `${data.checkin} | ${data.checkout}`);
    } else {
      console.log("❌ Date field not found (#date or input[name='date'])");
    }
  }

  // 4. POPULATE ADULTS using data-checkout="adults"
  if (data.guests) {
    const adultsElement = document.querySelector('[data-checkout="adults"]');
    if (adultsElement) {
      adultsElement.textContent = data.guests;
      console.log("✅ Adults:", data.guests);
      
      // Test counter buttons
      const container = adultsElement.closest('.guest_inside-wrapper');
      if (container) {
        const plusBtn = container.querySelector('.guest_plus.is--checkout');
        const minusBtn = container.querySelector('.guest_moins.is--checkout');
        if (plusBtn && minusBtn) {
          console.log("  → Counter buttons found");
        } else {
          console.log("  ⚠️ Counter buttons not found");
        }
      }
    } else {
      console.log("❌ Adults element not found ([data-checkout='adults'])");
    }
  }

  // 5. POPULATE CHILDREN using data-checkout="kids"
  const childrenCount = data.children || "0";
  const kidsElement = document.querySelector('[data-checkout="kids"]');
  if (kidsElement) {
    kidsElement.textContent = childrenCount;
    console.log("✅ Children:", childrenCount);
    
    // Test counter buttons
    const container = kidsElement.closest('.guest_inside-wrapper');
    if (container) {
      const plusBtn = container.querySelector('.guest_plus.is--checkout');
      const minusBtn = container.querySelector('.guest_moins.is--checkout');
      if (plusBtn && minusBtn) {
        console.log("  → Counter buttons found");
      } else {
        console.log("  ⚠️ Counter buttons not found");
      }
    }
  } else {
    console.log("❌ Children element not found ([data-checkout='kids'])");
  }

  // 6. POPULATE PRICE using data-checkout="price"
  if (data.budget || data.price) {
    const priceText = data.budget || data.price;
    const priceElement = document.querySelector('[data-checkout="price"]');
    
    if (priceElement) {
      priceElement.textContent = priceText;
      console.log("✅ Price:", priceText);
    } else {
      console.log("❌ Price element not found ([data-checkout='price'])");
    }
  }

  // 7. POPULATE USER DETAILS
  const fieldMappings = [
    { selector: 'input[placeholder*="First name"]', value: data.firstname, name: "First name" },
    { selector: 'input[placeholder*="Last name"]', value: data.lastname, name: "Last name" },
    { selector: 'input[placeholder*="Phone"]', value: data.phone, name: "Phone" },
    { selector: 'input[placeholder*="Email"]', value: data.email, name: "Email" },
  ];

  fieldMappings.forEach((mapping) => {
    if (mapping.value) {
      const field = document.querySelector(mapping.selector);
      if (field) {
        field.value = mapping.value;
        console.log(`✅ ${mapping.name}:`, mapping.value);
      } else {
        console.log(`❌ ${mapping.name} field not found`);
      }
    }
  });

  console.log("\n📋 Summary:");
  console.log("Expected elements:");
  console.log("  - .image-absolute-100.is--checkout (product image)");
  console.log("  - [data-checkout='name'] (product name)");
  console.log("  - .checkin-date (check-in date)");
  console.log("  - .checkout-date (check-out date)");
  console.log("  - [data-checkout='stay_duration'] (number of nights)");
  console.log("  - [data-checkout='adults'] (adults count)");
  console.log("  - [data-checkout='kids'] (children count)");
  console.log("  - [data-checkout='price'] (price)");
  console.log("  - .date-link (opens date picker)");
  console.log("  - Form inputs for user details");

  console.log("\n🎉 Checkout population test complete!");
})();
