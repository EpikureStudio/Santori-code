# GTM Tracking Architecture

## 📐 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         SANTORI CLUB WEBSITE                         │
│                                                                       │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐   │
│  │  Sign-Up   │  │  Booking   │  │ Concierge  │  │  Contact   │   │
│  │    Forms   │  │    Forms   │  │   Forms    │  │   Links    │   │
│  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘  └─────┬──────┘   │
│        │               │               │               │            │
└────────┼───────────────┼───────────────┼───────────────┼────────────┘
         │               │               │               │
         └───────────────┴───────────────┴───────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         gtm-tracking.js                              │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Event Detection Layer                                        │  │
│  │  • Form submission listeners                                  │  │
│  │  • Link click listeners                                       │  │
│  │  • Page view triggers                                         │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                 │                                    │
│                                 ▼                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  User Status Detection                                        │  │
│  │  • Memberstack integration                                    │  │
│  │  • Returns: "logged_in" or "logged_out"                      │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                 │                                    │
│                                 ▼                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Data Layer Push                                              │  │
│  │  • Event name                                                 │  │
│  │  • User status                                                │  │
│  │  • Page path & title                                          │  │
│  │  • Custom parameters                                          │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                                                                       │
└───────────────────────────────┬───────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    GOOGLE TAG MANAGER                                │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  dataLayer                                                    │  │
│  │  Receives: All events with parameters                        │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │                                        │
│                             ▼                                        │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Triggers (13 Custom Events)                                 │  │
│  │  • sign_up_submit                                            │  │
│  │  • residence_request_submit                                  │  │
│  │  • concierge_request_*                                       │  │
│  │  • click_*                                                   │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │                                        │
│                             ▼                                        │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Variables (10 Data Layer Variables)                         │  │
│  │  • user_status                                               │  │
│  │  • page_path / page_title                                    │  │
│  │  • form_name, service_type, etc.                            │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │                                        │
│                             ▼                                        │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Tags                                                         │  │
│  │  • GA4 Configuration Tag                                     │  │
│  │  • GA4 Event Tags (13)                                       │  │
│  │  • Meta Pixel Base Code                                      │  │
│  │  • Meta Conversion Tags (3)                                  │  │
│  └──────────────────────────┬───────────────────────────────────┘  │
│                             │                                        │
└─────────────────────────────┼────────────────────────────────────────┘
                              │
          ┌───────────────────┴───────────────────┐
          │                                       │
          ▼                                       ▼
┌──────────────────────┐              ┌──────────────────────┐
│  GOOGLE ANALYTICS 4  │              │     META PIXEL       │
│                      │              │                      │
│  ┌────────────────┐ │              │  ┌────────────────┐ │
│  │ Event Reports  │ │              │  │ Events Manager │ │
│  │ • All events   │ │              │  │ • Conversions  │ │
│  │ • Parameters   │ │              │  │ • Lead events  │ │
│  │ • User flows   │ │              │  │ • Purchase     │ │
│  └────────────────┘ │              │  └────────────────┘ │
│                      │              │                      │
│  ┌────────────────┐ │              │  ┌────────────────┐ │
│  │  Real-Time     │ │              │  │  Ad Targeting  │ │
│  │  • Live data   │ │              │  │ • Audiences    │ │
│  │  • Debug view  │ │              │  │ • Lookalikes   │ │
│  └────────────────┘ │              │  └────────────────┘ │
│                      │              │                      │
└──────────────────────┘              └──────────────────────┘
```

---

## 🔄 Data Flow Sequence

### 1. User Interaction

```
User Action → Form Submit / Link Click / Page View
```

### 2. Event Detection

```javascript
// gtm-tracking.js detects the interaction
form.addEventListener("submit", async function (e) {
  // Event detected
});
```

### 3. User Status Check

```javascript
// Check if user is logged in via Memberstack
const userStatus = await getUserStatus();
// Returns: "logged_in" or "logged_out"
```

### 4. Data Layer Push

```javascript
// Push event to GTM dataLayer
window.dataLayer.push({
  event: "sign_up_submit",
  user_status: "logged_out",
  page_path: "/signup",
  page_title: "Sign Up - Santori Club",
  form_name: "sign_up",
});
```

### 5. GTM Processing

```
dataLayer → Trigger Fires → Variables Collected → Tags Fire
```

### 6. Data Destination

```
GA4: Receives event with all parameters
Meta: Receives conversion event with value
```

---

## 📊 Event Flow Examples

### Example 1: Sign-Up Form Submission

```
┌─────────────────────────────────────────────────────────────┐
│ USER JOURNEY                                                 │
└─────────────────────────────────────────────────────────────┘
         │
    [1] User visits signup page
         │
         ▼
    ┌────────────────┐
    │ Event: sign_up_page_view
    │ user_status: logged_out
    │ page_path: /signup
    └────────────────┘
         │
    [2] User fills form and clicks submit
         │
         ▼
    ┌────────────────┐
    │ Event: sign_up_submit
    │ user_status: logged_out
    │ form_name: sign_up
    │ page_path: /signup
    └────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ GTM PROCESSING              │
    ├─────────────────────────────┤
    │ Trigger: sign_up_submit     │
    │ Variables: Collected        │
    │ Tags: 2 fire                │
    │   • GA4 Event               │
    │   • Meta Lead ($200)        │
    └─────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ ANALYTICS PLATFORMS         │
    ├─────────────────────────────┤
    │ GA4: Event recorded         │
    │ Meta: Conversion tracked    │
    └─────────────────────────────┘
```

### Example 2: Residence Booking (Logged In)

```
┌─────────────────────────────────────────────────────────────┐
│ USER JOURNEY (Logged-In Member)                             │
└─────────────────────────────────────────────────────────────┘
         │
    [1] Member visits villa page
         │
         ▼
    ┌────────────────┐
    │ Member data loaded
    │ user_status: logged_in
    └────────────────┘
         │
    [2] Member fills booking form
         │
         ▼
    ┌────────────────┐
    │ Residence name captured
    │ property: "Villa Serenity"
    └────────────────┘
         │
    [3] Member submits booking
         │
         ▼
    ┌────────────────┐
    │ Event: residence_request_submit
    │ user_status: logged_in
    │ portfolio: santori
    │ residence_name: Villa Serenity
    │ page_path: /villas/villa-serenity
    └────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ GTM PROCESSING              │
    ├─────────────────────────────┤
    │ Trigger: residence_request  │
    │ Variables: All collected    │
    │ Tags: 2 fire                │
    │   • GA4 Event               │
    │   • Meta Lead ($300)        │
    └─────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ ANALYTICS PLATFORMS         │
    ├─────────────────────────────┤
    │ GA4: Booking tracked        │
    │     user_status: logged_in  │
    │     residence: Villa...     │
    │ Meta: High-value conversion │
    │     value: $300             │
    └─────────────────────────────┘
```

---

## 🧩 Component Breakdown

### gtm-tracking.js Components

```javascript
┌─────────────────────────────────────────────────────┐
│ gtm-tracking.js (Main Tracking Script)              │
├─────────────────────────────────────────────────────┤
│                                                      │
│  [Helper Functions]                                  │
│  • getUserStatus()                                   │
│  • pushToDataLayer()                                 │
│  • pushEventWithUserStatus()                         │
│                                                      │
│  [Initialization]                                    │
│  • initializeUserStatus()                            │
│  • initializeGTMTracking()                           │
│                                                      │
│  [Event Trackers - Logged Out]                       │
│  • trackSignUpSubmit()                               │
│  • trackSignUpPageView()                             │
│  • trackRequestSubmit()                              │
│  • trackFooterContactClicks()                        │
│                                                      │
│  [Event Trackers - Logged In]                        │
│  • trackResidenceRequestSubmit()                     │
│  • trackPreferredPartnersClick()                     │
│  • trackConciergeRequests()                          │
│  • trackWhatsAppClick()                              │
│                                                      │
│  [Debug Functions]                                   │
│  • window.testGTMTracking()                          │
│  • window.viewDataLayer()                            │
│  • window.clearDataLayer()                           │
│                                                      │
└─────────────────────────────────────────────────────┘
```

### GTM Container Structure

```
┌─────────────────────────────────────────────────────┐
│ GTM Container                                        │
├─────────────────────────────────────────────────────┤
│                                                      │
│  [Variables] (10)                                    │
│  ├─ user_status                                     │
│  ├─ page_path                                       │
│  ├─ page_title                                      │
│  ├─ form_name                                       │
│  ├─ page_type                                       │
│  ├─ portfolio                                       │
│  ├─ residence_name                                  │
│  ├─ service_type                                    │
│  ├─ destination_url                                 │
│  └─ location                                        │
│                                                      │
│  [Triggers] (13)                                     │
│  ├─ sign_up_submit                                  │
│  ├─ sign_up_page_view                               │
│  ├─ request_submit                                  │
│  ├─ click_email                                     │
│  ├─ click_phone                                     │
│  ├─ residence_request_submit                        │
│  ├─ click_preferred_partners                        │
│  ├─ concierge_request_cruise                        │
│  ├─ concierge_request_yacht                         │
│  ├─ concierge_request_private_jet                   │
│  ├─ concierge_request_experience                    │
│  ├─ concierge_request_on_demand                     │
│  └─ click_whatsapp_concierge                        │
│                                                      │
│  [Tags] (17+)                                        │
│  ├─ GA4 Configuration (1)                           │
│  ├─ GA4 Events (13)                                 │
│  ├─ Meta Pixel Base (1)                             │
│  └─ Meta Conversions (3)                            │
│                                                      │
└─────────────────────────────────────────────────────┘
```

---

## 🔐 Security & Privacy Flow

```
┌─────────────────────────────────────────────────────┐
│ USER VISITS SITE                                     │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ CONSENT BANNER APPEARS                               │
│ User chooses: Accept or Decline                      │
└──────────────┬──────────────────────────────────────┘
               │
        ┌──────┴──────┐
        ▼             ▼
   [ACCEPT]      [DECLINE]
        │             │
        ▼             ▼
┌──────────────┐ ┌──────────────┐
│ Consent Mode │ │ Consent Mode │
│ GRANTED      │ │ DENIED       │
└──────┬───────┘ └──────┬───────┘
       │                │
       ▼                ▼
┌─────────────┐  ┌────────────────┐
│ Full        │  │ Limited        │
│ Tracking    │  │ Tracking       │
│ • GA4 ✓     │  │ • GA4 (anon) ✓ │
│ • Meta ✓    │  │ • Meta ✗       │
│ • Cookies ✓ │  │ • Cookies ✗    │
└─────────────┘  └────────────────┘
```

---

## 📈 Data Destination Flow

```
                    ┌─────────────────┐
                    │   GTM Tags      │
                    │   Fire          │
                    └────────┬────────┘
                             │
              ┌──────────────┴──────────────┐
              │                             │
              ▼                             ▼
┌──────────────────────────┐  ┌──────────────────────────┐
│   GOOGLE ANALYTICS 4     │  │      META PIXEL          │
├──────────────────────────┤  ├──────────────────────────┤
│                          │  │                          │
│ [Real-Time]              │  │ [Events Manager]         │
│ • Live event monitoring  │  │ • Real-time conversions  │
│ • DebugView             │  │ • Test Events tool       │
│                          │  │                          │
│ [Reports]                │  │ [Ads Manager]            │
│ • Event reports          │  │ • Campaign optimization  │
│ • User acquisition       │  │ • Audience targeting     │
│ • Engagement             │  │ • Conversion tracking    │
│ • Conversions            │  │                          │
│                          │  │ [Audiences]              │
│ [Analysis]               │  │ • Website visitors       │
│ • Explorations           │  │ • Conversion audiences   │
│ • Funnels                │  │ • Lookalike audiences    │
│ • Path analysis          │  │                          │
│ • Cohort analysis        │  │                          │
│                          │  │                          │
│ [Integrations]           │  │                          │
│ • BigQuery export        │  │                          │
│ • Looker Studio          │  │                          │
│ • Google Ads             │  │                          │
│                          │  │                          │
└──────────────────────────┘  └──────────────────────────┘
```

---

## 🧪 Testing Flow

```
┌─────────────────────────────────────────────────────┐
│ TESTING PHASE                                        │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ [1] LOCAL TESTING                                    │
│     gtm-test-page.html                               │
│     • Test all events                                │
│     • Verify parameters                              │
│     • Check console logs                             │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ [2] GTM PREVIEW MODE                                 │
│     • Enable Preview in GTM                          │
│     • Connect to live site                           │
│     • Tag Assistant opens                            │
│     • Verify triggers fire                           │
│     • Verify tags fire                               │
│     • Check variable values                          │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ [3] GA4 VERIFICATION                                 │
│     • Check Real-Time reports                        │
│     • Enable DebugView                               │
│     • Verify events appear                           │
│     • Check parameter values                         │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ [4] META VERIFICATION (if applicable)                │
│     • Open Test Events tool                          │
│     • Trigger test conversions                       │
│     • Verify events received                         │
│     • Check conversion values                        │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ [5] CROSS-BROWSER TESTING                            │
│     • Chrome                                         │
│     • Safari                                         │
│     • Firefox                                        │
│     • Mobile browsers                                │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│ ✅ READY FOR PRODUCTION                              │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 Implementation Phases

```
PHASE 1: SETUP (Days 1-2)
├─ Install GTM container
├─ Upload gtm-tracking.js
├─ Verify basic functionality
└─ ✓ Tracking script loads

PHASE 2: CONFIGURATION (Days 3-4)
├─ Create all variables
├─ Create all triggers
├─ Create all tags
└─ ✓ GTM fully configured

PHASE 3: TESTING (Day 5)
├─ Local testing
├─ Preview mode testing
├─ GA4 verification
├─ Meta verification
└─ ✓ All events working

PHASE 4: LAUNCH (Day 6)
├─ Publish GTM container
├─ Monitor in production
├─ Train team members
└─ ✓ Live and tracking

PHASE 5: OPTIMIZE (Week 2+)
├─ Review data quality
├─ Identify improvements
├─ Refine tracking
└─ ✓ Optimized system
```

---

## 📝 Version History

### v1.0.0 (December 17, 2024)

- Initial release
- 13 events tracked
- Memberstack integration
- GA4 + Meta Pixel support
- Complete documentation

---

**Architecture maintained by:** Development Team

**Last updated:** December 17, 2024
