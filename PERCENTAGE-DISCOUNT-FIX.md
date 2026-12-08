# Percentage Discount Fix - Villa Elysium

## Problem Statement

The percentage discounts for membership tiers (Gold: 20%, Platinum: 30%, Titanium: 40%) were **not being applied correctly** to the displayed prices on the Villa Elysium product page.

### Issues Found:
1. **Discounts weren't being applied at all** (initial issue)
2. **Both OLD and NEW prices were showing discounted values** (discovered issue)

### Expected Behavior
- **OLD price** (`.heading-style-10.is--price-old`): Shows original base price with strikethrough (e.g., ~~$23,000~~)
- **NEW price** (`.heading-style-12.is--price`): Shows discounted price for member tier (e.g., $18,400 for Gold 20% off)

### Actual Behavior (Before Fix)
- Both OLD and NEW prices were showing the same discounted value
- The strikethrough price was also being updated with the discount, defeating the purpose of showing "original vs discounted"

---

## Root Causes Identified

### 1. **OLD Price Elements Being Modified**
The `updatePricesForDates()` function was incorrectly updating BOTH old and new price elements:
```javascript
// WRONG - This was updating the strikethrough price!
oldPriceElement.textContent = newPriceText;
```

### 2. **Element Selection Failures**
The code was looking for HTML elements using CSS selectors that don't exist:
- Looking for: `.percentage.is--gold` 
- Looking for: `.heading-style-10.is--price-old.is--usd`

### 3. **Timing Issues**
Base prices were being stored at the wrong time (after membership pricing), causing the system to overwrite already-discounted prices.

### 4. **No Fallback Logic**
If the primary selector failed, the code would simply abort instead of trying alternative methods to find the elements.

---

## Fixes Applied

### Fix 0: **CRITICAL - Stop Modifying OLD Price Elements**

This was the key issue causing both prices to show discounts.

**Problem:**
The `updatePricesForDates()` function was updating BOTH old and new price elements:
```javascript
// WRONG - Updates both OLD and NEW prices with discount
oldPriceElement.textContent = newPriceText; // ❌ Should NEVER do this
newPriceElement.textContent = newPriceText; // ✅ This is correct
```

**Solution:**
Removed the code that updates OLD price elements entirely:
```javascript
// NOTE: We do NOT update OLD price elements (.heading-style-10.is--price-old)
// Those should ALWAYS show the original base price (with strikethrough)
// Only the NEW price elements (.heading-style-12.is--price) should show discounts

// REMOVED 30 lines of code that was updating oldPriceElement.textContent
```

**Result:**
- OLD price (`.heading-style-10.is--price-old`): Always shows $23,000 — $40,000 (original)
- NEW price (`.heading-style-12.is--price`): Shows $18,400 — $32,000 (with 20% Gold discount)

### Fix 1: Robust Percentage Element Selection

**Before:**
```javascript
const percentageElement = section.querySelector(
  `.percentage.is--${membershipInfo.class}`
);

if (!percentageElement) {
  console.log("No percentage element found");
  return; // ABORTS!
}
```

**After:**
```javascript
let percentageElement = section.querySelector(
  `.percentage.is--${membershipInfo.class}`
);

// Fallback 1: Try without 'is--' prefix
if (!percentageElement) {
  percentageElement = section.querySelector(
    `.percentage.${membershipInfo.class}`
  );
}

// Fallback 2: Try by index (Gold=0, Platinum=1, Titanium=2)
if (!percentageElement) {
  const allPercentages = section.querySelectorAll(".percentage");
  const membershipIndex = {
    gold: 0,
    platinium: 1,
    titanium: 2,
    odyssey: 3,
  };
  const index = membershipIndex[membershipInfo.class];
  if (index !== undefined && allPercentages[index]) {
    percentageElement = allPercentages[index];
  }
}
```

### Fix 2: Improved Price Element Selection

Added multiple fallback methods to find OLD price elements:

```javascript
// Method 1: Try with currency class
let oldPriceElement = section.querySelector(
  `.heading-style-10.is--price-old.${currency.class}`
);

// Method 2: Try without 'is--' prefix
if (!oldPriceElement) {
  const className = currency.class.replace('is--', '');
  oldPriceElement = section.querySelector(
    `.heading-style-10.is--price-old.${className}`
  );
}

// Method 3: Get by index from section
if (!oldPriceElement) {
  const allOldPrices = section.querySelectorAll(
    ".heading-style-10.is--price-old"
  );
  oldPriceElement = allOldPrices[currency.index];
}

// Method 4: Get by index globally
if (!oldPriceElement) {
  const globalOldPrices = document.querySelectorAll(
    ".heading-style-10.is--price-old"
  );
  oldPriceElement = globalOldPrices[currency.index];
}
```

### Fix 3: Early Base Price Storage

**Before:**
```javascript
// Stored AFTER membership pricing (1200ms delay)
setTimeout(() => {
  storeBasePrices();
}, 1200);
```

**After:**
```javascript
// Store EARLY before any discounts (100ms delay)
setTimeout(() => {
  console.log("EARLY: Storing initial base prices from HTML...");
  storeBasePrices();
}, 100);

// ALSO store at the start of membership pricing
async function applyMembershipPricing() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  storeBasePrices(); // Store BEFORE applying discounts
  
  // Verify they were stored
  if (basePrices.usd.low === 0) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    storeBasePrices(); // Retry if needed
  }
}
```

### Fix 4: Enhanced `storeBasePrices()` Function

Improved to prioritize OLD price elements (which contain original prices):

```javascript
// Get OLD price elements first (original prices)
const oldPriceElements = priceRangeSection.querySelectorAll(
  ".heading-style-10.is--price-old"
);

let priceElements = oldPriceElements;

// Fallback to NEW price elements if OLD not found
if (oldPriceElements.length === 0) {
  priceElements = priceRangeSection.querySelectorAll(
    ".heading-style-12.is--price"
  );
}

// Use index-based selection (more reliable)
const priceElement = priceElements[index];
```

### Fix 5: Improved Regex Pattern

Updated to handle both em dash (—) and hyphen (-):

```javascript
// Old: /[\$€£]?([\d,]+)\s*[—-]\s*[\$€£]?([\d,]+)/
// New: 
const priceMatch = priceText.match(
  /[\$€£]?([\d,]+)\s*[—\-]\s*[\$€£]?([\d,]+)/
);
```

### Fix 6: Enhanced Console Logging

Added comprehensive debugging output:

```javascript
console.log("=== STORING BASE PRICES ===");
console.log(`Found ${oldPriceElements.length} OLD price elements`);
console.log(`--- Storing ${currency.key} prices (index ${index}) ---`);
console.log(`Price text: "${priceText}"`);
console.log(`Parsed: ${lowPrice} - ${highPrice}`);
console.log(`✅ Base ${currency.key} prices stored:`, low, "-", high);
console.log("\n========== MEMBERSHIP PRICING COMPLETE ==========");
```

### Fix 7: Price Validation

Added validation to prevent invalid prices:

```javascript
// Validate prices are reasonable
if (
  isNaN(lowPrice) ||
  isNaN(highPrice) ||
  lowPrice <= 0 ||
  highPrice <= lowPrice
) {
  console.log(`❌ Invalid prices: ${lowPrice} - ${highPrice}`);
  return;
}
```

---

## Testing Checklist

### 1. **Check Browser Console**
When you load the Villa Elysium page, you should see:

```
=== STORING BASE PRICES ===
✅ Price range section found
Found 3 OLD price elements
--- Storing usd prices (index 0) ---
Price text: "$23,000 — $40,000"
✅ Base usd prices stored: 23000 - 40000

========== APPLYING MEMBERSHIP PRICING ==========
Step 1: Storing base prices before discount...
Step 2: Getting membership information...
Current membership: pln_gold-membership-xxxxx
Step 3: Applying membership discount...
✅ Applying 20% discount

=== Processing is--usd (index 0) ===
Old price text: "$23,000 — $40,000"
Parsed prices: $23000 - $40000
Discounted prices (20% off): $18400 - $32000
✅ Updated NEW price from "$23,000 — $40,000" to "$18,400 — $32,000"
✅ Updated base usd prices: 18400 - 32000

========== MEMBERSHIP PRICING COMPLETE ==========
Final discounted base prices:
USD: {low: 18400, high: 32000}
EUR: {low: 18400, high: 32000}
GBP: {low: 18400, high: 32000}
```

### 2. **Visual Verification**

The page should show TWO price displays:
1. **Strikethrough price** (OLD): Always $23,000 — $40,000 (original)
2. **Active price** (NEW): Discounted based on membership

**Without Membership / Not Logged In:**
- ~~Strikethrough~~: $23,000 — $40,000
- **Active Price**: $23,000 — $40,000 (same as original)

**Gold Membership (20% off):**
- ~~Strikethrough~~: $23,000 — $40,000 (original stays)
- **Active Price**: $18,400 — $32,000 ✅

**Platinum Membership (30% off):**
- ~~Strikethrough~~: $23,000 — $40,000 (original stays)
- **Active Price**: $16,100 — $28,000 ✅

**Titanium Membership (40% off):**
- ~~Strikethrough~~: $23,000 — $40,000 (original stays)
- **Active Price**: $13,800 — $24,000 ✅

**IMPORTANT**: The strikethrough price should NEVER change, regardless of membership or date selection.

### 3. **Test Currency Switching**
- Click the £, $, and € buttons
- Prices should animate smoothly between currencies
- All prices should maintain the correct discount

### 4. **Test Date Selection**
- Select check-in and check-out dates
- Prices should multiply based on duration (weekly rate × days/7)
- Discounts should remain applied to the calculated price

---

## Common Issues & Troubleshooting

### Issue: "No percentage element found"
**Solution:** The HTML might not have the `.percentage` elements with the right classes. Check that:
- Percentage elements exist in the HTML
- They are inside the `.relative.is--price-range` section
- Index-based fallback should catch them

### Issue: "Old price element not found"
**Solution:** The code now tries 4 different methods. If all fail:
- Verify `.heading-style-10.is--price-old` elements exist
- Check they're in the correct parent section

### Issue: Prices show $0 - $0
**Solution:** Base prices weren't stored. Check:
- Elements exist on page load
- Timing (100ms delay might need adjustment)
- Console shows "Base prices stored" messages

### Issue: Wrong percentage applied
**Solution:** Check:
- `localStorage.getItem("userMembership")` returns correct plan ID
- Membership mapping includes the plan ID
- Percentage element contains correct number (20, 30, 40)

---

## Files Modified

- `/product.js` - All fixes applied here

## Next Steps

1. Deploy the updated `product.js` to production
2. Test with different membership tiers
3. Verify in browser console that all steps complete successfully
4. Test currency switching and date selection

## Rollback Plan

If issues occur, the membership pricing function can be temporarily disabled:

```javascript
async function applyMembershipPricing() {
  console.log("Membership pricing temporarily disabled");
  return; // Add this line to disable
  // ... rest of function
}
```

This will show base prices to all users while investigating issues.
