# 🎯 Quick Reference Card - Checkout System

## One-Page Reference for Implementation

---

## 📦 File: checkout.js
**Status:** ✅ Ready to deploy  
**Size:** ~20KB  
**Location:** `/Users/tarikjamil/Dropbox/Work/Github/santori-code/checkout.js`

---

## 🎯 Required Webflow Elements

### Checkout Page Must Have:

```html
<!-- 1. Product Image -->
<img class="image-absolute-100 is--checkout" src="...">

<!-- 2. Product Name -->
<div data-checkout="name">Little description</div>

<!-- 3. Dates (separate elements) -->
<div class="checkin-date">Check-in</div>
<div class="checkout-date">Check-out</div>

<!-- 4. Date Picker Link -->
<a class="form-filter-item is--date" href="#">
  <div class="date-link">Change dates</div>
</a>

<!-- 5. Adults Counter -->
<div id="adults" data-checkout="adults" class="guest_chiffre">0</div>
<a class="guest_plus is--checkout" href="#">+</a>
<a class="guest_moins is--checkout" href="#">-</a>

<!-- 6. Children Counter -->
<div id="children" data-checkout="kids" class="guest_chiffre">0</div>
<a class="guest_plus is--checkout" href="#">+</a>
<a class="guest_moins is--checkout" href="#">-</a>

<!-- 7. Price -->
<div data-checkout="price">€00</div>

<!-- 8. Stay Duration (optional) -->
<span data-checkout="stay_duration">7</span>

<!-- 9. Hidden Date Field (for form submission) -->
<input type="hidden" id="date" name="date" value="">

<!-- 10. User Details Form -->
<input placeholder="First name*" required>
<input placeholder="Last name*" required>
<input placeholder="Phone number*" required>
<input placeholder="Email address*" required>
```

---

## 🚀 Installation (Copy-Paste)

Add to Webflow Project Settings > Custom Code > Footer:

```html
<script src="https://santori-code.netlify.app/checkout.js"></script>
```

**IMPORTANT:** Must come AFTER product.js

---

## 🧪 Quick Test

### Browser Console Test:
1. Go to checkout page with URL params
2. Press F12 (console)
3. Paste `checkout-test-console-v2.js`
4. See all ✅ checkmarks

### End-to-End Test:
1. Fill form on product page
2. Click "ENQUIRE NOW"
3. Redirects to `/checkout?[data]`
4. Page auto-populates
5. Try clicking "Change dates"
6. Try +/- buttons
7. Submit form

---

## 📋 Data Flow

```
Product Page Form
  ↓
checkout.js intercepts
  ↓
Collects: name, image, dates, guests, children, price, currency, user details
  ↓
Redirects: /checkout?[all-data-as-url-params]
  ↓
Checkout Page Loads
  ↓
checkout.js populates:
  • Image → .image-absolute-100.is--checkout
  • Name → [data-checkout="name"]
  • Check-in → .checkin-date
  • Check-out → .checkout-date
  • Date field → input#date (hidden)
  • Adults → [data-checkout="adults"]
  • Kids → [data-checkout="kids"]
  • Price → [data-checkout="price"]
  • Duration → [data-checkout="stay_duration"]
  • User details → form inputs
  ↓
Flatpickr initialized on .form-filter-item.is--date
  ↓
Counter buttons (+/-) activated
  ↓
User can modify dates/guests and submit
```

---

## 🔧 Form Types Supported

- ✅ Properties Reservation (`wf-form-properties-reservation`)
- ✅ Yacht Reservation (`wf-form-Yacht-reservation`)
- ✅ Private Jet Reservation (`wf-form-Private-Jet-reservation`)
- ✅ Cruise Form (`wf-form-cruise-Form`)

---

## 💱 Currency Support

Automatically detects and uses active currency:
- £ (GBP)
- € (EUR)
- $ (USD)

Reads from `.currency-trigger.is--active` or localStorage `selectedCurrency`

---

## 🎮 Interactive Features

### Date Picker
- Click `.form-filter-item.is--date` OR `.date-link`
- Opens flatpickr calendar
- Select new date range
- Updates: check-in, check-out, nights, date field

### Counters
- Click `.guest_plus.is--checkout` → increment
- Click `.guest_moins.is--checkout` → decrement
- Updates: visible count, form field
- Min: adults=1, kids=0

---

## 📝 Form Submission Fields

When user submits checkout form, includes:
- `date` → Check-in date (YYYY-MM-DD)
- `firstname` → First name
- `lastname` → Last name
- `email` → Email address
- `phone` → Phone number
- Plus any other fields in your form

---

## 🐛 Troubleshooting

### If something doesn't populate:
```javascript
// In browser console, check if element exists:
document.querySelector('[data-checkout="name"]');
document.querySelector('[data-checkout="adults"]');
document.querySelector('[data-checkout="kids"]');
document.querySelector('[data-checkout="price"]');
document.querySelector('#date');
```

### If date picker doesn't open:
```javascript
// Check if flatpickr is loaded:
console.log(typeof flatpickr); // Should output "function"

// Check if date area exists:
console.log(document.querySelector('.form-filter-item.is--date'));
```

### If counters don't work:
```javascript
// Check buttons exist:
document.querySelectorAll('.guest_plus.is--checkout');
document.querySelectorAll('.guest_moins.is--checkout');
```

---

## ✅ Pre-Deployment Checklist

- [x] checkout.js has no linter errors
- [x] All features tested in console
- [x] Date picker working
- [x] Counters working
- [x] Form population working
- [x] Currency detection working
- [x] Image loading working
- [ ] Upload to Netlify
- [ ] Add script tag to Webflow
- [ ] Publish Webflow site
- [ ] Test end-to-end

---

## 📞 Support

**Console Logs:** All messages prefixed with ✅ ❌ ⚠️ for easy debugging

**Documentation:**
- `FINAL_SUMMARY.md` (this file)
- `checkout.js` (main script)
- `checkout-test-console-v2.js` (test script)

---

## 🎉 SUCCESS METRICS

From your console test:
- ✅ 10/10 fields populated correctly
- ✅ 0 errors
- ✅ All interactive features working
- ✅ Date updates working
- ✅ Counter buttons working

**Result: PRODUCTION READY** 🚀

---

**Version:** 2.4 (Final)  
**Date:** February 16, 2026  
**Status:** ✅ Ready to Deploy  
**Next:** Upload and publish!
