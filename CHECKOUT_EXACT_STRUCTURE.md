# Quick Reference: Exact HTML Structure for Checkout

## Copy-Paste Ready Structure

Based on your actual Webflow checkout page, here's the exact structure needed:

---

## 1. Adults Counter

```html
<div class="guest_wrapper is--checkout">
  <div class="formpopup_text is-checkout">Adults</div>
  <div class="guest_inside-wrapper">
    
    <!-- Minus Button -->
    <a href="#" class="guest_moins is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="2" viewBox="0 0 9 2" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 0.5H9V1.5H0V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    
    <!-- Count Display (IMPORTANT: Add data-checkout="adults") -->
    <div class="div-block-22">
      <div id="adults" data-checkout="adults" class="guest_chiffre">0</div>
    </div>
    
    <!-- Plus Button -->
    <a href="#" class="guest_plus is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="10" viewBox="0 0 9 10" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 4.5H9V5.5H0V4.5Z" fill="#554039"></path>
          <path d="M4 0.5H5V9.5H4V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    
  </div>
</div>
```

**✅ Key Points:**
- `data-checkout="adults"` goes on the DIV with class `.guest_chiffre`
- Buttons have `.is--checkout` class
- The DIV shows the number (not an input field)

---

## 2. Children Counter

```html
<div class="guest_wrapper is--checkout">
  <div class="formpopup_text is-checkout">Children (under 13)</div>
  <div class="guest_inside-wrapper">
    
    <!-- Minus Button -->
    <a href="#" class="guest_moins is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="2" viewBox="0 0 9 2" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 0.5H9V1.5H0V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    
    <!-- Count Display (IMPORTANT: Add data-checkout="kids") -->
    <div class="div-block-23">
      <div id="children" data-checkout="kids" class="guest_chiffre">0</div>
    </div>
    
    <!-- Plus Button -->
    <a href="#" class="guest_plus is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="10" viewBox="0 0 9 10" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 4.5H9V5.5H0V4.5Z" fill="#554039"></path>
          <path d="M4 0.5H5V9.5H4V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    
  </div>
</div>
```

**✅ Key Points:**
- `data-checkout="kids"` goes on the DIV with class `.guest_chiffre`
- Default value is "0"
- Same button structure as adults

---

## 3. In Webflow: What You Need to Add

If your structure already exists, just add these attributes:

### For Adults:
Find the DIV with `id="adults"` and add:
```
data-checkout="adults"
```

### For Children:
Find the DIV with `id="children"` and add:
```
data-checkout="kids"
```

### In Webflow Designer:
1. Select the adults count DIV
2. In Settings panel, add Custom Attribute:
   - Name: `data-checkout`
   - Value: `adults`

3. Select the children count DIV
4. Add Custom Attribute:
   - Name: `data-checkout`
   - Value: `kids`

---

## 4. How the Script Works

### When Checkout Page Loads:

1. **Finds adults DIV:** `document.querySelector('[data-checkout="adults"]')`
2. **Updates text:** `adultsElement.textContent = "4"` (from URL params)
3. **Sets up buttons:** 
   - Plus button increments: `textContent++`
   - Minus button decrements: `textContent--` (min: 1)

4. **Finds children DIV:** `document.querySelector('[data-checkout="kids"]')`
5. **Updates text:** `kidsElement.textContent = "2"` (from URL params)
6. **Sets up buttons:**
   - Plus button increments: `textContent++`
   - Minus button decrements: `textContent--` (min: 0)

---

## 5. Counter Button Classes

**✅ Correct Structure:**
```html
<a href="#" class="guest_plus is--checkout w-inline-block">
<a href="#" class="guest_moins is--checkout w-inline-block">
```

**❌ Won't Work:**
```html
<a href="#" class="guest_plus w-inline-block">  <!-- Missing .is--checkout -->
<a href="#" class="guest_moins">  <!-- Missing .is--checkout -->
```

---

## 6. Testing in Webflow

### Step 1: Add Attributes
- Add `data-checkout="adults"` to adults DIV
- Add `data-checkout="kids"` to children DIV

### Step 2: Publish Site

### Step 3: Test in Browser Console
1. Go to checkout page with URL params
2. Open console (F12)
3. Run: `document.querySelector('[data-checkout="adults"]')`
4. Should return the DIV element
5. Run: `document.querySelector('[data-checkout="kids"]')`
6. Should return the DIV element

### Step 4: Test Population
Paste `checkout-test-console-v2.js` in console

Expected output:
```
✅ Adults: 4
  → Counter buttons found
✅ Children: 2
  → Counter buttons found
```

---

## 7. Complete Structure Checklist

- [ ] Adults DIV has `data-checkout="adults"`
- [ ] Adults DIV has class `.guest_chiffre`
- [ ] Children DIV has `data-checkout="kids"`
- [ ] Children DIV has class `.guest_chiffre`
- [ ] Plus buttons have class `.guest_plus.is--checkout`
- [ ] Minus buttons have class `.guest_moins.is--checkout`
- [ ] Both counters are inside `.guest_inside-wrapper`
- [ ] Default values are "0"

---

## 8. Debugging

### If counter doesn't update:
```javascript
// Check if element exists
const adults = document.querySelector('[data-checkout="adults"]');
console.log('Adults element:', adults);
console.log('Current value:', adults?.textContent);

// Check buttons
const container = adults?.closest('.guest_inside-wrapper');
const plus = container?.querySelector('.guest_plus.is--checkout');
const minus = container?.querySelector('.guest_moins.is--checkout');
console.log('Plus button:', plus);
console.log('Minus button:', minus);
```

### If buttons don't work:
- Verify buttons have `.is--checkout` class
- Check buttons are inside `.guest_inside-wrapper`
- Make sure `checkout.js` is loaded after page elements

---

**Summary:**
- Adults and children are **DIVs** (not inputs)
- Use `textContent` to update (not `value`)
- Buttons need `.is--checkout` class
- Add `data-checkout` attributes in Webflow

**Version:** 2.1 (Updated for actual HTML structure)  
**Date:** February 16, 2026
