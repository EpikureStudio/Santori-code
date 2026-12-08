# GTM Implementation Checklist

Use this checklist to track your Google Tag Manager implementation progress.

---

## 🏁 Pre-Implementation

- [ ] **GTM Account Created**

  - Created Google Tag Manager account at [tagmanager.google.com](https://tagmanager.google.com)
  - Container created for website
  - Container ID noted (GTM-XXXXXXX)

- [ ] **GA4 Property Created**

  - Google Analytics 4 property set up
  - Measurement ID noted (G-XXXXXXXXXX)
  - Data stream configured

- [ ] **Meta Pixel Created** (if using)

  - Meta Pixel created in Events Manager
  - Pixel ID noted
  - Conversions defined

- [ ] **Files Downloaded**
  - `gtm-tracking.js` file ready
  - Implementation guide reviewed
  - Test page available

---

## 📝 Website Code Installation

### GTM Container Code

- [ ] **GTM Head Code Added**

  - Added to `<head>` section of website
  - Container ID updated to your actual ID
  - Verified code is on all pages

- [ ] **GTM Body Code Added**

  - Added immediately after `<body>` tag
  - Container ID updated to your actual ID
  - Verified code is on all pages

- [ ] **Tracking Script Added**
  - `gtm-tracking.js` uploaded to website/server
  - Script linked in HTML (after Memberstack)
  - Verified script loads on all pages

### Verification

- [ ] **GTM Loading Check**

  - Opened website in browser
  - Opened console (F12)
  - Confirmed "GTM Tracking Script Loaded" message
  - Confirmed "GTM Tracking initialized successfully" message

- [ ] **DataLayer Check**
  - Typed `window.dataLayer` in console
  - Confirmed it returns an array
  - Confirmed it contains events

---

## 🔧 GTM Configuration

### Data Layer Variables

- [ ] **user_status** - Data Layer Variable created
- [ ] **page_path** - Data Layer Variable created
- [ ] **page_title** - Data Layer Variable created
- [ ] **form_name** - Data Layer Variable created
- [ ] **page_type** - Data Layer Variable created
- [ ] **portfolio** - Data Layer Variable created
- [ ] **residence_name** - Data Layer Variable created
- [ ] **service_type** - Data Layer Variable created
- [ ] **destination_url** - Data Layer Variable created
- [ ] **location** - Data Layer Variable created

### Custom Event Triggers

#### Logged-Out User Triggers

- [ ] **sign_up_submit** - Custom Event trigger created
- [ ] **sign_up_page_view** - Custom Event trigger created
- [ ] **request_submit** - Custom Event trigger created
- [ ] **click_email** - Custom Event trigger created
- [ ] **click_phone** - Custom Event trigger created

#### Logged-In User Triggers

- [ ] **residence_request_submit** - Custom Event trigger created
- [ ] **click_preferred_partners** - Custom Event trigger created
- [ ] **concierge_request_cruise** - Custom Event trigger created
- [ ] **concierge_request_yacht** - Custom Event trigger created
- [ ] **concierge_request_private_jet** - Custom Event trigger created
- [ ] **concierge_request_experience** - Custom Event trigger created
- [ ] **concierge_request_on_demand** - Custom Event trigger created
- [ ] **click_whatsapp_concierge** - Custom Event trigger created

### GA4 Configuration

- [ ] **GA4 Configuration Tag Created**
  - Tag Type: Google Analytics: GA4 Configuration
  - Measurement ID configured
  - Trigger: All Pages

### GA4 Event Tags

- [ ] **Sign-Up Submit** - GA4 Event tag created with parameters
- [ ] **Sign-Up Page View** - GA4 Event tag created with parameters
- [ ] **Request Submit** - GA4 Event tag created with parameters
- [ ] **Email Click** - GA4 Event tag created with parameters
- [ ] **Phone Click** - GA4 Event tag created with parameters
- [ ] **Residence Request Submit** - GA4 Event tag created with parameters
- [ ] **Preferred Partners Click** - GA4 Event tag created with parameters
- [ ] **Concierge Cruise** - GA4 Event tag created with parameters
- [ ] **Concierge Yacht** - GA4 Event tag created with parameters
- [ ] **Concierge Private Jet** - GA4 Event tag created with parameters
- [ ] **Concierge Experience** - GA4 Event tag created with parameters
- [ ] **Concierge On-Demand** - GA4 Event tag created with parameters
- [ ] **WhatsApp Click** - GA4 Event tag created with parameters

---

## 🎯 Meta Pixel Configuration (Optional)

### Meta Pixel Base Code

- [ ] **Meta Pixel Tag Created**
  - Tag Type: Custom HTML
  - Meta Pixel base code added
  - Trigger: All Pages
  - Pixel ID configured

### Meta Conversion Events

- [ ] **Form Submission Conversion** (Value: 200)

  - Tag created for Lead event
  - Value configured: 200 USD
  - Triggers: form submission events

- [ ] **Villa Form Submission** (Value: 300)

  - Tag created for Lead event
  - Value configured: 300 USD
  - Trigger: residence_request_submit

- [ ] **Payment Authorized** (Value: 5000)
  - Tag created for Purchase event
  - Value configured: 5000 USD
  - Trigger: payment authorization event

### Meta PII Configuration (Optional)

- [ ] **HubSpot Form Data Variables Created**

  - Email variable created
  - First name variable created
  - Last name variable created
  - Phone variable created

- [ ] **Meta Advanced Matching Tag Created**
  - Tag sends PII to Meta
  - Triggers on form submissions
  - Privacy policy updated

### Meta Consent Mode

- [ ] **Consent Requirements Set**
  - `ad_storage` requirement added
  - `analytics_storage` requirement added
  - Consent banner implemented

---

## 🧪 Testing Phase

### GTM Preview Mode Testing

- [ ] **Preview Mode Enabled**

  - Clicked "Preview" in GTM workspace
  - Connected to website
  - Tag Assistant opened

- [ ] **Base Tracking Verified**
  - Page view events firing
  - GA4 Configuration tag firing
  - User status being captured

### Event Testing - Logged Out

- [ ] **Sign-Up Form Submission**

  - Submitted sign-up form
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

- [ ] **Sign-Up Page View**

  - Visited sign-up page
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

- [ ] **Request Form Submission**

  - Submitted request form on landing page
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

- [ ] **Email Link Click**

  - Clicked email link in footer
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

- [ ] **Phone Link Click**
  - Clicked phone link in footer
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

### Event Testing - Logged In

- [ ] **Residence Request Submission**

  - Logged in as member
  - Submitted residence booking form
  - Event fired in Tag Assistant
  - Residence name captured
  - GA4 tag fired

- [ ] **Preferred Partners Click**

  - Clicked preferred partners link
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

- [ ] **Concierge Cruise Request**

  - Submitted cruise request form
  - Event fired with correct service_type
  - GA4 tag fired

- [ ] **Concierge Yacht Request**

  - Submitted yacht request form
  - Event fired with correct service_type
  - GA4 tag fired

- [ ] **Concierge Private Jet Request**

  - Submitted private jet request form
  - Event fired with correct service_type
  - GA4 tag fired

- [ ] **Concierge Experience Request**

  - Submitted experience request form
  - Event fired with correct service_type
  - GA4 tag fired

- [ ] **Concierge On-Demand Request**

  - Submitted on-demand request form
  - Event fired with correct service_type
  - GA4 tag fired

- [ ] **WhatsApp Click**
  - Clicked WhatsApp link
  - Event fired in Tag Assistant
  - Parameters captured correctly
  - GA4 tag fired

### GA4 Verification

- [ ] **Real-Time Reports Checked**

  - Opened GA4 Real-Time reports
  - Triggered test events
  - Events appeared in real-time
  - Event parameters visible

- [ ] **DebugView Checked** (Recommended)
  - Enabled debug mode in browser
  - Events visible in DebugView
  - Event parameters correct
  - User properties captured

### Meta Pixel Verification (if configured)

- [ ] **Test Events Tool Used**

  - Opened Meta Events Manager
  - Used Test Events tool
  - Triggered conversion events
  - Events appeared in test tool

- [ ] **Conversion Events Verified**
  - Form submission conversion tracked
  - Villa form conversion tracked
  - Payment conversion tracked (if applicable)

### Browser Console Testing

- [ ] **Debug Functions Tested**

  ```javascript
  // Tested in console:
  window.viewDataLayer();
  window.testGTMTracking("sign_up_submit", { form_name: "sign_up" });
  ```

- [ ] **Console Logs Reviewed**
  - No JavaScript errors
  - Tracking initialization messages visible
  - Event firing messages visible

---

## 📊 Analytics Verification

### GA4 Setup

- [ ] **Events Appear in GA4**

  - Waited 24-48 hours
  - Checked GA4 Events report
  - All custom events visible
  - Event counts seem accurate

- [ ] **Event Parameters Configured**

  - Custom dimensions created (if needed)
  - Event parameters mapped to dimensions
  - Parameters visible in reports

- [ ] **Conversions Marked**
  - Key events marked as conversions
  - Conversion events appear in reports

### Meta Events Manager (if configured)

- [ ] **Events Receiving Data**

  - Checked Events Manager
  - Events receiving data
  - Event counts seem accurate

- [ ] **Conversions Active**
  - Conversion events active
  - Conversions appear in Ads Manager

---

## 🚀 Go Live

### Final Checks

- [ ] **All Tags Published**

  - Reviewed all changes in GTM
  - Created version with descriptive name
  - Published container
  - Published successfully

- [ ] **Cache Cleared**

  - Cleared website cache
  - Cleared browser cache
  - Tested on fresh incognito window

- [ ] **Multiple Browsers Tested**

  - Chrome tested
  - Safari tested
  - Firefox tested
  - Mobile browsers tested

- [ ] **Multiple Devices Tested**
  - Desktop tested
  - Tablet tested
  - Mobile tested

### Documentation

- [ ] **Team Training Completed**

  - Team members trained on GTM
  - Debug functions explained
  - Common issues documented

- [ ] **Custom Modifications Documented**

  - Any customizations to `gtm-tracking.js` noted
  - Custom form selectors documented
  - Additional events documented

- [ ] **Monitoring Set Up**
  - GA4 alerts configured
  - Regular reporting schedule set
  - Key metrics dashboard created

### Compliance

- [ ] **Privacy Policy Updated**

  - Tracking mentioned in privacy policy
  - Cookie policy updated
  - GDPR compliance verified

- [ ] **Consent Banner Implemented**

  - Cookie/consent banner live
  - Consent mode configured
  - Tracking respects user choices

- [ ] **Data Retention Configured**
  - GA4 data retention set
  - Meta data retention reviewed
  - Compliance requirements met

---

## 📝 Post-Launch

### Week 1

- [ ] **Daily Monitoring**

  - Checked GA4 Real-Time daily
  - Verified event volumes normal
  - No errors reported

- [ ] **Data Quality Check**
  - Event parameters correct
  - User status distribution reasonable
  - No duplicate events

### Month 1

- [ ] **Monthly Report Created**

  - Key metrics compiled
  - Event volumes reviewed
  - Insights shared with team

- [ ] **Optimization Opportunities Identified**
  - Low-performing events noted
  - Additional tracking needs identified
  - Refinements planned

---

## ✅ Completion

- [ ] **All Items Checked**
- [ ] **Tracking Working Correctly**
- [ ] **Team Trained**
- [ ] **Documentation Complete**
- [ ] **Monitoring Active**

---

**Implementation Date:** ******\_\_\_******

**Completed By:** ******\_\_\_******

**GTM Container ID:** GTM-******\_\_\_******

**GA4 Measurement ID:** G-******\_\_\_******

**Meta Pixel ID (if applicable):** ******\_\_\_******

---

## 📞 Support Contacts

**GTM Administrator:** ******\_\_\_******

**Analytics Lead:** ******\_\_\_******

**Development Team:** ******\_\_\_******

**Marketing Team:** ******\_\_\_******

---

**Notes:**

---

---

---

---
