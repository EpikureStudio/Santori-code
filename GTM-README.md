# Google Tag Manager Tracking Implementation

## 📦 What's Included

This implementation package includes everything you need to set up comprehensive Google Tag Manager tracking for the Santori Club website.

### Files Included:

1. **`gtm-tracking.js`** - Main tracking script that handles all events
2. **`GTM-IMPLEMENTATION-GUIDE.md`** - Complete step-by-step setup guide
3. **`gtm-html-snippet.html`** - HTML code snippets for easy copy/paste
4. **`gtm-test-page.html`** - Interactive test page to verify tracking
5. **`GTM-README.md`** - This file
6. **`GTM-CHECKLIST.md`** - Implementation checklist

---

## 🚀 Quick Start (5 Minutes)

### 1. Add GTM Container to Your Website

Copy the GTM container code from `gtm-html-snippet.html` and add it to your website:

- Head code → Add to `<head>` section
- Body code → Add immediately after `<body>` tag

### 2. Add Tracking Script

Add the `gtm-tracking.js` file to your website, loading it **after** Memberstack:

```html
<script src="gtm-tracking.js"></script>
```

### 3. Configure GTM

Follow the detailed instructions in `GTM-IMPLEMENTATION-GUIDE.md` to:

- Create Data Layer Variables
- Create Custom Event Triggers
- Create GA4 Event Tags
- Set up Meta Pixel

### 4. Test Your Implementation

1. Open `gtm-test-page.html` in your browser
2. Test each event type
3. Verify events in GTM Preview Mode
4. Check GA4 Real-Time reports

---

## 📊 Events Tracked

### Logged-Out Users

- ✅ Sign-up form submission
- ✅ Sign-up page view
- ✅ Landing page request form submission
- ✅ Email link clicks (footer)
- ✅ Phone link clicks (footer)

### Logged-In Users

- ✅ Residence booking form submission
- ✅ Preferred partners platform clicks
- ✅ Concierge cruise requests
- ✅ Concierge yacht requests
- ✅ Concierge private jet requests
- ✅ Concierge experience requests
- ✅ Concierge on-demand requests
- ✅ WhatsApp concierge clicks
- ✅ Email link clicks (footer)
- ✅ Phone link clicks (footer)

---

## 🎯 Key Features

### Automatic User Status Detection

The script automatically detects whether a user is logged in via Memberstack and includes this in every event.

### Global Parameters

Every event includes:

- `user_status` - "logged_in" or "logged_out"
- `page_path` - Current page URL path
- `page_title` - Current page title

### Smart Form Detection

The script automatically detects forms using multiple methods:

- Form `name` attribute
- Form `data-name` attribute
- Form `data-ms-form` attribute (Memberstack)
- Custom data attributes

### Built-in Debugging

Debug functions available in browser console:

```javascript
// View all dataLayer events
window.viewDataLayer();

// Test a specific event
window.testGTMTracking("event_name", { param: "value" });

// Clear dataLayer
window.clearDataLayer();
```

---

## 📋 Implementation Checklist

Use the `GTM-CHECKLIST.md` file to track your progress through the implementation.

Quick checklist:

- [ ] GTM container installed
- [ ] `gtm-tracking.js` added to website
- [ ] Data Layer Variables created in GTM
- [ ] Custom Event Triggers created
- [ ] GA4 Event Tags created
- [ ] Meta Pixel configured
- [ ] Events tested in Preview Mode
- [ ] Events verified in GA4
- [ ] Events verified in Meta Events Manager

---

## 🧪 Testing

### Method 1: Use the Test Page

1. Update `gtm-test-page.html` with your GTM container ID
2. Open the file in your browser
3. Click through all the test buttons
4. Verify events in the on-page console
5. Check GTM Preview Mode to see events firing

### Method 2: Test on Your Live Site

1. Enable GTM Preview Mode
2. Navigate to your site
3. Perform tracked actions (submit forms, click links)
4. Verify events in Tag Assistant
5. Check GA4 Real-Time reports

### Method 3: Browser Console Testing

Open browser console on your site and run:

```javascript
// Check if GTM is loaded
window.dataLayer;

// Check if tracking script is loaded
window.testGTMTracking;

// Test an event
window.testGTMTracking("sign_up_submit", { form_name: "sign_up" });

// View all events
window.viewDataLayer();
```

---

## 🔧 Customization

### Adding New Events

To add new tracking events, edit `gtm-tracking.js`:

```javascript
// Example: Track a new button click
function trackNewButton() {
  const button = document.querySelector("#my-button");

  if (button) {
    button.addEventListener("click", async function () {
      await pushEventWithUserStatus("my_custom_event", {
        button_name: "My Button",
        button_location: "header",
      });
    });
  }
}

// Add to initialization function
function initializeGTMTracking() {
  // ... existing code ...
  trackNewButton(); // Add your new function here
}
```

Then create the corresponding trigger and tag in GTM.

### Modifying Form Selectors

If your forms have different attributes, update the selectors in `gtm-tracking.js`:

```javascript
// Example: Add custom form selector
const signUpForms = document.querySelectorAll(
  'form[data-ms-form="signup"], ' +
    'form[name="Sign Up"], ' +
    'form[data-name="Sign Up"], ' +
    "form.my-custom-class" // Add your custom selector here
);
```

---

## 📱 Platform-Specific Instructions

### For Webflow Users

1. **GTM Head Code**:

   - Go to Project Settings → Custom Code → Head Code
   - Paste GTM head snippet

2. **GTM Body Code**:

   - Go to Project Settings → Custom Code → Footer Code
   - Paste GTM body snippet at the top

3. **Tracking Script**:
   - Copy entire contents of `gtm-tracking.js`
   - Go to Project Settings → Custom Code → Footer Code
   - Wrap in `<script>` tags and paste at the bottom

### For Custom HTML Sites

1. Add GTM head code to `<head>` section
2. Add GTM body code after `<body>` tag
3. Upload `gtm-tracking.js` to your server
4. Link to it before closing `</body>` tag

### For WordPress Users

1. Install "Insert Headers and Footers" plugin or similar
2. Add GTM head code to header section
3. Add GTM body code to footer section
4. Upload `gtm-tracking.js` to your theme's js folder
5. Enqueue the script in functions.php

---

## 🆘 Troubleshooting

### Events Not Firing

**Problem**: Events aren't showing in GTM Preview Mode

**Solutions**:

1. Check browser console for JavaScript errors
2. Verify GTM container ID is correct
3. Make sure `gtm-tracking.js` loads after GTM and Memberstack
4. Check that form selectors match your form attributes

### User Status Always "logged_out"

**Problem**: All events show `user_status: "logged_out"` even when logged in

**Solutions**:

1. Verify Memberstack is loading correctly
2. Check that `gtm-tracking.js` loads **after** Memberstack
3. Check browser console for Memberstack errors
4. Test Memberstack login separately

### Form Tracking Not Working

**Problem**: Form submission events aren't firing

**Solutions**:

1. Check form `name` or `data-name` attributes
2. Add explicit `data-form` attributes to your forms
3. Check if form redirects too quickly (event may not have time to fire)
4. Use form success callbacks instead of submit events

### DataLayer Not Found

**Problem**: `window.dataLayer` returns undefined

**Solutions**:

1. Verify GTM container code is in `<head>` section
2. Check that GTM container ID is correct
3. Wait for page to fully load before testing
4. Check for browser extensions blocking GTM

---

## 📚 Additional Resources

### Documentation Links

- [GTM Documentation](https://support.google.com/tagmanager)
- [GA4 Event Tracking](https://support.google.com/analytics/answer/9322688)
- [Meta Pixel Setup](https://www.facebook.com/business/help/952192354843755)
- [Memberstack Documentation](https://docs.memberstack.com)

### Video Tutorials

- [GTM for Beginners](https://www.youtube.com/watch?v=9tBHGUXxwqg)
- [GA4 Event Tracking](https://www.youtube.com/watch?v=WLCwxfMMkR8)
- [Meta Pixel Setup](https://www.youtube.com/watch?v=Q8hnZ0rA4xQ)

---

## 🔒 Privacy & Compliance

### GDPR Compliance

This implementation includes user consent requirements. Make sure to:

1. **Implement Consent Mode**: Follow instructions in `GTM-IMPLEMENTATION-GUIDE.md`
2. **Cookie Banner**: Use a GDPR-compliant cookie banner
3. **Privacy Policy**: Update your privacy policy to mention tracking
4. **Data Processing**: Configure data retention in GA4 and Meta

### Data Collected

The tracking script collects:

- Page views and URLs
- Form submissions (without personal data in events)
- Link clicks
- User authentication status (logged in/out only)

**PII (Personally Identifiable Information)** like email addresses are only sent to Meta if explicitly configured and with proper consent.

---

## 📞 Support

### Need Help?

1. **Check the Guide**: Review `GTM-IMPLEMENTATION-GUIDE.md` for detailed instructions
2. **Test Page**: Use `gtm-test-page.html` to isolate issues
3. **Console Debugging**: Use browser console debug functions
4. **GTM Community**: Search [GTM Community](https://www.en.advertisercommunity.com/t5/Google-Tag-Manager/bd-p/Google_Tag_Manager)

### Common Questions

**Q: Do I need to modify my existing forms?**
A: No, the script automatically detects forms using standard HTML attributes.

**Q: Will this slow down my website?**
A: No, GTM loads asynchronously and the tracking script is lightweight (<10KB).

**Q: Can I track custom events?**
A: Yes, use the `window.testGTMTracking()` function or add custom tracking functions.

**Q: Do I need to update GTM tags when I add new forms?**
A: No, as long as forms follow the naming conventions, they'll be tracked automatically.

---

## 📝 Version History

### Version 1.0.0 (Current)

- Initial implementation
- Support for all Santori Club tracking events
- Automatic Memberstack integration
- Built-in debugging tools
- Comprehensive documentation

---

## ✅ Final Steps

1. [ ] Complete implementation using checklist
2. [ ] Test all events thoroughly
3. [ ] Verify in GA4 and Meta Events Manager
4. [ ] Train team members on debugging tools
5. [ ] Document any custom modifications
6. [ ] Set up monitoring and alerts in GA4

---

**🎉 You're all set! If you've completed the implementation and testing, your GTM tracking is ready to go.**

For detailed technical information, refer to `GTM-IMPLEMENTATION-GUIDE.md`.
