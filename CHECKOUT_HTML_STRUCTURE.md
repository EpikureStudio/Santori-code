# Checkout Page HTML Structure Requirements

## Required Elements with `data-checkout` Attributes

Your checkout page needs these specific elements for the script to work:

### 1. Product Image
```html
<img class="image-absolute-100 is--checkout" src="placeholder.jpg" alt="Product">
```
**What it does:** Displays the first image from the product page

---

### 2. Product/Property Name
```html
<div data-checkout="name">Little description</div>
<!-- OR -->
<span data-checkout="name">Little description</span>
<!-- OR -->
<h2 data-checkout="name">Little description</h2>
```
**What it does:** Shows the property/yacht/jet/cruise name

---

### 3. Check-in and Check-out Dates
```html
<!-- First .checkin-date = Check-in date -->
<span class="checkin-date">-</span>

<!-- Second .checkin-date = Check-out date -->
<span class="checkin-date">-</span>
```
**What it does:** Displays check-in and check-out dates (or departure date for jets/cruises)

**Format:** MM/DD/YYYY (e.g., "02/18/2026")

---

### 4. Date Link (for changing dates)
```html
<a href="#" class="date-link">Change dates</a>
```
**What it does:** Opens flatpickr date picker to allow users to modify dates

---

### 5. Adults Count
```html
<div class="guest_wrapper is--checkout">
  <div class="formpopup_text is-checkout">Adults</div>
  <div class="guest_inside-wrapper">
    <a href="#" class="guest_moins is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="2" viewBox="0 0 9 2" fill="none">
          <path d="M0 0.5H9V1.5H0V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    <div class="div-block-22">
      <div id="adults" data-checkout="adults" class="guest_chiffre">0</div>
    </div>
    <a href="#" class="guest_plus is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="10" viewBox="0 0 9 10" fill="none">
          <path d="M0 4.5H9V5.5H0V4.5Z" fill="#554039"></path>
          <path d="M4 0.5H5V9.5H4V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
  </div>
</div>
```
**What it does:** Shows number of adult travelers

**Key points:**
- `data-checkout="adults"` is on a **DIV** (not input)
- Buttons have class `.is--checkout`
- Buttons are `.guest_plus.is--checkout` and `.guest_moins.is--checkout`

---

### 6. Children Count
```html
<div class="guest_wrapper is--checkout">
  <div class="formpopup_text is-checkout">Children (under 13)</div>
  <div class="guest_inside-wrapper">
    <a href="#" class="guest_moins is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="2" viewBox="0 0 9 2" fill="none">
          <path d="M0 0.5H9V1.5H0V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
    <div class="div-block-23">
      <div id="children" data-checkout="kids" class="guest_chiffre">0</div>
    </div>
    <a href="#" class="guest_plus is--checkout w-inline-block">
      <div class="guest_embed w-embed">
        <svg width="9" height="10" viewBox="0 0 9 10" fill="none">
          <path d="M0 4.5H9V5.5H0V4.5Z" fill="#554039"></path>
          <path d="M4 0.5H5V9.5H4V0.5Z" fill="#554039"></path>
        </svg>
      </div>
    </a>
  </div>
</div>
```
**What it does:** Shows number of children (under 13)

**Key points:**
- `data-checkout="kids"` is on a **DIV** (not input)
- Buttons have class `.is--checkout`
- Default value is "0"

---

### 7. Price Display
```html
<div data-checkout="price">€00</div>
<!-- OR -->
<span data-checkout="price">£0</span>
```
**What it does:** Shows total price with currency symbol

**Format:** Includes currency symbol (e.g., "£4,165", "€5,000", "$6,500")

---

### 8. User Details Form (uses standard input placeholders)

```html
<!-- First Name -->
<input type="text" placeholder="First name*" required>

<!-- Last Name -->
<input type="text" placeholder="Last name*" required>

<!-- Phone Number -->
<input type="text" placeholder="Phone number*" required>

<!-- Email Address -->
<input type="email" placeholder="Email address*" required>

<!-- Message (optional) -->
<textarea placeholder="Write us a message"></textarea>
```

---

## Complete Example Structure

```html
<!-- Checkout Page Container -->
<div class="checkout-container">
  
  <!-- Product Image -->
  <img class="image-absolute-100 is--checkout" 
       src="placeholder.jpg" 
       alt="Product">
  
  <!-- NAME Section -->
  <section class="checkout-section">
    <h2>NAME</h2>
    <div data-checkout="name">Little description</div>
  </section>
  
  <!-- DATE Section -->
  <section class="checkout-section">
    <h2>DATE</h2>
    <div class="date-display">
      <span class="checkin-date">-</span>
      <span class="separator"> - </span>
      <span class="checkin-date">-</span>
      <a href="#" class="date-link">Change dates</a>
    </div>
  </section>
  
  <!-- TRAVELLERS Section -->
  <section class="checkout-section">
    <h2>TRAVELLERS</h2>
    
    <!-- Adults -->
    <div class="counter-group">
      <label>ADULTS</label>
      <div class="relative">
        <a href="#" class="guest_moins">-</a>
        <input type="text" data-checkout="adults" value="0">
        <a href="#" class="guest_plus">+</a>
      </div>
    </div>
    
    <!-- Children -->
    <div class="counter-group">
      <label>CHILDREN (UNDER 13)</label>
      <div class="relative">
        <a href="#" class="guest_moins">-</a>
        <input type="text" data-checkout="kids" value="0">
        <a href="#" class="guest_plus">+</a>
      </div>
    </div>
  </section>
  
  <!-- TOTAL PRICE Section -->
  <section class="checkout-section">
    <h2>TOTAL PRICE</h2>
    <div class="price-row">
      <span>Total</span>
      <span data-checkout="price">€00</span>
    </div>
    <div class="price-row">
      <span>Tourist tax</span>
      <span>€00</span>
    </div>
    <div class="price-row">
      <span>Stay (7 nights)</span>
      <span>€00</span>
    </div>
  </section>
  
  <!-- YOUR DETAILS Form -->
  <section class="checkout-section">
    <h2>YOUR DETAILS</h2>
    <form class="checkout-form">
      <input type="text" placeholder="First name*" required>
      <input type="text" placeholder="Last name*" required>
      <input type="text" placeholder="Phone number*" required>
      <input type="email" placeholder="Email address*" required>
      <textarea placeholder="Write us a message"></textarea>
      
      <button type="submit">Send my request</button>
    </form>
  </section>
  
</div>
```

---

## Testing Checklist

Use this to verify your HTML structure:

### Product Image
- [ ] Has class `image-absolute-100`
- [ ] Has class `is--checkout`
- [ ] Is an `<img>` element

### Product Name
- [ ] Has attribute `data-checkout="name"`
- [ ] Can be div, span, h2, or any text element

### Dates
- [ ] Has TWO elements with class `checkin-date`
- [ ] First one = check-in date
- [ ] Second one = check-out date

### Date Link
- [ ] Has class `date-link`
- [ ] Should trigger flatpickr on click

### Adults
- [ ] Has attribute `data-checkout="adults"`
- [ ] Is an input field
- [ ] Has `.guest_plus` and `.guest_moins` buttons nearby

### Children
- [ ] Has attribute `data-checkout="kids"`
- [ ] Is an input field
- [ ] Has `.guest_plus` and `.guest_moins` buttons nearby

### Price
- [ ] Has attribute `data-checkout="price"`
- [ ] Can be div, span, or any text element

### User Details Form
- [ ] First name input has placeholder containing "First name"
- [ ] Last name input has placeholder containing "Last name"
- [ ] Phone input has placeholder containing "Phone"
- [ ] Email input has placeholder containing "Email"

---

## JavaScript Requirements

The checkout.js script looks for these exact selectors:

1. `.image-absolute-100.is--checkout` (image)
2. `[data-checkout="name"]` (product name)
3. `.checkin-date` (dates - needs 2 elements)
4. `.date-link` (change dates link)
5. `[data-checkout="adults"]` (adults count - DIV with class `.guest_chiffre`)
6. `[data-checkout="kids"]` (children count - DIV with class `.guest_chiffre`)
7. `[data-checkout="price"]` (price)
8. `.guest_plus.is--checkout` and `.guest_moins.is--checkout` (counter buttons)
9. `.guest_inside-wrapper` (counter container)
10. `input[placeholder*="First name"]` (form fields)
11. `input[placeholder*="Last name"]`
12. `input[placeholder*="Phone"]`
13. `input[placeholder*="Email"]`

---

## Common Mistakes to Avoid

❌ **Wrong:** `data-checkout: name` (colon instead of equals)  
✅ **Correct:** `data-checkout="name"`

❌ **Wrong:** Only ONE `.checkin-date` element  
✅ **Correct:** TWO `.checkin-date` elements (check-in and check-out)

❌ **Wrong:** `class="checkout-adults"`  
✅ **Correct:** `data-checkout="adults"`

❌ **Wrong:** `data-checkout="children"`  
✅ **Correct:** `data-checkout="kids"`

❌ **Wrong:** Image without both classes  
✅ **Correct:** `class="image-absolute-100 is--checkout"`

---

## Data Flow

```
Product Page Form Submit
  ↓
Collect data (including first product image)
  ↓
Redirect to /checkout?[data as URL params]
  ↓
checkout.js runs on checkout page
  ↓
Finds elements by data-checkout attributes
  ↓
Populates with data from URL params
  ↓
User sees pre-filled checkout page ✨
```

---

**Last Updated:** February 16, 2026  
**Version:** 2.0 (with data-checkout attributes)
