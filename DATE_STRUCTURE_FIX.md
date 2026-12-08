# Date Structure Update - IMPORTANT

## ✅ Correct Date Structure

Your checkout page has **different classes** for check-in and check-out:

```html
<a href="#" class="form-filter-item is--checkout w-inline-block">
  <div class="changer--date">
    <div class="checkout--dates">
      <!-- Check-in date -->
      <div class="checkin-date is--black">Check-in</div>
      
      <p class="date-text">&nbsp;-&nbsp;</p>
      
      <!-- Check-out date -->
      <div class="checkout-date is--black">Check-out</div>
    </div>
    
    <!-- Date picker link -->
    <div class="date-link">Change dates</div>
  </div>
</a>
```

## 🔧 Key Points

1. **Check-in:** Uses class `.checkin-date`
2. **Check-out:** Uses class `.checkout-date` (NOT `.checkin-date`)
3. **Date link:** `.date-link` should open flatpickr

## 📊 Stay Duration

Add this attribute to show number of nights:

```html
<div data-checkout="stay_duration">7</div>
```

The script will automatically calculate nights based on check-in and check-out dates.

## 🎯 Required Elements

| Element | Selector | Purpose |
|---------|----------|---------|
| Check-in date | `.checkin-date` | Shows check-in date |
| Check-out date | `.checkout-date` | Shows check-out date |
| Stay duration | `[data-checkout="stay_duration"]` | Number of nights |
| Date link | `.date-link` | Opens date picker |

## ✨ What the Script Does

### On Page Load:
1. Finds `.checkin-date` and sets check-in date (e.g., "02/18/2026")
2. Finds `.checkout-date` and sets check-out date (e.g., "02/25/2026")
3. Finds `[data-checkout="stay_duration"]` and sets nights (e.g., "7")
4. Makes `.date-link` open flatpickr date picker

### When User Clicks "Change dates":
1. Opens flatpickr date range picker
2. User selects new dates
3. Updates `.checkin-date` and `.checkout-date`
4. Recalculates and updates stay duration
5. Can update pricing (if needed)

## 🧪 Testing

### Step 1: Test Date Population
```javascript
// In browser console
const checkin = document.querySelector('.checkin-date');
const checkout = document.querySelector('.checkout-date');
const duration = document.querySelector('[data-checkout="stay_duration"]');

console.log('Check-in element:', checkin);
console.log('Check-out element:', checkout);
console.log('Duration element:', duration);
```

### Step 2: Test Date Picker
1. Click on `.date-link` ("Change dates")
2. Should open flatpickr calendar
3. Select new date range
4. Dates should update automatically

## 📝 Complete Example

```html
<!-- Date Display Section -->
<div class="checkout--dates">
  <!-- Check-in -->
  <div class="checkin-date is--black">02/18/2026</div>
  <p class="date-text">&nbsp;-&nbsp;</p>
  <!-- Check-out -->
  <div class="checkout-date is--black">02/25/2026</div>
</div>

<!-- Change Dates Link -->
<div class="date-link">Change dates</div>

<!-- Stay Duration (add this) -->
<div>
  <span>Stay</span>
  <span data-checkout="stay_duration">7</span>
  <span>nights</span>
</div>
```

## 🐛 Troubleshooting

### Dates not updating?
```javascript
// Check if elements exist
console.log('Checkin:', document.querySelector('.checkin-date'));
console.log('Checkout:', document.querySelector('.checkout-date'));
```

### Date picker not opening?
```javascript
// Check if flatpickr is loaded
console.log('Flatpickr loaded:', typeof flatpickr !== 'undefined');

// Check if date link exists
console.log('Date link:', document.querySelector('.date-link'));

// Check if input exists
console.log('Checkin input:', document.getElementById('checkin'));
```

### Stay duration not showing?
```javascript
// Check if element exists with attribute
console.log('Duration:', document.querySelector('[data-checkout="stay_duration"]'));
```

## ✅ Checklist

- [ ] `.checkin-date` exists (for check-in)
- [ ] `.checkout-date` exists (for check-out) 
- [ ] `[data-checkout="stay_duration"]` exists
- [ ] `.date-link` exists
- [ ] Flatpickr is loaded on the page
- [ ] Hidden input `#checkin` exists (for flatpickr)

## 🔄 Updated Selectors

**Before (incorrect):**
- ❌ Two `.checkin-date` elements

**After (correct):**
- ✅ One `.checkin-date` (check-in)
- ✅ One `.checkout-date` (check-out)
- ✅ One `[data-checkout="stay_duration"]` (nights)
- ✅ One `.date-link` (opens picker)

---

**Updated:** February 16, 2026  
**Version:** 2.2 (Correct date structure)
