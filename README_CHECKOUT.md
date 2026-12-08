# Checkout.js Implementation - Quick Start Guide

## 📦 What You Got

I've created a complete checkout system for your Santori website that intercepts reservation forms and populates the checkout page automatically.

### Files Created:

1. **`checkout.js`** - Main script (form interception + checkout population)
2. **`CHECKOUT_IMPLEMENTATION.md`** - Detailed implementation guide
3. **`FORM_FIELD_MAPPINGS.md`** - Complete field reference for all forms
4. **`checkout-test.html`** - Test page for debugging
5. **`checkout-forms.html`** - Form HTML reference (already existed)

---

## 🚀 Quick Implementation (3 Steps)

### Step 1: Upload checkout.js to Your Webflow Site

Add the `checkout.js` file to your site. You have two options:

**Option A: Site-wide (Recommended)**
- Go to Webflow Project Settings > Custom Code
- Add at the **END** of the `</body>` section:
```html
<script src="https://yourdomain.com/checkout.js"></script>
```

**Option B: Page-specific**
- Add to each product page and the checkout page individually

### Step 2: Ensure Correct Script Order

Your scripts should load in this order:
```html
<!-- 1. Flatpickr (date pickers) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>

<!-- 2. GSAP (animations) -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

<!-- 3. Memberstack -->
<script src="[your-memberstack-script]"></script>

<!-- 4. Product.js (your existing script) -->
<script src="/product.js"></script>

<!-- 5. Checkout.js (NEW) -->
<script src="/checkout.js"></script>
```

### Step 3: Test It!

1. Open `checkout-test.html` in your browser
2. Click any test button
3. Verify checkout page populates correctly

---

## ✨ What It Does

### On Product Pages (with forms):

When a user fills out any of these forms:
- ✅ **Properties Reservation**
- ✅ **Yacht Reservation**
- ✅ **Private Jet Reservation**
- ✅ **Cruise Form**

And clicks "ENQUIRE NOW", the script:
1. **Intercepts** the form submission
2. **Collects** all form data
3. **Detects** the active currency (£, €, $)
4. **Redirects** to `/checkout?[form-data]`

### On Checkout Page:

The checkout page automatically populates:
- 📋 **NAME** - Property/Yacht/Jet/Cruise name
- 📅 **DATE** - Check-in/Check-out or Departure date
- 👥 **TRAVELLERS** - Number of adults and children
- 💰 **TOTAL PRICE** - Price with correct currency
- 📝 **YOUR DETAILS** - Pre-filled contact form

---

## 🎯 Supported Forms & Fields

### Properties Reservation
- Property name
- Dates (check-in/check-out)
- Number of guests
- Price with currency
- User details (auto-filled from Memberstack)

### Yacht Reservation
- Yacht name, cabins, length
- Dates (check-in/check-out)
- Number of guests
- "Have you chartered before" question
- Message
- Price with currency
- User details

### Private Jet Reservation
- Jet name
- From/To locations
- Departure date and time
- Adults, children, luggage
- Price with currency
- User details

### Cruise Form
- Cruise name
- Departure location and date
- Adults and children
- Price with currency
- User details

---

## 🔧 Configuration Options

### To Add More Forms

Edit `checkout.js` line 17-22:
```javascript
const formsToIntercept = [
  { name: "properties reservation", id: "wf-form-properties-reservation" },
  { name: "Your New Form", id: "wf-form-your-new-form-id" },
];
```

### To Exclude Certain Forms

Edit the `checkIfShouldIntercept()` function (line 46-52):
```javascript
function checkIfShouldIntercept(form, formName) {
  // Example: Don't intercept on certain pages
  if (window.location.pathname.includes("/special-page")) {
    return false;
  }
  return true;
}
```

---

## 🧪 Testing Checklist

Use the `checkout-test.html` file to test:

- [ ] Properties form redirects to checkout
- [ ] Yacht form redirects to checkout
- [ ] Jet form redirects to checkout
- [ ] Cruise form redirects to checkout
- [ ] Checkout page shows correct product name
- [ ] Checkout page shows correct dates
- [ ] Checkout page shows correct guest counts
- [ ] Checkout page shows correct price
- [ ] Checkout form is pre-filled with user details
- [ ] Currency is correct (£, €, or $)

---

## 🐛 Troubleshooting

### Forms Not Intercepting?
1. Open browser console (F12)
2. Look for "Checkout.js loaded" message
3. Check if form IDs match exactly
4. Verify `checkout.js` loads AFTER `product.js`

### Checkout Not Populating?
1. Check URL has parameters: `/checkout?formType=...`
2. Open browser console and look for errors
3. Verify checkout page elements exist
4. Check console for "Checkout page population complete!" message

### Currency Wrong?
1. Verify currency switcher is working on product page
2. Check localStorage has `selectedCurrency` key
3. Test by manually setting currency before form submit

---

## 💡 How It Works (Technical)

### Form Interception:
```javascript
// 1. Find forms by ID or data-name
// 2. Add submit event listener
// 3. Prevent default submission
// 4. Collect all form data
// 5. Add currency information
// 6. Redirect to /checkout with URL parameters
```

### Checkout Population:
```javascript
// 1. Check if on checkout page
// 2. Parse URL parameters
// 3. Extract all form data
// 4. Wait for page to fully load
// 5. Populate each section with data
// 6. Pre-fill contact form
```

---

## 📚 Additional Resources

- **`CHECKOUT_IMPLEMENTATION.md`** - Full implementation details
- **`FORM_FIELD_MAPPINGS.md`** - Complete field reference
- **`checkout-test.html`** - Interactive testing tool
- **`checkout.js`** - Source code (well-commented)

---

## 🎨 Customization

The script is designed to work with your existing Webflow site structure. If you need to customize:

1. **Change selectors** - Update the DOM selectors in `populateCheckoutFields()` function
2. **Add new fields** - Add to `commonFields` array in `collectFormData()` function
3. **Modify format** - Edit the `formatDate()` and price formatting logic

---

## ⚠️ Important Notes

1. **Script Order Matters:** `checkout.js` must load AFTER `product.js`
2. **Currency Detection:** Works with your existing currency switcher
3. **Memberstack:** User details auto-populated if user is logged in
4. **URL Parameters:** Data is visible in URL (not sensitive)
5. **Webflow Native:** Works with Webflow's native form structure

---

## ✅ You're All Set!

Your checkout system is ready to use. Just:
1. Upload `checkout.js` to your site
2. Add it to your custom code (after product.js)
3. Publish your site
4. Test with `checkout-test.html`

Need help? Check the browser console for detailed logs and error messages.

---

**Created for:** Santori Club  
**Date:** February 16, 2026  
**Version:** 1.0
