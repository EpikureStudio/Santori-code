# Currency Order Change: GBP → EUR → USD

## Overview

Changed the currency display order from **Dollar → Euro → Pound** to **Pound → Euro → Dollar**.

## Previous Order
| Index | Currency | Symbol |
|-------|----------|--------|
| 0 | USD | $ |
| 1 | EUR | € |
| 2 | GBP | £ |

## New Order
| Index | Currency | Symbol |
|-------|----------|--------|
| 0 | GBP | £ |
| 1 | EUR | € |
| 2 | USD | $ |

## Changes Made

### 1. Updated Currency Arrays (3 locations)

**storeBasePrices() function:**
```javascript
const currencies = [
  { class: "is--gbp", key: "gbp" },   // Index 0: £ Pound
  { class: "is--euro", key: "euro" }, // Index 1: € Euro
  { class: "is--usd", key: "usd" },   // Index 2: $ Dollar
];
```

**updatePricesForDates() function:**
```javascript
const currencies = [
  { class: "is--gbp", key: "gbp", symbol: "£" },   // Index 0: £ Pound
  { class: "is--euro", key: "euro", symbol: "€" }, // Index 1: € Euro
  { class: "is--usd", key: "usd", symbol: "$" },   // Index 2: $ Dollar
];
```

**applyMembershipPricing() function:**
```javascript
const currencies = [
  { class: "is--gbp", index: 0 },   // Index 0: £ Pound
  { class: "is--euro", index: 1 },  // Index 1: € Euro
  { class: "is--usd", index: 2 },   // Index 2: $ Dollar
];
```

### 2. Updated Currency Keys Array

```javascript
// OLD: ["usd", "euro", "gbp"]
// NEW:
const currencyKeys = ["gbp", "euro", "usd"]; // Order: £, €, $
```

### 3. Updated Currency Symbols Array

```javascript
// OLD: ["$", "€", "£"]
// NEW:
const currencySymbols = ["£", "€", "$"]; // Order: Pound, Euro, Dollar
```

### 4. Updated Default Currency

```javascript
// Default currency is now GBP (£) instead of USD ($)
localStorage.getItem("selectedCurrency") || "0" // 0 = £ (was $)
```

### 5. Updated Console Logs

**storeBasePrices():**
```javascript
console.log("GBP (£):", basePrices.gbp);
console.log("EUR (€):", basePrices.euro);
console.log("USD ($):", basePrices.usd);
```

**applyMembershipPricing():**
```javascript
console.log("GBP (£):", basePrices.gbp);
console.log("EUR (€):", basePrices.euro);
console.log("USD ($):", basePrices.usd);
```

## Impact on HTML

The HTML structure should have prices in this order:

```html
<!-- Index 0: GBP -->
<div class="heading-style-10 is--price-old">£23,000 — £40,000</div>
<div class="heading-style-12 is--price">£18,400 — £32,000</div>

<!-- Index 1: EUR -->
<div class="heading-style-10 is--price-old">€23,000 — €40,000</div>
<div class="heading-style-12 is--price">€18,400 — €32,000</div>

<!-- Index 2: USD -->
<div class="heading-style-10 is--price-old">$23,000 — $40,000</div>
<div class="heading-style-12 is--price">$18,400 — $32,000</div>
```

## Currency Switcher Buttons

The currency trigger buttons should also be in this order:

```html
<!-- Index 0: GBP (first/default) -->
<div class="currency-trigger is--active">£</div>

<!-- Index 1: EUR -->
<div class="currency-trigger">€</div>

<!-- Index 2: USD -->
<div class="currency-trigger">$</div>
```

## CSS Transform Values

The Y-axis transform values remain the same logic, but apply to different currencies:

```javascript
// Index 0 (£): y = 0
// Index 1 (€): y = -1.6em
// Index 2 ($): y = -3.2em
```

## Default Behavior

When a user first visits the page (no saved preference):
- **Before**: USD ($) was shown by default
- **After**: GBP (£) is shown by default

## localStorage Migration

Existing users with saved preferences:
- `"selectedCurrency": "0"` → Now shows £ (was $)
- `"selectedCurrency": "1"` → Still shows € (unchanged)
- `"selectedCurrency": "2"` → Now shows $ (was £)

**Note**: Users who previously saved USD will see GBP, and users who saved GBP will see USD after this change. You may want to clear localStorage or add a migration script if this is a concern.

## Testing Checklist

✅ **Page Load**
- Default currency should be £ (Pound)
- First price displayed should be in GBP

✅ **Currency Switching**
- Click £ → Should show Pound prices
- Click € → Should show Euro prices
- Click $ → Should show Dollar prices

✅ **Price Storage**
- Console should log: "GBP (£): ...", "EUR (€): ...", "USD ($): ..."
- Order should match new sequence

✅ **Membership Discounts**
- Should apply correctly to all three currencies in new order

✅ **Date Selection**
- Should multiply prices correctly for all currencies

✅ **localStorage**
- Saved preference should work with new indices

## Files Modified

- `/product.js` - 7 locations updated:
  - 3 currency arrays (lines ~108, ~231, ~2094)
  - currencyKeys array (line ~2254)
  - currencySymbols array (line ~2323)
  - 2 console log sections (lines ~185, ~2274)
  - 1 comment update (line ~1837)

## Rollback

To revert to the old order ($ → € → £), change all arrays back to:
```javascript
["usd", "euro", "gbp"]  // or with full objects in respective format
```
