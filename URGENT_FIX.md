# 🚨 URGENT FIX - Checkout Not Populating

## Problem
The checkout page is NOT being populated because `checkout.js` is not loaded on the page yet.

## Immediate Test (No Webflow Changes Needed)

### Step 1: Open the Checkout URL
Go to this URL in your browser:
```
https://santori-staging.webflow.io/checkout?formType=properties+reservation&property=Gleneagles+Glenmor+Lodges&firstname=tarik&lastname=jamil&email=tarikjamill%40gmail.com&Email=tarikjamill%40gmail.com&checkin=2026-02-18&guests=1&currency=%C2%A3&budget=%C2%A34%2C165&productName=Gleneagles+Glenmor+Lodges&checkout=2026-02-25&nights=7
```

### Step 2: Open Browser Console
- **Chrome/Edge:** Press `F12` or `Cmd+Option+J` (Mac) / `Ctrl+Shift+J` (Windows)
- **Safari:** Enable Developer Menu first (Safari > Preferences > Advanced > Show Develop menu), then press `Cmd+Option+C`

### Step 3: Copy & Paste This Code
Copy the ENTIRE contents of `checkout-test-console.js` and paste it into the console, then press Enter.

### Step 4: Check Results
You should see console messages like:
```
🧪 Testing checkout population...
📦 Extracted data: {productName: "Gleneagles Glenmor Lodges", ...}
✅ Product name: Gleneagles Glenmor Lodges
✅ Date range: 02/18/2026 - 02/25/2026
✅ Adults: 1
✅ Total price: £4,165
✅ Nights: 7
✅ Stay price: £4,165
✅ Populated: input[placeholder*="First name"]...
✅ Populated: input[placeholder*="Last name"]...
✅ Populated: input[placeholder*="Email"]...
🎉 Checkout population test complete!
```

### Step 5: Verify on Page
Look at the checkout page - it should NOW show:
- ✅ NAME: "Gleneagles Glenmor Lodges"
- ✅ DATE: "02/18/2026 - 02/25/2026"
- ✅ TRAVELLERS: Adults: 1
- ✅ TOTAL PRICE: £4,165
- ✅ STAY (7 NIGHTS): £4,165
- ✅ YOUR DETAILS: Pre-filled with name and email

---

## Permanent Fix - Add to Webflow

Once you confirm the test script works, add `checkout.js` to your Webflow site:

### Option A: Add to Project Settings (Recommended)

1. Go to Webflow Project Settings > Custom Code
2. In the **Footer Code** section (before `</body>`), add:

```html
<!-- Checkout Form Handler -->
<script src="https://santori-code.netlify.app/checkout.js"></script>
```

**Important:** Make sure this comes AFTER `product.js`:

```html
<!-- Existing scripts -->
<script src="https://santori-code.netlify.app/product.js"></script>

<!-- NEW: Checkout handler -->
<script src="https://santori-code.netlify.app/checkout.js"></script>
```

### Option B: Add to Page Settings (Checkout Page Only)

1. Go to the Checkout page in Webflow
2. Click page settings (gear icon)
3. Go to "Custom Code" tab
4. In "Before </body> tag" section, add:

```html
<script src="https://santori-code.netlify.app/checkout.js"></script>
```

---

## Why It Wasn't Working

1. ❌ **Script not loaded** - `checkout.js` was never added to Webflow
2. ✅ **URL parameters correct** - Form interception would work once script is added
3. ✅ **Data structure correct** - All data is being passed properly
4. ⚠️ **Selectors needed updating** - I've improved them in the latest version

---

## Current Status

### ✅ Created
- `checkout.js` - Main script (UPDATED with better selectors)
- `checkout-test-console.js` - Browser console test script
- All documentation files

### ⏳ Pending
- Upload `checkout.js` to `https://santori-code.netlify.app/`
- Add script tag to Webflow (Option A or B above)
- Publish Webflow site

---

## Quick Start Commands

### Test in Console (Copy/Paste)
```javascript
// See checkout-test-console.js for full code
```

### Upload to Netlify
```bash
# If you're using Netlify CLI
cd /path/to/santori-code
netlify deploy --prod
```

### Or Upload via Netlify Dashboard
1. Go to https://app.netlify.com
2. Select your santori-code site
3. Drag & drop the updated `checkout.js` file
4. Deploy

---

## Testing Checklist

After adding the script to Webflow:

- [ ] Go to a product page (property/yacht/jet/cruise)
- [ ] Fill out the reservation form
- [ ] Click "ENQUIRE NOW"
- [ ] **Should redirect to:** `/checkout?[parameters]`
- [ ] **Checkout page should show:**
  - [ ] Correct product/property name
  - [ ] Correct dates
  - [ ] Correct guest count
  - [ ] Correct price with currency
  - [ ] Pre-filled contact details

---

## Next Steps

1. **Test with console script** (use `checkout-test-console.js`)
2. **Upload updated `checkout.js`** to Netlify
3. **Add script tag** to Webflow Custom Code
4. **Publish** Webflow site
5. **Test end-to-end** flow

---

## Support Files

- `checkout.js` - Main implementation (UPDATED)
- `checkout-test-console.js` - Quick browser test (NEW)
- `README_CHECKOUT.md` - Implementation guide
- `CHECKOUT_IMPLEMENTATION.md` - Detailed docs
- `FORM_FIELD_MAPPINGS.md` - Field reference

---

**Status:** Ready to deploy 🚀
**Updated:** February 16, 2026
