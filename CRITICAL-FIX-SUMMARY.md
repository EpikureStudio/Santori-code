# 🔴 CRITICAL FIX: OLD Price Elements Being Modified

## The Issue

Both the strikethrough price (OLD) and active price (NEW) were showing **the same discounted value**, which defeats the purpose of showing a "before/after" price comparison.

### What Was Happening:

```
Gold Member (20% off) saw:
~~$18,400 — $32,000~~  ❌ WRONG (already discounted)
$18,400 — $32,000      ✅ Correct (discounted)
```

### What Should Happen:

```
Gold Member (20% off) should see:
~~$23,000 — $40,000~~  ✅ Original price (strikethrough)
$18,400 — $32,000      ✅ Discounted price (active)
```

---

## Root Cause

The `updatePricesForDates()` function had code that was **modifying both price elements**:

```javascript
// Lines 296-323 in product.js (NOW REMOVED)

// ❌ BAD CODE (was updating the strikethrough price)
if (oldPriceElement) {
  oldPriceElement.textContent = newPriceText; // ❌ SHOULD NEVER DO THIS!
}

// ✅ GOOD CODE (correctly updates the active price)
if (newPriceElement) {
  newPriceElement.textContent = newPriceText; // ✅ This is correct
}
```

---

## The Fix

**Removed 30 lines of code** that was updating OLD price elements (lines 296-323).

Now the code only updates NEW price elements:

```javascript
// NEW price element - UPDATE THIS (shows discount)
if (newPriceElement) {
  newPriceElement.textContent = newPriceText; // ✅ Apply discount
}

// OLD price element - NEVER TOUCH THIS (shows original with strikethrough)
// REMOVED: All code that modified oldPriceElement ❌
```

---

## HTML Structure

Understanding the two price elements:

```html
<!-- OLD PRICE: Original base price (strikethrough) -->
<div class="heading-style-10 is--price-old">
  $23,000 — $40,000  <!-- NEVER CHANGES -->
</div>

<!-- NEW PRICE: Current/discounted price (visible) -->
<div class="heading-style-12 is--price">
  $18,400 — $32,000  <!-- CHANGES based on membership/dates -->
</div>
```

---

## Expected Behavior After Fix

### Price Display Logic:

| User Type | OLD Price (Strikethrough) | NEW Price (Active) |
|-----------|---------------------------|-------------------|
| No membership | $23,000 — $40,000 | $23,000 — $40,000 |
| Gold (20%) | $23,000 — $40,000 | $18,400 — $32,000 |
| Platinum (30%) | $23,000 — $40,000 | $16,100 — $28,000 |
| Titanium (40%) | $23,000 — $40,000 | $13,800 — $24,000 |

### Key Point:
**The OLD price should ALWAYS show $23,000 — $40,000 regardless of:**
- User's membership tier
- Selected dates
- Currency selection

Only the NEW price should change based on discounts and date selection.

---

## Testing Steps

1. **Open browser console** on https://www.santoriclub.com/signature-collection/villa-elysium

2. **Inspect the price elements:**
```javascript
// Check OLD price (should always be $23,000 — $40,000)
document.querySelector('.heading-style-10.is--price-old').textContent

// Check NEW price (should show discount for members)
document.querySelector('.heading-style-12.is--price').textContent
```

3. **Test with different memberships:**
   - Waitlist: Both should show $23,000 — $40,000
   - Gold: OLD = $23,000, NEW = $18,400
   - Platinum: OLD = $23,000, NEW = $16,100
   - Titanium: OLD = $23,000, NEW = $13,800

4. **Test date selection:**
   - Select dates for 2 weeks
   - OLD price should stay $23,000 — $40,000 (unchanged)
   - NEW price should multiply by 2 (e.g., $36,800 — $64,000 for Gold)

5. **Test currency switching:**
   - Switch between $, €, £
   - OLD price should always show base amounts
   - NEW price should show discounted amounts

---

## Files Modified

- `/product.js` - Line 296-323: Removed code that updates OLD price elements

## Lines Removed

```javascript
// ========== UPDATE OLD PRICE ELEMENTS ==========
let oldPriceElement = priceRangeSection.querySelector(...);
// ... 30 lines of code that modified oldPriceElement.textContent
// ALL REMOVED ❌
```

## Code Added

```javascript
// NOTE: We do NOT update OLD price elements (.heading-style-10.is--price-old)
// Those should ALWAYS show the original base price (with strikethrough)
// Only the NEW price elements (.heading-style-12.is--price) should show discounts
```

---

## Impact

✅ **Before Fix**: Both prices showed discount (confusing, no price comparison)
✅ **After Fix**: OLD shows original, NEW shows discount (clear price comparison)

This fix ensures users can clearly see:
1. What the original price was
2. How much they're saving with their membership
