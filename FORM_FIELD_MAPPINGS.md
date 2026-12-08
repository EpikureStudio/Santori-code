# Form Field Mappings Reference

This document shows which fields exist in each reservation form and how they map to the checkout page.

## Form Types

### 1. Properties Reservation Form
**Form ID:** `wf-form-properties-reservation`  
**Form Name:** `properties reservation`

#### Fields:
- `property` (hidden) - Property name (e.g., "Gleneagles Glenmor Lodges", "Thanda Island")
- `firstname` (hidden) - First name
- `lastname` (hidden) - Last name
- `Email` (hidden) - Email address
- `checkin` - Check-in date (flatpickr date picker)
- `guests` - Number of guests (counter)
- `currency` (hidden) - Active currency (£, €, $)
- `budget` (hidden) - Price with currency

---

### 2. Yacht Reservation Form
**Form ID:** `wf-form-Yacht-reservation`  
**Form Name:** `Yacht reservation`

#### Fields:
- `yacht` (hidden) - Yacht name (e.g., "Althaus Yachts - Life Saga")
- `cabins` (hidden) - Number of cabins (e.g., "6")
- `length` (hidden) - Yacht length (e.g., "65.23 Meters")
- `price` (hidden) - Price field
- `firstname` (hidden) - First name
- `lastname` (hidden) - Last name
- `Email` (hidden) - Email address
- `checkin` - Check-in date (flatpickr range picker)
- `guests` - Number of guests (counter)
- `Have-you-chartered-a-yacht-before` - Dropdown select (Yes/No)
- `Message` - Message textarea
- `currency` (hidden) - Active currency (£, €, $)
- `budget` (hidden) - Price with currency

---

### 3. Private Jet Reservation Form
**Form ID:** `wf-form-Private-Jet-reservation`  
**Form Name:** `Private Jet reservation`

#### Fields:
- `property` (hidden) - Jet name (e.g., "Sikorsky S-76")
- `firstname` (hidden) - First name
- `lastname` (hidden) - Last name
- `Email` (hidden) - Email address
- `from` (hidden) - Departure location (hidden input)
- `to` (hidden) - Destination location (hidden input)
- `from` (dropdown) - Flying from (visible dropdown)
- `to` (dropdown) - Flying to (visible dropdown)
- `departure` - Departure date (single date picker)
- `time` - Departure time (time picker)
- `guests` - Number of adults (counter)
- `children` - Number of children (counter)
- `luggages` - Check-in luggages count (counter, optional)
- `currency` (hidden) - Active currency (£, €, $)
- `budget` (hidden) - Price with currency

---

### 4. Cruise Form
**Form ID:** `wf-form-cruise-Form`  
**Form Name:** `cruise Form`

#### Fields:
- `property` (hidden) - Cruise name (e.g., "Four Seasons Cruises - Caribbean & Bahamas")
- `firstname` (hidden) - First name
- `lastname` (hidden) - Last name
- `Email` (hidden) - Email address
- `from` (hidden) - Departure location (hidden input)
- `from` (dropdown) - Departure location (visible dropdown)
- `departure` - Departure date (single date picker)
- `guests` - Number of adults (counter)
- `children` - Children count (counter, optional - starts at 0)
- `currency` (hidden) - Active currency (£, €, $)
- `budget` (hidden) - Price with currency

---

## Checkout Page Sections

The checkout page has these main sections that need to be populated:

### 1. NAME Section
- **Display:** Product/Property/Yacht/Jet/Cruise name
- **Source:** `property` or `yacht` field from the form
- **Element:** Text element below "NAME" heading

### 2. DATE Section
- **Display:** Date range or single departure date
- **Source:** 
  - Properties/Yacht: `checkin` and `checkout` dates
  - Jet/Cruise: `departure` date
- **Format:** "MM/DD/YYYY - MM/DD/YYYY" or "Departure: MM/DD/YYYY"
- **Element:** Date link with "Change dates" option

### 3. TRAVELLERS Section
- **Display:** Number of adults and children
- **Source:** `guests` and `children` fields
- **Elements:** Two counter inputs

### 4. TOTAL PRICE Section
- **Display:** Total price with currency
- **Source:** `budget` or `price` field with `currency`
- **Elements:** 
  - Total price display
  - Tourist tax display
  - Stay (X nights) display with price
- **Currency:** Active currency (£, €, $)

### 5. YOUR DETAILS Form
- **First Name** - from `firstname`
- **Last Name** - from `lastname`
- **Phone Number** - from `phone` (if available)
- **Email Address** - from `Email`
- **Message** - from `Message` (Yacht forms)

---

## Field Name Variations

### Email Field
- Some forms use `Email` (capital E)
- Some may use `email` (lowercase)
- Script handles both

### Property/Product Name
- Properties form: `property`
- Yacht form: `yacht`
- Jet/Cruise form: `property`

### Date Fields
- Range picker forms: `checkin` (contains range like "2025-12-18 | 2025-12-25")
- Separate fields: `checkin` and `checkout`
- Single date: `departure`

---

## Currency Handling

All forms have:
- `currency` hidden input - stores active currency symbol (£, €, $)
- `budget` hidden input - stores price with currency
- Currency triggers (`.currency-trigger`) - visible currency selector

The `checkout.js` script automatically:
1. Detects active currency from `.currency-trigger.is--active` or localStorage
2. Includes currency in form data
3. Uses correct currency on checkout page

---

## Hidden vs. Visible Fields

### Hidden Fields (auto-populated by product.js):
- User details (firstname, lastname, email, phone)
- Product/property names
- Currency and budget
- Yacht-specific: cabins, length

### Visible Fields (user fills out):
- Date pickers (checkin, checkout, departure)
- Counters (guests, children, luggages)
- Dropdowns (from, to locations)
- Yacht-specific: "Have you chartered before", Message

---

## Notes

1. **Memberstack Integration:** User details (firstname, lastname, email, phone) are auto-populated from Memberstack when user is logged in (handled by product.js)

2. **Price Calculation:** Prices are calculated by product.js based on:
   - Base weekly price
   - Membership discount
   - Selected currency
   - Date range (if applicable)

3. **Validation:** Forms use HTML5 validation with `required` attributes. The checkout.js script validates before redirecting.

4. **URL Parameters:** All data is passed via URL parameters when redirecting to checkout page. Example:
   ```
   /checkout?formType=properties+reservation&productName=Villa+Louise&firstname=John&lastname=Doe&email=john@example.com&checkin=2025-12-18&checkout=2025-12-25&guests=2&currency=$&budget=$5,621
   ```
