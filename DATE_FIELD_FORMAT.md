# Date Field Format Update

## ✅ Date Field Now Contains Both Dates

The `input#date` field now contains BOTH check-in and check-out dates.

### Format

```
YYYY-MM-DD | YYYY-MM-DD
```

**Example:**
```
2026-03-16 | 2026-03-26
```

---

## 📝 In Your Checkout Form

```html
<input type="hidden" id="date" name="date" value="">
```

**After population:**
```html
<input type="hidden" id="date" name="date" value="2026-03-16 | 2026-03-26">
```

---

## 🔄 Behavior

### On Page Load:
```javascript
dateField.value = "2026-03-16 | 2026-03-26"
```

### When User Changes Dates:
```javascript
// User selects: March 20 - March 25
dateField.value = "2026-03-20 | 2026-03-25"
```

### On Form Submit:
Your backend receives:
```
date=2026-03-20 | 2026-03-25
```

---

## 💡 Parsing the Date Field

### In JavaScript:
```javascript
const dateValue = document.getElementById('date').value;
const [checkin, checkout] = dateValue.split(' | ');

console.log('Check-in:', checkin);    // 2026-03-20
console.log('Check-out:', checkout);  // 2026-03-25
```

### In PHP:
```php
$dates = explode(' | ', $_POST['date']);
$checkin = $dates[0];   // 2026-03-20
$checkout = $dates[1];  // 2026-03-25
```

### In Python:
```python
checkin, checkout = request.form['date'].split(' | ')
print(f"Check-in: {checkin}")   # 2026-03-20
print(f"Check-out: {checkout}") # 2026-03-25
```

---

## 🧪 Testing

### Test in Console:
```javascript
const dateField = document.getElementById('date');
console.log('Date field value:', dateField.value);
// Should output: "2026-03-16 | 2026-03-26"
```

### Test After Changing Dates:
1. Click "Change dates"
2. Select new date range
3. Check field value:
```javascript
console.log('Updated date field:', document.getElementById('date').value);
```

---

## ✅ Console Output

You should now see:
```
✅ Date field populated with both dates: 2026-03-16 | 2026-03-26
```

When user changes dates:
```
Date field updated with both dates: 2026-03-20 | 2026-03-25
```

---

## 📋 Alternative Formats (If Needed)

If you need a different format, edit the script:

### Option 1: Comma-separated
```javascript
dateField.value = `${data.checkin}, ${data.checkout}`;
// Result: "2026-03-16, 2026-03-26"
```

### Option 2: JSON format
```javascript
dateField.value = JSON.stringify({
  checkin: data.checkin,
  checkout: data.checkout
});
// Result: '{"checkin":"2026-03-16","checkout":"2026-03-26"}'
```

### Option 3: URL-encoded
```javascript
dateField.value = `checkin=${data.checkin}&checkout=${data.checkout}`;
// Result: "checkin=2026-03-16&checkout=2026-03-26"
```

**Current format (pipe-separated) matches the format used in product.js for consistency.**

---

**Updated:** February 16, 2026  
**Format:** `YYYY-MM-DD | YYYY-MM-DD`  
**Status:** ✅ Both dates now included
