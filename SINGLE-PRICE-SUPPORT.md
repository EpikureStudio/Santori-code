# Enhancement: Support for Single Price and Price Ranges

## Overview

Updated the pricing system to handle **both single prices and price ranges**:
- **Single price**: `$23,000`
- **Price range**: `$23,000 — $40,000`

## Changes Made

### 1. Updated `storeBasePrices()` Function

**Before**: Only matched price ranges
```javascript
const priceMatch = priceText.match(
  /[\$€£]?([\d,]+)\s*[—\-]\s*[\$€£]?([\d,]+)/
);
```

**After**: Tries range first, falls back to single price
```javascript
// Try RANGE first: "$23,000 — $40,000"
let priceRangeMatch = priceText.match(
  /[\$€£]?([\d,]+)\s*[—\-]\s*[\$€£]?([\d,]+)/
);

if (priceRangeMatch) {
  lowPrice = parseFloat(priceRangeMatch[1].replace(/,/g, ""));
  highPrice = parseFloat(priceRangeMatch[2].replace(/,/g, ""));
} else {
  // Fallback to SINGLE: "$23,000"
  const singlePriceMatch = priceText.match(/[\$€£]?([\d,]+)/);
  if (singlePriceMatch) {
    const price = parseFloat(singlePriceMatch[1].replace(/,/g, ""));
    lowPrice = price;
    highPrice = price; // Same value for both
  }
}
```

### 2. Updated `updatePricesForDates()` Function

**Before**: Always output price range
```javascript
const newPriceText = `${currency.symbol}${formattedLowPrice} — ${currency.symbol}${formattedHighPrice}`;
```

**After**: Output single price if low === high
```javascript
let newPriceText;
if (newLowPrice === newHighPrice) {
  newPriceText = `${currency.symbol}${formattedLowPrice}`;
} else {
  newPriceText = `${currency.symbol}${formattedLowPrice} — ${currency.symbol}${formattedHighPrice}`;
}
```

### 3. Updated `applyMembershipPricing()` Function

Same logic applied:
- Parses both range and single price formats
- Outputs single price if discounted low === high
- Outputs range if discounted low !== high

### 4. Updated Validation Logic

**Before**: Required `highPrice > lowPrice`
```javascript
if (lowPrice > 0 && highPrice > lowPrice) {
  // Valid
}
```

**After**: Allows `highPrice >= lowPrice`
```javascript
if (lowPrice > 0 && highPrice >= lowPrice) {
  // Valid (handles single prices where low === high)
}
```

## Examples

### Single Price Input

**HTML:**
```html
<div class="heading-style-10 is--price-old">$23,000</div>
```

**After Gold 20% Discount:**
```html
<div class="heading-style-10 is--price-old">$23,000</div> <!-- Unchanged -->
<div class="heading-style-12 is--price">$18,400</div> <!-- Discounted -->
```

**After 2-week date selection:**
```html
<div class="heading-style-10 is--price-old">$23,000</div> <!-- Unchanged -->
<div class="heading-style-12 is--price">$36,800</div> <!-- 2x multiplier -->
```

### Price Range Input

**HTML:**
```html
<div class="heading-style-10 is--price-old">$23,000 — $40,000</div>
```

**After Gold 20% Discount:**
```html
<div class="heading-style-10 is--price-old">$23,000 — $40,000</div> <!-- Unchanged -->
<div class="heading-style-12 is--price">$18,400 — $32,000</div> <!-- Discounted -->
```

**After 2-week date selection:**
```html
<div class="heading-style-10 is--price-old">$23,000 — $40,000</div> <!-- Unchanged -->
<div class="heading-style-12 is--price">$36,800 — $64,000</div> <!-- 2x multiplier -->
```

## Console Output Examples

### Single Price
```
--- Storing usd prices (index 0) ---
Price text: "$23,000"
Parsed SINGLE price: 23000
✅ Base usd prices stored: 23000

Processing is--usd (index 0)
Old price text: "$23,000"
Parsed SINGLE price: $23000
Discounted prices (20% off): $18400 - $18400
New SINGLE price: "$18,400"
✅ Updated NEW price to "$18,400"
```

### Price Range
```
--- Storing usd prices (index 0) ---
Price text: "$23,000 — $40,000"
Parsed RANGE: 23000 - 40000
✅ Base usd prices stored: 23000 - 40000

Processing is--usd (index 0)
Old price text: "$23,000 — $40,000"
Parsed RANGE: $23000 - $40000
Discounted prices (20% off): $18400 - $32000
New RANGE price: "$18,400 — $32,000"
✅ Updated NEW price to "$18,400 — $32,000"
```

## Testing Scenarios

### 1. Single Price Property
- Upload a property with single price: `$23,000`
- ✅ Should store as: `{low: 23000, high: 23000}`
- ✅ Gold discount: Show `$18,400` (not `$18,400 — $18,400`)
- ✅ Date selection (2 weeks): Show `$36,800` (not `$36,800 — $36,800`)

### 2. Price Range Property
- Upload a property with range: `$23,000 — $40,000`
- ✅ Should store as: `{low: 23000, high: 40000}`
- ✅ Gold discount: Show `$18,400 — $32,000`
- ✅ Date selection (2 weeks): Show `$36,800 — $64,000`

### 3. Mixed Currencies
- USD: `$23,000`
- EUR: `€20,000 — €35,000`
- GBP: `£18,000`
- ✅ Each should be handled independently
- ✅ Single prices stay single, ranges stay ranges

## Benefits

1. **Flexibility**: Properties can use either pricing format
2. **Cleaner Display**: Single prices don't show redundant range (e.g., `$23,000` instead of `$23,000 — $23,000`)
3. **Backward Compatible**: Existing price ranges continue to work
4. **Automatic Detection**: System automatically detects format

## Files Modified

- `/product.js` - Three functions updated:
  - `storeBasePrices()` (lines ~141-175)
  - `updatePricesForDates()` (lines ~260-280)
  - `applyMembershipPricing()` (lines ~2148-2210)

## No Breaking Changes

All existing properties with price ranges will continue to work exactly as before. This is purely an additive enhancement.
