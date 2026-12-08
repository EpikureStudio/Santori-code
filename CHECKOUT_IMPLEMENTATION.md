# Checkout.js Implementation Guide

## Overview
The `checkout.js` file intercepts specific reservation forms on product pages, collects all form data, and redirects to the checkout page with the data pre-populated.

## Features

### 1. Form Interception (Product Pages)
The script intercepts these specific Webflow forms:
- **Properties Reservation** (`wf-form-properties-reservation`)
- **Yacht Reservation** (`wf-form-Yacht-reservation`)
- **Private Jet Reservation** (`wf-form-Private-Jet-reservation`)
- **Cruise Form** (`wf-form-cruise-Form`)

### 2. Data Collection
Collects all form fields including:
- **Common Fields:**
  - Property/Product name
  - First name, Last name
  - Email, Phone
  - Check-in, Check-out dates (or Departure date for jets/cruises)
  - Number of guests, children
  - Price, Currency, Budget

- **Yacht-Specific:**
  - Yacht name, Cabins, Length
  - "Have you chartered before" question
  - Message

- **Private Jet-Specific:**
  - From/To locations
  - Departure date and time
  - Number of luggages

- **Cruise-Specific:**
  - Departure location
  - Departure date

### 3. Currency Detection
Automatically detects and uses the active currency selected by the user:
- Reads from localStorage (`selectedCurrency`)
- Checks for active currency trigger (`.currency-trigger.is--active`)
- Supports: £ (GBP), € (EUR), $ (USD)

### 4. Checkout Page Population
When redirecting to `/checkout`, the script:
- Populates the **Name** section with product name
- Populates the **Date** section with check-in/check-out or departure dates
- Populates the **Travellers** section with adults and children count
- Populates the **Total Price** section with pricing information
- Pre-fills the **Your Details** form with user information

## Installation

### Step 1: Add the Script to Your Site

Add the `checkout.js` file to your Webflow site in the **Project Settings > Custom Code** section, or include it as a separate script file:

```html
<script src="/checkout.js"></script>
```

**Important:** Place this script AFTER the `product.js` script to ensure proper initialization order.

### Step 2: Recommended Script Order

In your site's custom code (or in each page's settings), include scripts in this order:

```html
<!-- Flatpickr (for date pickers) -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css">
<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>

<!-- GSAP (for animations) -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"></script>

<!-- Memberstack (for user authentication) -->
<script src="[your-memberstack-script]"></script>

<!-- Product.js (handles form functionality) -->
<script src="/product.js"></script>

<!-- Checkout.js (NEW - handles form interception and checkout) -->
<script src="/checkout.js"></script>
```

## How It Works

### On Product Pages (with forms)

1. User fills out a reservation form (Properties, Yacht, Jet, or Cruise)
2. When user clicks "ENQUIRE NOW" or "Submit":
   - Form submission is intercepted
   - All form data is collected
   - Currency information is detected
   - User is redirected to `/checkout?[form-data-as-url-parameters]`

### On Checkout Page

1. Page loads with URL parameters containing form data
2. Script detects checkout page via URL path
3. Extracts all data from URL parameters
4. Populates checkout page sections:
   - Product/Property name
   - Date range (or departure date)
   - Number of travelers (adults + children)
   - Pricing information
   - User contact details

## Configuration

### To Add More Forms to Intercept

Edit the `formsToIntercept` array in `checkout.js`:

```javascript
const formsToIntercept = [
  { name: "properties reservation", id: "wf-form-properties-reservation" },
  { name: "Your New Form", id: "wf-form-your-new-form-id" },
];
```

### To Exclude Certain Forms from Interception

Modify the `checkIfShouldIntercept()` function to add conditions:

```javascript
function checkIfShouldIntercept(form, formName) {
  // Example: Don't intercept forms on certain pages
  if (window.location.pathname.includes("/special-page")) {
    return false;
  }
  
  return true;
}
```

## Testing

### Test Form Interception:
1. Go to any product page with a reservation form
2. Fill out the form with test data
3. Select a currency (£, €, or $)
4. Click "ENQUIRE NOW"
5. Verify you're redirected to `/checkout` with URL parameters

### Test Checkout Population:
1. After redirect, check that:
   - Product name appears in the "NAME" section
   - Dates appear in the "DATE" section
   - Guest count appears in the "TRAVELLERS" section
   - Price appears in the "TOTAL PRICE" section
   - Your contact details are pre-filled in the form

## Troubleshooting

### Forms Not Being Intercepted
- Check browser console for errors
- Verify form IDs match exactly
- Ensure `checkout.js` is loaded after `product.js`
- Check that forms have proper `data-name` attributes

### Checkout Page Not Populating
- Check browser console for URL parameters
- Verify you're using the correct selectors for checkout page elements
- Ensure checkout page has loaded completely before population
- Check for JavaScript errors in console

### Currency Not Detected
- Verify currency switcher is working
- Check localStorage for `selectedCurrency` key
- Ensure `.currency-trigger.is--active` class is being set

## Notes

- The script uses URL parameters to pass data, which means data is visible in the URL
- For sensitive information, consider using sessionStorage or localStorage instead
- The script respects the active currency selected by the user
- Works with existing `product.js` functionality
- Does not interfere with normal Webflow form submissions for other forms

## Support

If you encounter issues:
1. Check browser console for error messages
2. Verify all scripts are loading in correct order
3. Test with a single form type first
4. Check that form field IDs/names match between forms and checkout page
