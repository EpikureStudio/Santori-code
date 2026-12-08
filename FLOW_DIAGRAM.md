# Checkout System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SANTORI CHECKOUT SYSTEM FLOW                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 1: USER ON PRODUCT PAGE                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Product Page (Property/Yacht/Jet/Cruise)                                   │
│  ┌────────────────────────────────────────────────┐                        │
│  │  [Product Details]                              │                        │
│  │                                                  │                        │
│  │  📋 Reservation Form                            │                        │
│  │  ├─ Product Name (auto-filled)                  │                        │
│  │  ├─ User Details (from Memberstack)             │                        │
│  │  ├─ 📅 Dates (flatpickr)                        │                        │
│  │  ├─ 👥 Guests (counter)                         │                        │
│  │  ├─ 💰 Price (auto-calculated)                  │                        │
│  │  └─ 💱 Currency (£ € $)                         │                        │
│  │                                                  │                        │
│  │  [ENQUIRE NOW] ← User clicks here              │                        │
│  └────────────────────────────────────────────────┘                        │
│                          ↓                                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 2: FORM INTERCEPTION (checkout.js)                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ⚡ checkout.js Intercepts Form Submit                                      │
│  ┌────────────────────────────────────────────────┐                        │
│  │  1. Prevent default form submission             │                        │
│  │  2. Validate form data                          │                        │
│  │  3. Collect all form fields:                    │                        │
│  │     ├─ productName                              │                        │
│  │     ├─ firstname, lastname                      │                        │
│  │     ├─ email, phone                             │                        │
│  │     ├─ checkin, checkout (or departure)         │                        │
│  │     ├─ guests, children                         │                        │
│  │     ├─ from, to (jets/cruises)                  │                        │
│  │     ├─ price, budget                            │                        │
│  │     └─ currency (active symbol)                 │                        │
│  │  4. Calculate nights (if dates)                 │                        │
│  │  5. Build URL with parameters                   │                        │
│  └────────────────────────────────────────────────┘                        │
│                          ↓                                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 3: REDIRECT TO CHECKOUT                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  🔄 Redirect to: /checkout?[parameters]                                     │
│  ┌────────────────────────────────────────────────┐                        │
│  │  Example URL:                                   │                        │
│  │  /checkout?                                     │                        │
│  │    formType=properties+reservation              │                        │
│  │    &productName=Villa+Louise                    │                        │
│  │    &firstname=John                              │                        │
│  │    &lastname=Doe                                │                        │
│  │    &email=john@example.com                      │                        │
│  │    &checkin=2026-03-15                          │                        │
│  │    &checkout=2026-03-22                         │                        │
│  │    &guests=4                                    │                        │
│  │    &currency=$                                  │                        │
│  │    &budget=$5,621                               │                        │
│  │    &nights=7                                    │                        │
│  └────────────────────────────────────────────────┘                        │
│                          ↓                                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 4: CHECKOUT PAGE LOADS                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  📄 Checkout Page (/checkout)                                               │
│  ┌────────────────────────────────────────────────┐                        │
│  │  checkout.js Detects Checkout Page              │                        │
│  │  ├─ Checks URL path (/checkout)                 │                        │
│  │  ├─ Parses URL parameters                       │                        │
│  │  └─ Extracts all form data                      │                        │
│  └────────────────────────────────────────────────┘                        │
│                          ↓                                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 5: POPULATE CHECKOUT PAGE (checkout.js)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ✨ Auto-Population Process                                                 │
│                                                                              │
│  📝 NAME Section                                                            │
│  ├─ Insert: Product/Property/Yacht/Jet/Cruise name                         │
│  └─ Source: productName parameter                                          │
│                                                                              │
│  📅 DATE Section                                                            │
│  ├─ Format: MM/DD/YYYY - MM/DD/YYYY                                        │
│  ├─ Source: checkin & checkout parameters                                  │
│  └─ Alt: "Departure: MM/DD/YYYY" for jets/cruises                          │
│                                                                              │
│  👥 TRAVELLERS Section                                                      │
│  ├─ Adults: guests parameter                                               │
│  ├─ Children: children parameter                                           │
│  └─ Update counter displays                                                │
│                                                                              │
│  💰 TOTAL PRICE Section                                                     │
│  ├─ Total Price: budget parameter                                          │
│  ├─ Currency: currency parameter (£, €, $)                                 │
│  ├─ Tourist Tax: (calculate if needed)                                     │
│  └─ Stay (X nights): nights parameter + budget                             │
│                                                                              │
│  📋 YOUR DETAILS Form                                                       │
│  ├─ First Name: firstname parameter                                        │
│  ├─ Last Name: lastname parameter                                          │
│  ├─ Phone: phone parameter                                                 │
│  ├─ Email: email parameter                                                 │
│  └─ Message: Message parameter (if yacht)                                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  STEP 6: USER COMPLETES CHECKOUT                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Checkout Page (Now Populated)                                             │
│  ┌────────────────────────────────────────────────┐                        │
│  │  ✅ NAME: Villa Louise                          │                        │
│  │  ✅ DATE: 03/15/2026 - 03/22/2026               │                        │
│  │  ✅ TRAVELLERS: 4 Adults, 0 Children            │                        │
│  │  ✅ TOTAL PRICE: $5,621                         │                        │
│  │  ✅ YOUR DETAILS: [Pre-filled form]             │                        │
│  │                                                  │                        │
│  │  User Reviews & Clicks:                         │
│  │  [SEND MY REQUEST] or                           │
│  │  [PRE-AUTHORIZATION PAYMENT]                    │                        │
│  └────────────────────────────────────────────────┘                        │
│                          ↓                                                   │
│                  Booking Complete! ✨                                        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                              FORM TYPE SPECIFICS
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│  🏠 PROPERTIES RESERVATION                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  Form ID: wf-form-properties-reservation                                    │
│  Fields:                                                                     │
│    • property (hidden) - Property name                                      │
│    • firstname, lastname, email (hidden)                                    │
│    • checkin - Date range picker                                            │
│    • guests - Guest counter                                                 │
│    • currency, budget (hidden)                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  ⛵ YACHT RESERVATION                                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  Form ID: wf-form-Yacht-reservation                                         │
│  Fields:                                                                     │
│    • yacht (hidden) - Yacht name                                            │
│    • cabins, length (hidden) - Yacht specs                                  │
│    • price (hidden) - Price field                                           │
│    • firstname, lastname, email (hidden)                                    │
│    • checkin - Date range picker                                            │
│    • guests - Guest counter                                                 │
│    • Have-you-chartered-a-yacht-before - Dropdown                           │
│    • Message - Textarea                                                     │
│    • currency, budget (hidden)                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  ✈️ PRIVATE JET RESERVATION                                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│  Form ID: wf-form-Private-Jet-reservation                                   │
│  Fields:                                                                     │
│    • property (hidden) - Jet name                                           │
│    • firstname, lastname, email (hidden)                                    │
│    • from, to - Location dropdowns                                          │
│    • departure - Single date picker                                         │
│    • time - Time picker                                                     │
│    • guests - Adults counter                                                │
│    • children - Children counter                                            │
│    • luggages - Luggage counter                                             │
│    • currency, budget (hidden)                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  🚢 CRUISE FORM                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│  Form ID: wf-form-cruise-Form                                               │
│  Fields:                                                                     │
│    • property (hidden) - Cruise name                                        │
│    • firstname, lastname, email (hidden)                                    │
│    • from - Departure location dropdown                                     │
│    • departure - Single date picker                                         │
│    • guests - Adults counter                                                │
│    • children - Children counter (optional)                                 │
│    • currency, budget (hidden)                                              │
└─────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                            TECHNICAL ARCHITECTURE
═══════════════════════════════════════════════════════════════════════════════

┌─────────────────────────────────────────────────────────────────────────────┐
│  📦 SCRIPT DEPENDENCIES                                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Load Order (Critical!):                                                    │
│  1. Flatpickr CSS & JS ────────────► Date pickers                          │
│  2. GSAP ───────────────────────────► Animations                           │
│  3. Memberstack ────────────────────► User authentication                  │
│  4. product.js ─────────────────────► Form functionality                   │
│  5. checkout.js ────────────────────► Form interception & checkout         │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  🔧 KEY FUNCTIONS IN checkout.js                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  PRODUCT PAGES:                                                             │
│  • interceptReservationForms() ───► Find & hook into forms                 │
│  • checkIfShouldIntercept() ──────► Determine if form should redirect      │
│  • handleFormSubmit() ────────────► Process form submission                │
│  • collectFormData() ─────────────► Extract all form fields                │
│  • getActiveCurrency() ───────────► Detect current currency                │
│  • redirectToCheckout() ──────────► Build URL & redirect                   │
│                                                                              │
│  CHECKOUT PAGE:                                                             │
│  • populateCheckoutPage() ────────► Main population orchestrator           │
│  • populateCheckoutFields() ──────► Populate all sections                  │
│  • populateUserDetailsForm() ─────► Pre-fill contact form                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│  🎯 CURRENCY HANDLING                                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Currency Detection Priority:                                               │
│  1. Check .currency-trigger.is--active class                               │
│  2. Read localStorage "selectedCurrency" (index: 0=£, 1=€, 2=$)           │
│  3. Default to $ if nothing found                                          │
│                                                                              │
│  Currency Flow:                                                             │
│  Product Page ──► Currency Selected ──► Stored in localStorage             │
│                    │                                                         │
│                    └──► Passed to Checkout via URL                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘


═══════════════════════════════════════════════════════════════════════════════
                              DEBUGGING GUIDE
═══════════════════════════════════════════════════════════════════════════════

📊 Console Log Messages to Look For:

✓ On Product Page:
  • "Checkout.js loaded"
  • "Intercepting reservation forms..."
  • "Found form: [form-name]"
  • "Intercepting form: [form-name]"
  • "Form submitted: [form-name]"
  • "Collected form data: [object]"
  • "Redirecting to checkout with data: [object]"

✓ On Checkout Page:
  • "Checking if this is the checkout page..."
  • "On checkout page, populating from URL parameters..."
  • "Extracted data: [object]"
  • "Populating checkout fields with data: [object]"
  • "Product name populated: [name]"
  • "Date range populated: [dates]"
  • "Checkout page population complete!"

❌ Common Error Messages:
  • "Form not found: [form-name]" ──► Form ID doesn't match
  • "No URL parameters found" ───────► Redirect didn't pass data
  • "Currency or budget inputs not found" ──► Form structure issue


═══════════════════════════════════════════════════════════════════════════════
                              FILE REFERENCE
═══════════════════════════════════════════════════════════════════════════════

📁 Project Files:

├─ checkout.js ───────────────────► Main implementation script
├─ README_CHECKOUT.md ────────────► Quick start guide
├─ CHECKOUT_IMPLEMENTATION.md ────► Detailed implementation
├─ FORM_FIELD_MAPPINGS.md ────────► Complete field reference
├─ IMPLEMENTATION_CHECKLIST.md ───► Step-by-step checklist
├─ FLOW_DIAGRAM.md ───────────────► This file (visual guide)
├─ checkout-test.html ────────────► Testing tool
└─ checkout-forms.html ───────────► Form HTML reference


═══════════════════════════════════════════════════════════════════════════════
                              QUICK REFERENCE
═══════════════════════════════════════════════════════════════════════════════

🔍 Form IDs:
  • Properties: wf-form-properties-reservation
  • Yacht: wf-form-Yacht-reservation
  • Private Jet: wf-form-Private-Jet-reservation
  • Cruise: wf-form-cruise-Form

🔍 Key Field Names:
  • Product: property (or yacht for yacht forms)
  • User: firstname, lastname, Email, phone
  • Dates: checkin, checkout, departure, time
  • Guests: guests, children, luggages
  • Location: from, to
  • Price: price, budget, currency

🔍 Currency Mapping:
  • Index 0: £ (GBP)
  • Index 1: € (EUR)
  • Index 2: $ (USD)


═══════════════════════════════════════════════════════════════════════════════
Created: February 16, 2026 | Version: 1.0 | For: Santori Club
═══════════════════════════════════════════════════════════════════════════════
```
