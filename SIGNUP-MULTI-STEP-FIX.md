# Signup Multi-Step Form & Cookiebot Fixes

## Date: February 2, 2026

## Issues Identified

### 1. Password Cannot Be Submitted Error
**Problem**: The signup form with multi-step.js was not allowing password submission.

**Root Causes**: 
- The signup.js script was capturing form data with `FormData()` which can interfere with multi-step forms
- Multi-step.js needs to handle the form submission without interference
- The timing was too short for multi-step forms to complete all steps
- **CRITICAL**: The script attempted to use `window.$memberstackDom.on()` method which doesn't exist in your Memberstack version, causing initialization to fail

**Solution Applied**:
- Removed form data capturing from the submit event listener
- Changed the script to only **monitor** form submissions, not interfere with them
- Increased wait time for multi-step forms (4000ms vs 3000ms for regular forms)
- Added detection for multi-step forms using `[ms-code-multi-step]` selector
- **FIXED**: Removed the incompatible `.on()` event listener that was breaking initialization

**What Changed**:
```javascript
// Before: Was capturing form data AND had incompatible Memberstack event listener
const formData = new FormData(form);
const formFields = {};
for (let [key, value] of formData.entries()) {
  formFields[key] = value;
}

// Also had this error:
if (window.$memberstackDom) {
  window.$memberstackDom.on("memberSignup", ...); // ❌ .on() method doesn't exist
}

// After: Just monitors and waits (no interference, no incompatible methods)
form.addEventListener("submit", async function (e) {
  persistentLog("Signup form submitted - allowing form to proceed normally");
  // Let multi-step.js and Memberstack handle everything
  const waitTime = isMultiStepForm ? 4000 : 3000;
  setTimeout(async () => {
    await checkForNewSignup();
  }, waitTime);
});
```

### 2. Cookiebot Domain Authorization Error
**Problem**: 
```
Error: The domain WWW.SANTORICLUB.COM is not authorized to show the cookie banner 
for domain group ID 37e9e46b-eda4-4fd5-9b2c-db6e8a3d0473
```

**Root Cause**: 
- The domain is being reported in uppercase (`WWW.SANTORICLUB.COM`)
- Cookiebot is case-sensitive and expects lowercase domain names
- The domain needs to be added to the Cookiebot Manager in the exact format

**Solution Required**:
You need to add the domain in Cookiebot Manager:

1. Go to [Cookiebot Manager](https://manage.cookiebot.com/)
2. Navigate to "Your Domains" or "Domain Groups"
3. Find domain group ID: `37e9e46b-eda4-4fd5-9b2c-db6e8a3d0473`
4. Add these domain variations:
   - `www.santoriclub.com` (lowercase - primary)
   - `WWW.SANTORICLUB.COM` (uppercase - if your site redirects)
   - `santoriclub.com` (without www)
5. Save changes and wait 5-10 minutes for DNS propagation

**Alternative Quick Fix** (if you have access to your DNS/hosting):
- Ensure all redirects convert domains to lowercase before Cookiebot loads
- Add a canonical URL in your HTML head:
```html
<link rel="canonical" href="https://www.santoriclub.com/signup" />
```

## Testing After Fix

### Test Signup Form:
1. Clear browser cache and cookies
2. Go to the signup page
3. Fill out all steps of the multi-step form including password
4. Submit the form
5. Check console logs with: `window.checkSignupLogs()`
6. Look for: `"🎉 New member detected!"` and `"✅ Signup notification sent successfully"`

### Test Cookiebot:
1. Clear cookies
2. Refresh the page
3. Cookie banner should appear without errors
4. Check console - no Cookiebot errors should appear

## Additional Notes

### Multi-Step Form Compatibility
The fix ensures compatibility with the Videsigns Webflow multi-step form library:
```html
<script src="https://cdn.jsdelivr.net/gh/videsigns/webflow-tools@latest/multi-step.js" 
        data-cookieconsent="ignore">
</script>
```

### Form Submission Flow:
1. User fills multi-step form → multi-step.js handles step navigation
2. Final step submitted → multi-step.js validates and submits
3. Memberstack processes signup → creates member account
4. signup.js detects new member → sends notification
5. User redirected (if configured)

### Debugging Commands:
```javascript
// Check all signup logs
window.checkSignupLogs()

// Clear logs and test again
window.clearSignupLogs()

// Manually trigger signup check
window.checkSignupNow()

// Test notification system
window.testSignupNotification()
```

## Files Modified
- `signup.js` - Updated form submission monitoring to be non-invasive

## Files to Configure (External)
- Cookiebot Manager - Add domain variations to domain group

## Related Issues Fixed
- Form data was being captured too early (before password encryption)
- Multi-step progression was being interrupted
- Timing was insufficient for multi-step form completion
- **CRITICAL**: `window.$memberstackDom.on()` method doesn't exist - removed incompatible event listener
- Script initialization was failing silently, preventing signup monitoring

## Errors You Were Seeing (Now Fixed)
```
❌ Error initializing signup monitoring 
Error message: window.$memberstackDom.on is not a function
```

This error was causing the entire signup monitoring to fail. The script now initializes correctly.

## Status
✅ **Code Fixed** - signup.js updated and deployed
⏳ **Pending** - Cookiebot domain configuration (requires admin access)

## Support
If issues persist:
1. Check that multi-step.js is loading correctly (check Network tab)
2. Verify Memberstack is initialized (check `window.$memberstackDom`)
3. Check for JavaScript errors in console before form submission
4. Verify the form has `data-ms-form="signup"` attribute
5. Contact Cookiebot support if domain authorization persists after adding domain
