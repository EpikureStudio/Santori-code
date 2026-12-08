# Checkout.js Implementation Checklist

Use this checklist to ensure proper implementation of the checkout system.

## 📋 Pre-Implementation Checklist

- [ ] Backup your current Webflow site
- [ ] Verify you have access to Webflow Custom Code settings
- [ ] Confirm `product.js` is currently working
- [ ] Identify all product pages with reservation forms
- [ ] Test that forms currently work (if needed)

---

## 🔧 Installation Checklist

### Step 1: Upload Script

- [ ] Upload `checkout.js` to your web server or CDN
- [ ] Verify file is accessible at the URL (test in browser)
- [ ] Note the full URL: `_______________________________`

### Step 2: Add to Webflow

- [ ] Open Webflow Project Settings
- [ ] Go to Custom Code section
- [ ] Locate the "Footer Code" section (before `</body>`)
- [ ] Find where `product.js` is loaded
- [ ] Add `checkout.js` script tag AFTER `product.js`
- [ ] Save settings

### Step 3: Verify Script Order

Confirm scripts load in this order:

- [ ] 1. Flatpickr CSS
- [ ] 2. Flatpickr JS
- [ ] 3. GSAP
- [ ] 4. Memberstack
- [ ] 5. Product.js (existing)
- [ ] 6. Checkout.js (NEW)

---

## 🧪 Testing Checklist

### Test Environment Setup

- [ ] Open `checkout-test.html` in browser
- [ ] Open browser console (F12)
- [ ] Verify no JavaScript errors

### Test Each Form Type

#### Properties Reservation Form

- [ ] Go to a property page with reservation form
- [ ] Open browser console
- [ ] Look for "Checkout.js loaded" message
- [ ] Look for "Intercepting form: properties reservation" message
- [ ] Fill out the form
- [ ] Select a currency (£, €, or $)
- [ ] Click "ENQUIRE NOW"
- [ ] Verify redirect to `/checkout` with URL parameters
- [ ] Check product name appears in NAME section
- [ ] Check dates appear in DATE section
- [ ] Check guests appear in TRAVELLERS section
- [ ] Check price appears in TOTAL PRICE section
- [ ] Check contact form is pre-filled

#### Yacht Reservation Form

- [ ] Go to a yacht page with reservation form
- [ ] Open browser console
- [ ] Verify "Intercepting form: Yacht reservation" message
- [ ] Fill out the form (include message and "chartered before" question)
- [ ] Select a currency
- [ ] Click "ENQUIRE NOW"
- [ ] Verify redirect works
- [ ] Check yacht name appears
- [ ] Check all data populates correctly
- [ ] Verify message field is populated

#### Private Jet Reservation Form

- [ ] Go to a private jet page
- [ ] Verify form interception message in console
- [ ] Fill out form (including from/to locations)
- [ ] Select departure date and time
- [ ] Add luggage count
- [ ] Click "ENQUIRE NOW"
- [ ] Verify redirect
- [ ] Check departure date shows (not check-in/check-out)
- [ ] Verify from/to locations are captured

#### Cruise Form

- [ ] Go to a cruise page
- [ ] Verify form interception message
- [ ] Fill out form (departure location and date)
- [ ] Add children count if needed
- [ ] Click "ENQUIRE NOW"
- [ ] Verify redirect and population
- [ ] Check cruise name and departure date

---

## 🔍 Detailed Verification Checklist

### On Product Pages

- [ ] Forms still validate properly
- [ ] Date pickers work correctly
- [ ] Guest counters work
- [ ] Currency switcher works
- [ ] Form submits without errors
- [ ] No console errors

### On Checkout Page

- [ ] Page loads without errors
- [ ] URL parameters are present
- [ ] Console shows "Checkout page population complete!"
- [ ] Product name displays correctly
- [ ] Dates display in correct format (MM/DD/YYYY)
- [ ] Guest counts are correct
- [ ] Price displays with correct currency symbol
- [ ] Contact form fields are pre-filled
- [ ] Phone number field populates (if available)
- [ ] Email field populates
- [ ] First and last name populate

### Currency Handling

- [ ] Test with £ (GBP) selected
- [ ] Test with € (EUR) selected
- [ ] Test with $ (USD) selected
- [ ] Verify correct symbol appears on checkout
- [ ] Verify price matches selected currency

---

## 🐛 Troubleshooting Checklist

### If Forms Don't Intercept:

- [ ] Check browser console for errors
- [ ] Verify `checkout.js` is loading (check Network tab)
- [ ] Confirm script loads AFTER `product.js`
- [ ] Check form IDs match exactly
- [ ] Verify form `data-name` attributes are correct

### If Checkout Doesn't Populate:

- [ ] Check URL has parameters: `/checkout?formType=...`
- [ ] Verify console shows population messages
- [ ] Check for JavaScript errors
- [ ] Confirm checkout page structure hasn't changed
- [ ] Test with `checkout-test.html` first

### If Currency Is Wrong:

- [ ] Check localStorage for `selectedCurrency`
- [ ] Verify `.currency-trigger.is--active` exists
- [ ] Clear browser cache and try again
- [ ] Test currency switcher on product page first

---

## 📱 Cross-Browser Testing

Test on multiple browsers:

- [ ] Chrome (Desktop)
- [ ] Safari (Desktop)
- [ ] Firefox (Desktop)
- [ ] Edge (Desktop)
- [ ] Safari (iOS/Mobile)
- [ ] Chrome (Android/Mobile)

For each browser, verify:
- [ ] Form interception works
- [ ] Redirect works
- [ ] Checkout populates
- [ ] No console errors

---

## 🚀 Go-Live Checklist

### Pre-Launch

- [ ] All test scenarios pass
- [ ] No console errors on any page
- [ ] Forms work on all devices
- [ ] Currency detection works
- [ ] Checkout population works
- [ ] User details pre-fill correctly

### Launch

- [ ] Publish Webflow site
- [ ] Clear Webflow cache
- [ ] Test on live site (not staging)
- [ ] Verify all forms still work
- [ ] Test complete booking flow end-to-end

### Post-Launch

- [ ] Monitor for any user-reported issues
- [ ] Check browser console on live site
- [ ] Verify analytics/tracking still works
- [ ] Test with real user accounts
- [ ] Confirm Memberstack integration works

---

## 📊 Success Metrics

Track these to ensure everything works:

- [ ] Form submissions complete successfully
- [ ] Users reach checkout page
- [ ] Checkout data is accurate
- [ ] No increase in error rates
- [ ] User experience is smooth
- [ ] Page load times are acceptable

---

## 🔄 Maintenance Checklist

### Weekly

- [ ] Check browser console for errors
- [ ] Test one form submission
- [ ] Verify checkout population

### Monthly

- [ ] Test all form types
- [ ] Test on multiple browsers
- [ ] Test on mobile devices
- [ ] Review any user feedback

### When Webflow Updates

- [ ] Re-test all functionality
- [ ] Check for breaking changes
- [ ] Verify form IDs haven't changed
- [ ] Test checkout page structure

---

## ✅ Sign-Off

Implementation completed by: _______________________

Date: _______________________

Tested by: _______________________

Approved by: _______________________

Notes:
____________________________________________________________
____________________________________________________________
____________________________________________________________
____________________________________________________________

---

## 🆘 Support Contacts

If issues arise:

1. Check browser console first
2. Review `CHECKOUT_IMPLEMENTATION.md`
3. Reference `FORM_FIELD_MAPPINGS.md`
4. Use `checkout-test.html` to debug

Technical Documentation:
- README_CHECKOUT.md
- CHECKOUT_IMPLEMENTATION.md
- FORM_FIELD_MAPPINGS.md

---

**Last Updated:** February 16, 2026  
**Version:** 1.0
