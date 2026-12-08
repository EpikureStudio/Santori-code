# ✅ UPDATED: Checkout System with data-checkout Attributes

## 🎯 What Changed

The checkout system now uses **`data-checkout` attributes** to identify and populate elements, making it cleaner and more reliable.

---

## 📦 Updated Files

### 1. **checkout.js** (UPDATED)
- Now uses `data-checkout` attributes instead of searching by text
- Grabs first product image from hero swiper
- Sets up +/- counter buttons automatically
- More reliable element targeting

### 2. **checkout-test-console-v2.js** (NEW)
- Updated test script for browser console
- Uses `data-checkout` attributes
- Better debugging messages

### 3. **CHECKOUT_HTML_STRUCTURE.md** (NEW)
- Complete reference for required HTML structure
- Shows exactly which attributes to use
- Includes testing checklist

---

## 🔧 Required HTML Structure

Your checkout page needs these specific elements:

| Element | Selector | Purpose |
|---------|----------|---------|
| Product Image | `.image-absolute-100.is--checkout` | First image from product page |
| Product Name | `[data-checkout="name"]` | Property/Yacht/Jet/Cruise name |
| Check-in Date | `.checkin-date` (1st) | Check-in date |
| Check-out Date | `.checkin-date` (2nd) | Check-out date |
| Date Link | `.date-link` | Opens date picker |
| Adults | `[data-checkout="adults"]` | Number of adults |
| Children | `[data-checkout="kids"]` | Number of children |
| Price | `[data-checkout="price"]` | Total price with currency |
| Counter Buttons | `.guest_plus`, `.guest_moins` | +/- buttons |

### User Details Form (Standard Webflow)
- First name: `input[placeholder*="First name"]`
- Last name: `input[placeholder*="Last name"]`
- Phone: `input[placeholder*="Phone"]`
- Email: `input[placeholder*="Email"]`

---

## 🧪 How to Test (3 Steps)

### Step 1: Add data-checkout Attributes to Webflow

In your checkout page, add these attributes to elements:

```html
<!-- Product name -->
<div data-checkout="name">Little description</div>

<!-- Adults input -->
<input data-checkout="adults" value="0">

<!-- Children input -->
<input data-checkout="kids" value="0">

<!-- Price display -->
<div data-checkout="price">€00</div>
```

**Important:** Make sure you have TWO `.checkin-date` elements:
```html
<span class="checkin-date">-</span> <!-- Check-in -->
<span class="checkin-date">-</span> <!-- Check-out -->
```

### Step 2: Test in Browser Console

1. Go to: https://santori-staging.webflow.io/checkout?[your-url-params]
2. Open browser console (F12)
3. Copy/paste contents of `checkout-test-console-v2.js`
4. Press Enter
5. Watch elements populate!

### Step 3: Add Script to Webflow

Once testing works, add to Webflow Custom Code:

```html
<script src="https://santori-code.netlify.app/checkout.js"></script>
```

---

## 📊 What Gets Populated

### From Product Page → Checkout Page

| Source | Destination |
|--------|-------------|
| First hero swiper image | `.image-absolute-100.is--checkout` |
| Property/Yacht name | `[data-checkout="name"]` |
| Check-in date | `.checkin-date` (1st element) |
| Check-out date | `.checkin-date` (2nd element) |
| Number of guests | `[data-checkout="adults"]` |
| Number of children | `[data-checkout="kids"]` |
| Price with currency | `[data-checkout="price"]` |
| First name | Form input |
| Last name | Form input |
| Email | Form input |
| Phone | Form input |

---

## 🎮 Counter Buttons (+/-)

The script automatically sets up the +/- buttons:

- **Plus button** (`.guest_plus`): Increments value
- **Minus button** (`.guest_moins`): Decrements value
  - Adults: minimum 1
  - Children: minimum 0

No extra setup needed—just make sure buttons have correct classes!

---

## 📸 Product Image

The script looks for the first product image in this order:

1. Active slide in hero swiper: `.is--heroswiper .swiper-slide-active img`
2. Any image in hero swiper: `.is--heroswiper img`
3. Any image with class: `.image-absolute-100`
4. Any Webflow bound image: `[data-wf-bindings*="image"]`

The image URL is passed in the URL parameters and set as `src` on checkout page.

---

## ⚡ Quick Reference

### Required Classes
- ✅ `.image-absolute-100.is--checkout`
- ✅ `.checkin-date` (need 2!)
- ✅ `.date-link`
- ✅ `.guest_plus`
- ✅ `.guest_moins`

### Required Attributes
- ✅ `data-checkout="name"`
- ✅ `data-checkout="adults"`
- ✅ `data-checkout="kids"`
- ✅ `data-checkout="price"`

### Form Inputs (by placeholder)
- ✅ `placeholder*="First name"`
- ✅ `placeholder*="Last name"`
- ✅ `placeholder*="Phone"`
- ✅ `placeholder*="Email"`

---

## 🐛 Troubleshooting

### Product name not updating?
→ Make sure element has `data-checkout="name"` attribute

### Dates not showing?
→ Check you have TWO `.checkin-date` elements

### Counter buttons not working?
→ Verify buttons have `.guest_plus` and `.guest_moins` classes

### Price not updating?
→ Ensure element has `data-checkout="price"` attribute

### Image not loading?
→ Check image has both `image-absolute-100` AND `is--checkout` classes

---

## 📚 Documentation Files

1. **README_CHECKOUT.md** - Quick start guide
2. **CHECKOUT_HTML_STRUCTURE.md** - HTML structure reference (NEW)
3. **CHECKOUT_IMPLEMENTATION.md** - Detailed implementation
4. **FORM_FIELD_MAPPINGS.md** - Form field reference
5. **FLOW_DIAGRAM.md** - Visual flow diagram
6. **URGENT_FIX.md** - Previous version (outdated)

---

## ✨ Key Improvements

### Before (v1)
- ❌ Searched for text like "Little description"
- ❌ Unreliable element finding
- ❌ No counter button setup

### After (v2)
- ✅ Uses `data-checkout` attributes
- ✅ Reliable, consistent targeting
- ✅ Auto-setup counter buttons
- ✅ Grabs product image automatically
- ✅ Cleaner, more maintainable code

---

## 🚀 Deployment Steps

1. **Update Webflow HTML**
   - Add `data-checkout` attributes to elements
   - Verify you have TWO `.checkin-date` elements
   - Ensure counter buttons have correct classes

2. **Test in Console**
   - Use `checkout-test-console-v2.js`
   - Verify all elements populate correctly

3. **Upload checkout.js**
   - Upload updated file to Netlify
   - Verify URL: https://santori-code.netlify.app/checkout.js

4. **Add to Webflow**
   - Go to Project Settings > Custom Code
   - Add script tag in Footer (after product.js)
   - Publish site

5. **Test End-to-End**
   - Fill form on product page
   - Click "ENQUIRE NOW"
   - Verify redirect and population

---

**Status:** Ready to deploy ✅  
**Version:** 2.0  
**Updated:** February 16, 2026  
**Key Change:** Now uses `data-checkout` attributes
