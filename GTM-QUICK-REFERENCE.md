# GTM Quick Reference Card

## 🚀 Quick Commands (Browser Console)

```javascript
// View all dataLayer events
window.viewDataLayer();

// Test an event
window.testGTMTracking("event_name", { param: "value" });

// Clear dataLayer
window.clearDataLayer();

// Check if GTM is loaded
window.dataLayer;

// Check if tracking script is loaded
window.testGTMTracking;
```

---

## 📊 Event Reference Table

| Event Name                      | User Status | When It Fires               | Key Parameters                |
| ------------------------------- | ----------- | --------------------------- | ----------------------------- |
| `sign_up_submit`                | Logged Out  | Sign-up form submitted      | `form_name`                   |
| `sign_up_page_view`             | Logged Out  | Sign-up page loaded         | -                             |
| `request_submit`                | Logged Out  | Landing page form submitted | `form_name`, `page_type`      |
| `click_email`                   | Both        | Email link clicked          | `location`                    |
| `click_phone`                   | Both        | Phone link clicked          | `location`                    |
| `residence_request_submit`      | Logged In   | Residence form submitted    | `portfolio`, `residence_name` |
| `click_preferred_partners`      | Logged In   | Partners link clicked       | `destination_url`             |
| `concierge_request_cruise`      | Logged In   | Cruise form submitted       | `service_type`                |
| `concierge_request_yacht`       | Logged In   | Yacht form submitted        | `service_type`                |
| `concierge_request_private_jet` | Logged In   | Jet form submitted          | `service_type`                |
| `concierge_request_experience`  | Logged In   | Experience form submitted   | `service_type`                |
| `concierge_request_on_demand`   | Logged In   | On-demand form submitted    | `service_type`                |
| `click_whatsapp_concierge`      | Logged In   | WhatsApp link clicked       | `service_type`                |

---

## 🔧 Common Form Selectors

The script looks for forms using these attributes:

**Sign-Up Forms:**

```html
<form data-ms-form="signup">
  <form name="Sign Up">
    <form data-name="Sign Up"></form>
  </form>
</form>
```

**Request Forms:**

```html
<form name="Request">
  <form data-name="Request">
    <form class="landing-request-form"></form>
  </form>
</form>
```

**Residence Forms:**

```html
<form name="Booking Form">
  <form data-name="Booking Form">
    <form data-form="residence"></form>
  </form>
</form>
```

**Concierge Forms:**

```html
<form name="Cruise Request">
  <form data-service="cruise">
    <!-- yacht, private_jet, experience, on_demand -->
  </form>
</form>
```

---

## 🎯 Meta Pixel Conversion Values

| Event Type            | Value | Conversion Type |
| --------------------- | ----- | --------------- |
| Form Submission       | $200  | Lead            |
| Villa Form Submission | $300  | Lead            |
| Payment Authorized    | $5000 | Purchase        |

---

## 🐛 Quick Troubleshooting

### Events Not Firing?

1. ✅ Check console for errors (F12)
2. ✅ Verify GTM container ID is correct
3. ✅ Ensure tracking script loads after Memberstack
4. ✅ Check form name/data-name attributes

### User Status Always "logged_out"?

1. ✅ Verify Memberstack loads before tracking script
2. ✅ Check Memberstack login is working
3. ✅ Look for Memberstack errors in console

### Form Tracking Not Working?

1. ✅ Add explicit `data-form` attribute to form
2. ✅ Check if form redirects too quickly
3. ✅ Test with `window.testGTMTracking()`

---

## 📱 File Structure

```
santori-code/
├── gtm-tracking.js                 # Main tracking script
├── GTM-IMPLEMENTATION-GUIDE.md     # Complete setup guide
├── GTM-README.md                   # Overview & quick start
├── GTM-CHECKLIST.md               # Implementation checklist
├── GTM-QUICK-REFERENCE.md         # This file
├── gtm-html-snippet.html          # HTML code snippets
└── gtm-test-page.html             # Interactive test page
```

---

## 🔗 Important URLs

**GTM Container:** https://tagmanager.google.com

**GA4 Property:** https://analytics.google.com

**Meta Events Manager:** https://business.facebook.com/events_manager

**Test Events (Meta):** https://business.facebook.com/events_manager2/test_events

---

## 📋 Installation Order

1. Add GTM Head Code to `<head>`
2. Add GTM Body Code after `<body>`
3. Load Memberstack
4. Load `gtm-tracking.js`

```html
<head>
  <!-- GTM Head Code -->
</head>
<body>
  <!-- GTM Body Code (noscript) -->

  <!-- Your content -->

  <!-- Memberstack -->
  <script src="memberstack.js"></script>

  <!-- GTM Tracking -->
  <script src="gtm-tracking.js"></script>
</body>
```

---

## 🧪 Testing Checklist

- [ ] Events fire in GTM Preview Mode
- [ ] Events appear in GA4 Real-Time
- [ ] User status is correct
- [ ] All form submissions tracked
- [ ] All link clicks tracked
- [ ] Parameters captured correctly
- [ ] No console errors

---

## 🎯 GTM Workspace Setup

### Variables to Create (10 total)

Data Layer Variables:

1. `user_status`
2. `page_path`
3. `page_title`
4. `form_name`
5. `page_type`
6. `portfolio`
7. `residence_name`
8. `service_type`
9. `destination_url`
10. `location`

### Triggers to Create (13 total)

Custom Event Triggers:

1. `sign_up_submit`
2. `sign_up_page_view`
3. `request_submit`
4. `click_email`
5. `click_phone`
6. `residence_request_submit`
7. `click_preferred_partners`
8. `concierge_request_cruise`
9. `concierge_request_yacht`
10. `concierge_request_private_jet`
11. `concierge_request_experience`
12. `concierge_request_on_demand`
13. `click_whatsapp_concierge`

### Tags to Create

- 1 GA4 Configuration Tag
- 13 GA4 Event Tags (one per trigger)
- 1 Meta Pixel Base Code (optional)
- 3-4 Meta Conversion Tags (optional)

---

## 📞 Support Resources

**Documentation:**

- Full Guide: `GTM-IMPLEMENTATION-GUIDE.md`
- README: `GTM-README.md`
- Checklist: `GTM-CHECKLIST.md`

**Testing:**

- Test Page: `gtm-test-page.html`
- HTML Snippets: `gtm-html-snippet.html`

**External:**

- [GTM Help](https://support.google.com/tagmanager)
- [GA4 Help](https://support.google.com/analytics)
- [Meta Pixel Help](https://www.facebook.com/business/help/952192354843755)

---

## ⚡ Quick Tips

1. **Always test in Preview Mode first** before publishing
2. **Use debug functions** to test specific events
3. **Check console logs** for tracking confirmation
4. **Wait 24-48 hours** for full data in GA4
5. **Clear cache** after making changes
6. **Test on multiple devices** and browsers
7. **Document custom changes** you make
8. **Train your team** on debugging tools

---

## 🔐 Privacy Compliance

- [ ] Privacy policy updated
- [ ] Cookie banner implemented
- [ ] Consent Mode configured
- [ ] Data retention set
- [ ] GDPR requirements met

---

## 📊 Monitoring

**Daily:** Check GA4 Real-Time for event volumes

**Weekly:** Review event counts and parameters

**Monthly:** Create reports and identify optimizations

---

## 🆘 Emergency Contacts

**GTM Admin:** ******\_\_\_******

**Analytics Lead:** ******\_\_\_******

**Dev Team:** ******\_\_\_******

---

**Last Updated:** December 17, 2024

**Version:** 1.0.0
