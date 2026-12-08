# Google Tag Manager Implementation Guide

## 📋 Overview

This guide provides step-by-step instructions for implementing Google Tag Manager (GTM) tracking events for the Santori Club website.

---

## 🚀 Quick Start

### 1. Add GTM Container to Website

Add the following code to your website's `<head>` section:

```html
<!-- Google Tag Manager -->
<script>
  (function (w, d, s, l, i) {
    w[l] = w[l] || [];
    w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var f = d.getElementsByTagName(s)[0],
      j = d.createElement(s),
      dl = l != "dataLayer" ? "&l=" + l : "";
    j.async = true;
    j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
    f.parentNode.insertBefore(j, f);
  })(window, document, "script", "dataLayer", "GTM-XXXXXXX");
</script>
<!-- End Google Tag Manager -->
```

Add this code immediately after the opening `<body>` tag:

```html
<!-- Google Tag Manager (noscript) -->
<noscript
  ><iframe
    src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
    height="0"
    width="0"
    style="display:none;visibility:hidden"
  ></iframe
></noscript>
<!-- End Google Tag Manager (noscript) -->
```

**Replace `GTM-XXXXXXX` with your actual GTM container ID.**

### 2. Add Tracking Script to Website

Add the `gtm-tracking.js` file to your website, loading it **after** the GTM container code and **after** Memberstack:

```html
<!-- Load after Memberstack -->
<script src="gtm-tracking.js"></script>
```

---

## 📊 GTM Configuration

### Step 1: Create Data Layer Variables

In GTM, create the following **Data Layer Variables**:

1. **user_status**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `user_status`

2. **page_path**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `page_path`

3. **page_title**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `page_title`

4. **form_name**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `form_name`

5. **page_type**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `page_type`

6. **portfolio**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `portfolio`

7. **residence_name**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `residence_name`

8. **service_type**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `service_type`

9. **destination_url**

   - Variable Type: Data Layer Variable
   - Data Layer Variable Name: `destination_url`

10. **location**
    - Variable Type: Data Layer Variable
    - Data Layer Variable Name: `location`

### Step 2: Create Custom Event Triggers

Create a **Custom Event** trigger for each event:

#### Logged-Out User Events

1. **Trigger: Sign-Up Submit**

   - Trigger Type: Custom Event
   - Event Name: `sign_up_submit`

2. **Trigger: Sign-Up Page View**

   - Trigger Type: Custom Event
   - Event Name: `sign_up_page_view`

3. **Trigger: Request Submit**

   - Trigger Type: Custom Event
   - Event Name: `request_submit`

4. **Trigger: Email Click**

   - Trigger Type: Custom Event
   - Event Name: `click_email`

5. **Trigger: Phone Click**
   - Trigger Type: Custom Event
   - Event Name: `click_phone`

#### Logged-In User Events

6. **Trigger: Residence Request Submit**

   - Trigger Type: Custom Event
   - Event Name: `residence_request_submit`

7. **Trigger: Preferred Partners Click**

   - Trigger Type: Custom Event
   - Event Name: `click_preferred_partners`

8. **Trigger: Concierge Cruise Request**

   - Trigger Type: Custom Event
   - Event Name: `concierge_request_cruise`

9. **Trigger: Concierge Yacht Request**

   - Trigger Type: Custom Event
   - Event Name: `concierge_request_yacht`

10. **Trigger: Concierge Private Jet Request**

    - Trigger Type: Custom Event
    - Event Name: `concierge_request_private_jet`

11. **Trigger: Concierge Experience Request**

    - Trigger Type: Custom Event
    - Event Name: `concierge_request_experience`

12. **Trigger: Concierge On-Demand Request**

    - Trigger Type: Custom Event
    - Event Name: `concierge_request_on_demand`

13. **Trigger: WhatsApp Click**
    - Trigger Type: Custom Event
    - Event Name: `click_whatsapp_concierge`

### Step 3: Create Google Analytics 4 (GA4) Tags

For each event trigger, create a **GA4 Event Tag**:

#### Example: Sign-Up Submit Event

1. Create a new **GA4 Event** tag
2. Configuration:
   - **Tag Type**: Google Analytics: GA4 Event
   - **Configuration Tag**: Select your GA4 Configuration tag
   - **Event Name**: `sign_up_submit`
   - **Event Parameters**:
     - Parameter Name: `user_status` → Value: `{{user_status}}`
     - Parameter Name: `form_name` → Value: `{{form_name}}`
     - Parameter Name: `page_path` → Value: `{{page_path}}`
     - Parameter Name: `page_title` → Value: `{{page_title}}`
3. **Triggering**: Select the "Sign-Up Submit" trigger you created

Repeat this process for all events, mapping the appropriate parameters to each event.

---

## 🎯 Meta Pixel Setup

### Step 1: Create Meta Pixel Tag

1. In GTM, create a new **Custom HTML** tag
2. Add your Meta Pixel base code
3. Set trigger to **All Pages**

### Step 2: Create Conversion Events for Meta

Create **Custom HTML** tags for each conversion event:

#### Form Submission Conversion (Value: 200)

```html
<script>
  fbq("track", "Lead", {
    value: 200,
    currency: "USD",
    content_name: "Form Submission",
  });
</script>
```

- **Trigger**: Use the appropriate form submit triggers (sign_up_submit, request_submit, etc.)

#### Villa Form Submission Conversion (Value: 300)

```html
<script>
  fbq("track", "Lead", {
    value: 300,
    currency: "USD",
    content_name: "Villa Form Submission",
  });
</script>
```

- **Trigger**: residence_request_submit

#### Payment Authorized Conversion (Value: 5000)

```html
<script>
  fbq("track", "Purchase", {
    value: 5000,
    currency: "USD",
  });
</script>
```

- **Trigger**: Create a custom trigger for payment authorization events

### Step 3: Send PII (Personally Identifiable Information) to Meta

**⚠️ Important:** Only send PII if you have proper consent and privacy policies in place.

Create a **Custom HTML** tag that captures form data and sends it to Meta:

```html
<script>
  // Get form data from dataLayer or HubSpot
  var email = "{{dlv - hs-formData.submissionValues.email}}";
  var firstName = "{{dlv - hs-formData.submissionValues.firstname}}";
  var lastName = "{{dlv - hs-formData.submissionValues.lastname}}";
  var phone = "{{dlv - hs-formData.submissionValues.phone}}";

  // Send advanced matching data to Meta
  fbq("track", "Lead", {
    em: email,
    fn: firstName,
    ln: lastName,
    ph: phone,
  });
</script>
```

**Note:** You'll need to create Data Layer Variables for the HubSpot form data if you're using HubSpot forms.

### Step 4: Configure Consent Mode

Ensure Meta Pixel respects user consent by implementing Consent Mode:

1. In GTM, go to **Tags** → Select your Meta Pixel base tag
2. Under **Advanced Settings** → **Consent Settings**
3. Add consent requirements:
   - `ad_storage` - Required
   - `analytics_storage` - Required

---

## 🧪 Testing Your Implementation

### 1. Enable GTM Preview Mode

1. In GTM, click **Preview**
2. Enter your website URL
3. The Tag Assistant will open

### 2. Test Events

Use the built-in debug functions in the browser console:

```javascript
// View all dataLayer events
window.viewDataLayer();

// Test a specific event
window.testGTMTracking("sign_up_submit", { form_name: "sign_up" });

// Check current user status
// This is handled automatically by the script
```

### 3. Verify in GTM Preview Mode

- Navigate through your site
- Submit forms
- Click tracked links
- Check that events fire correctly in Tag Assistant

### 4. Verify in GA4 Real-Time Reports

1. Go to GA4 → **Reports** → **Realtime**
2. Trigger events on your site
3. Verify events appear in real-time

### 5. Verify in Meta Events Manager

1. Go to Meta Events Manager
2. Click **Test Events**
3. Enter your website URL
4. Trigger conversion events
5. Verify events appear in the test tool

---

## 📝 Event Reference

### Logged-Out User Events

| Event Name          | Trigger                   | Parameters                                                         |
| ------------------- | ------------------------- | ------------------------------------------------------------------ |
| `sign_up_submit`    | Sign-up form submission   | `form_name`, `user_status`, `page_path`, `page_title`              |
| `sign_up_page_view` | Sign-up page load         | `user_status`, `page_path`, `page_title`                           |
| `request_submit`    | Landing page request form | `form_name`, `page_type`, `user_status`, `page_path`, `page_title` |
| `click_email`       | Email link click          | `location`, `user_status`, `page_path`, `page_title`               |
| `click_phone`       | Phone link click          | `location`, `user_status`, `page_path`, `page_title`               |

### Logged-In User Events

| Event Name                      | Trigger                       | Parameters                                                              |
| ------------------------------- | ----------------------------- | ----------------------------------------------------------------------- |
| `residence_request_submit`      | Residence booking form        | `portfolio`, `residence_name`, `user_status`, `page_path`, `page_title` |
| `click_preferred_partners`      | Preferred partners link click | `destination_url`, `user_status`, `page_path`, `page_title`             |
| `concierge_request_cruise`      | Cruise form submission        | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_yacht`       | Yacht form submission         | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_private_jet` | Private jet form submission   | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_experience`  | Experience form submission    | `service_type`, `user_status`, `page_path`, `page_title`                |
| `concierge_request_on_demand`   | On-demand form submission     | `service_type`, `user_status`, `page_path`, `page_title`                |
| `click_whatsapp_concierge`      | WhatsApp link click           | `service_type`, `user_status`, `page_path`, `page_title`                |

---

## 🔧 Troubleshooting

### Events Not Firing

1. **Check console for errors**: Open browser console (F12) and look for JavaScript errors
2. **Verify GTM is loaded**: Type `window.dataLayer` in console - should return an array
3. **Check Memberstack is loaded**: Type `window.$memberstackDom` in console - should return an object
4. **Verify form selectors**: The script looks for specific form attributes. Check that your forms have the correct `name`, `data-name`, or `data-ms-form` attributes

### User Status Always Shows "logged_out"

1. **Check Memberstack initialization**: Ensure Memberstack script loads before `gtm-tracking.js`
2. **Wait for Memberstack to be ready**: The script waits for `$memberstackReady`, but if Memberstack fails to load, it will default to `logged_out`
3. **Check console logs**: Look for "User is logged_in" or "User is logged_out" messages

### Form Tracking Not Working

1. **Verify form attributes**: The script looks for forms using multiple selectors. Add explicit data attributes if needed:

   ```html
   <form name="Booking Form" data-form="residence"></form>
   ```

2. **Check form submission**: Some forms may redirect before the event can fire. Consider adding a small delay or using form success callbacks

3. **Test with debug function**:
   ```javascript
   window.testGTMTracking("residence_request_submit", {
     portfolio: "santori",
     residence_name: "Test Villa",
   });
   ```

### Meta Pixel Not Receiving Events

1. **Verify Meta Pixel is installed**: Check that the Meta Pixel base code is firing on all pages
2. **Check consent requirements**: Ensure user has provided necessary consent for ad tracking
3. **Use Meta Pixel Helper**: Install the Meta Pixel Helper Chrome extension to debug

---

## 📚 Additional Resources

- [GTM Documentation](https://support.google.com/tagmanager)
- [GA4 Event Tracking](https://support.google.com/analytics/answer/9322688)
- [Meta Pixel Setup](https://www.facebook.com/business/help/952192354843755)
- [Google Consent Mode](https://support.google.com/tagmanager/answer/10718549)

---

## ✅ Final Checklist

Before going live:

- [ ] GTM container installed on all pages
- [ ] `gtm-tracking.js` file added to website
- [ ] All Data Layer Variables created in GTM
- [ ] All Custom Event triggers created in GTM
- [ ] GA4 Event tags created and configured
- [ ] Meta Pixel installed and conversions configured
- [ ] PII data mapping configured (if applicable)
- [ ] Consent Mode implemented
- [ ] All events tested in Preview Mode
- [ ] Events verified in GA4 Real-Time
- [ ] Events verified in Meta Events Manager
- [ ] Documentation shared with team

---

## 🆘 Support

For questions or issues with this implementation, please contact your development team or GTM administrator.
