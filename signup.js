// --------------------- Memberstack Signup Notifications --------------------- //
// This script detects new signups and sends email notifications
// It works by monitoring form submissions and checking if a member was created

// Helper function to log with persistence (survives redirects)
function persistentLog(message, data = null) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}`;
  console.log(logEntry, data || "");

  // Store in localStorage so we can check logs after redirect
  try {
    const logs = JSON.parse(
      localStorage.getItem("signupNotificationLogs") || "[]"
    );
    logs.push({ timestamp, message, data });
    // Keep only last 20 logs
    if (logs.length > 20) logs.shift();
    localStorage.setItem("signupNotificationLogs", JSON.stringify(logs));
  } catch (e) {
    console.error("Failed to store log:", e);
  }
}

// Function to check and display stored logs (for debugging)
function checkSignupLogs() {
  try {
    const logs = JSON.parse(
      localStorage.getItem("signupNotificationLogs") || "[]"
    );
    if (logs.length > 0) {
      console.log("📋 Signup Notification Logs:");
      logs.forEach((log) => {
        console.log(`[${log.timestamp}] ${log.message}`, log.data || "");
      });
    } else {
      console.log("No signup logs found");
    }
  } catch (e) {
    console.error("Failed to retrieve logs:", e);
  }
}

// Display any existing logs
checkSignupLogs();

// Track if we've already sent a notification for this session
let notificationSent = false;

// Function to send notification email via webhook
async function sendSignupNotification(memberData) {
  if (notificationSent) {
    persistentLog("⚠️ Notification already sent in this session, skipping");
    return { success: false, error: "Already sent" };
  }

  persistentLog("Sending signup notification...", memberData);

  try {
    // Option 1: Send to a Make.com or Zapier webhook
    // Replace with your actual webhook URL
    const WEBHOOK_URL = "https://hook.eu2.make.com/YOUR_WEBHOOK_ID";

    // For now, we'll just log the data since webhook isn't configured
    // Uncomment the fetch call when you have a webhook URL

    /*
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'member_signup',
        member: memberData,
        timestamp: new Date().toISOString(),
        site: 'Santori Club'
      })
    });
    
    if (!response.ok) {
      throw new Error(`Webhook returned ${response.status}`);
    }
    */

    // Option 2: Submit to a hidden Webflow form (if you've created one)
    const result = await submitToHiddenForm(memberData);

    notificationSent = true;
    persistentLog("✅ Signup notification sent successfully");

    // Store in localStorage that we sent notification for this member
    try {
      localStorage.setItem("lastNotifiedMemberId", memberData.memberId);
    } catch (e) {
      persistentLog("Could not store member ID:", e.message);
    }

    return { success: true };
  } catch (error) {
    persistentLog("❌ Error sending notification", {
      error: error.message,
      stack: error.stack,
    });
    return { success: false, error: error.message };
  }
}

// Submit to a hidden Webflow form for email notifications
async function submitToHiddenForm(memberData) {
  try {
    persistentLog("Looking for hidden notification form...");

    // Look for a hidden form with data-signup-notification attribute OR name="signups"
    let hiddenForm = document.querySelector("[data-signup-notification]");

    // Fallback: look for form with name="signups"
    if (!hiddenForm) {
      hiddenForm = document.querySelector('form[name="signups"]');
      if (hiddenForm) {
        persistentLog("✅ Found notification form by name: signups");
      }
    }

    if (!hiddenForm) {
      persistentLog("⚠️ No hidden notification form found");
      persistentLog(
        "💡 Add a form in Webflow with attribute: data-signup-notification or name: signups"
      );
      return { success: false, error: "No hidden form" };
    }

    persistentLog("✅ Found hidden form, submitting...");

    // Try to populate any input fields in the form
    const inputs = hiddenForm.querySelectorAll(
      'input[type="text"], input[type="email"], input[name], textarea'
    );
    persistentLog(`Found ${inputs.length} input field(s) in the form`);

    // Fill the first field with member info if it exists
    if (inputs.length > 0) {
      inputs[0].value =
        memberData.fullName || memberData.email || "New Member Signup";
      persistentLog("Populated first field with:", inputs[0].value);
    }

    // Fill the second field if it exists
    if (inputs.length > 1) {
      inputs[1].value =
        memberData.email || memberData.phone || new Date().toLocaleString();
      persistentLog("Populated second field with:", inputs[1].value);
    }

    // Try to find and click the submit button
    const submitButton = hiddenForm.querySelector(
      'button[type="submit"], input[type="submit"], button'
    );

    if (submitButton) {
      persistentLog("Found submit button, clicking it...");

      // Use setTimeout to ensure the form is ready
      setTimeout(() => {
        try {
          submitButton.click();
          persistentLog("✅ Submit button clicked!");
        } catch (err) {
          persistentLog("Error clicking button:", err.message);
        }
      }, 100);

      return { success: true };
    } else {
      // Fallback: Try programmatic submit
      persistentLog("No submit button found, trying form.submit()...");

      try {
        hiddenForm.submit();
        persistentLog("✅ Form submitted programmatically!");
        return { success: true };
      } catch (err) {
        persistentLog("❌ Form submission failed:", err.message);
        return { success: false, error: err.message };
      }
    }
  } catch (error) {
    persistentLog("❌ Error submitting hidden form", {
      error: error.message,
    });
    return { success: false, error: error.message };
  }
}

// Monitor for successful signups by polling the Memberstack API
async function checkForNewSignup() {
  try {
    // Wait for Memberstack to be ready
    await window.$memberstackReady;
    const memberstack = window.$memberstackDom;

    if (!memberstack) {
      persistentLog("Memberstack not available");
      return;
    }

    // Get current member
    const memberData = await memberstack.getCurrentMember();
    const member = memberData?.data;

    if (member && member.id) {
      // Check if this is a new signup (we haven't notified about this member yet)
      const lastNotifiedId = localStorage.getItem("lastNotifiedMemberId");

      if (lastNotifiedId !== member.id) {
        persistentLog("🎉 New member detected!", { memberId: member.id });

        // Extract member information
        const memberInfo = {
          firstName:
            member.customFields?.["first-name"] ||
            member.customFields?.firstName ||
            "",
          lastName:
            member.customFields?.["last-name"] ||
            member.customFields?.lastName ||
            "",
          fullName: "",
          email: member.auth?.email || member.email || "",
          phone:
            member.customFields?.["phone-number"] ||
            member.customFields?.phoneNumber ||
            member.customFields?.phone ||
            "",
          country: member.customFields?.country || "",
          membershipPlan:
            member.planConnections?.[0]?.planId ||
            member.planConnections?.[0]?.name ||
            "No plan selected",
          memberId: member.id || "",
          signupDate: new Date().toLocaleString("en-US", {
            dateStyle: "full",
            timeStyle: "short",
          }),
        };

        // Build full name
        memberInfo.fullName =
          `${memberInfo.firstName} ${memberInfo.lastName}`.trim() ||
          memberInfo.email;

        persistentLog("Member info extracted", memberInfo);

        // Send notification
        await sendSignupNotification(memberInfo);
      }
    }
  } catch (error) {
    persistentLog("Error checking for new signup:", error.message);
  }
}

// Helper function to fix form method (prevents "passwords cannot be submitted" error)
function fixFormMethod() {
  const forms = document.querySelectorAll('form[data-ms-form="signup"]');
  let fixedCount = 0;
  
  forms.forEach((form, index) => {
    const currentMethod = form.method.toLowerCase();
    
    if (currentMethod === 'get' || currentMethod === '') {
      // CRITICAL: Change to POST - browsers block passwords in GET requests
      form.method = 'post';
      form.setAttribute('method', 'post');
      persistentLog(`✅ FIXED: Changed form ${index + 1} method from "${currentMethod}" to "post"`);
      persistentLog("   Reason: Browsers block password submission with GET method");
      fixedCount++;
    }
  });
  
  if (fixedCount === 0 && forms.length > 0) {
    persistentLog("✅ Form method already correct (POST)");
  }
  
  return fixedCount;
}

// RUN FORM FIX IMMEDIATELY (before DOMContentLoaded)
// This is critical to fix "Passwords cannot be submitted" error
if (window.location.pathname.includes("/signup")) {
  // Try to fix forms immediately if they already exist
  if (document.readyState !== 'loading') {
    fixFormMethod();
  }
  
  // Also run after short delays to catch dynamically loaded forms
  setTimeout(fixFormMethod, 100);
  setTimeout(fixFormMethod, 500);
  setTimeout(fixFormMethod, 1000);
}

// Main initialization
document.addEventListener("DOMContentLoaded", async function () {
  persistentLog("Signup notification handler loaded");

  // Only run on signup page
  if (!window.location.pathname.includes("/signup")) {
    persistentLog("Not on signup page, exiting");
    return;
  }

  try {
    // CRITICAL FIX: Ensure forms use POST method (fixes "passwords cannot be submitted")
    // Run this early before any form validation
    fixFormMethod();
    
    // Wait for Memberstack to be ready
    await window.$memberstackReady;
    persistentLog("Memberstack ready");
    
    // Fix form method again after Memberstack loads (in case it modified the form)
    fixFormMethod();

    // Check immediately for a new signup (in case user just signed up and was redirected)
    await checkForNewSignup();

    // Monitor for form submissions
    const signupForms = document.querySelectorAll(
      'form[data-ms-form="signup"]'
    );
    persistentLog(`Found ${signupForms.length} signup form(s)`);

    // Check if this is a multi-step form
    const isMultiStepForm = document.querySelector('[ms-code-multi-step]') !== null;
    if (isMultiStepForm) {
      persistentLog("🔄 Multi-step form detected - using enhanced monitoring");
    }

    signupForms.forEach((form, index) => {
      persistentLog(`Monitoring signup form ${index + 1}`);

      form.addEventListener("submit", async function (e) {
        persistentLog("Signup form submitted - allowing form to proceed normally");

        // DO NOT prevent default or capture form data
        // Let multi-step.js and Memberstack handle the form submission
        // We'll just wait and check for the new member after a delay

        // Wait for Memberstack to process the signup (increased delay for multi-step forms)
        const waitTime = isMultiStepForm ? 4000 : 3000;
        setTimeout(async () => {
          persistentLog("Checking for new member after form submission...");
          await checkForNewSignup();
        }, waitTime);
      });
    });

    // Also set up a periodic check (every 3 seconds for 30 seconds after page load)
    // This catches signups even if form submission isn't intercepted
    let checkCount = 0;
    const maxChecks = 10;
    const checkInterval = setInterval(async () => {
      checkCount++;
      persistentLog(`Periodic signup check ${checkCount}/${maxChecks}`);

      await checkForNewSignup();

      if (checkCount >= maxChecks || notificationSent) {
        clearInterval(checkInterval);
        persistentLog("Stopped periodic checks");
      }
    }, 3000);

    persistentLog("✅ Signup monitoring initialized");
  } catch (error) {
    persistentLog("❌ Error initializing signup monitoring");
    persistentLog("Error message:", error.message);
    persistentLog("Error stack:", error.stack);
    console.error("Full error object:", error);
  }
});

// --------------------- Debug & Testing Functions --------------------- //

/**
 * Call this in the console to see all signup notification logs
 * Usage: window.checkSignupLogs()
 */
window.checkSignupLogs = checkSignupLogs;

/**
 * Clear all signup logs
 * Usage: window.clearSignupLogs()
 */
window.clearSignupLogs = function () {
  localStorage.removeItem("signupNotificationLogs");
  localStorage.removeItem("lastNotifiedMemberId");
  console.log("✅ Signup logs cleared");
};

/**
 * Test the notification system
 * Usage: window.testSignupNotification()
 */
window.testSignupNotification = async function () {
  const testData = {
    firstName: "Test",
    lastName: "User",
    fullName: "Test User",
    email: "test@example.com",
    phone: "+1234567890",
    country: "Test Country",
    membershipPlan: "test-plan",
    memberId: "test-" + Date.now(),
    signupDate: new Date().toLocaleString(),
  };

  console.log("🧪 Testing signup notification with data:", testData);
  notificationSent = false; // Reset flag for testing
  await sendSignupNotification(testData);
  console.log("✅ Test completed - check logs with window.checkSignupLogs()");
};

/**
 * Check for new signup now
 * Usage: window.checkSignupNow()
 */
window.checkSignupNow = async function () {
  console.log("🔍 Manually checking for new signup...");
  await checkForNewSignup();
  console.log("✅ Check complete - check logs with window.checkSignupLogs()");
};

/**
 * Fix form method to POST (fixes "passwords cannot be submitted" error)
 * Usage: window.fixFormMethod()
 */
window.fixFormMethod = function() {
  console.log("🔧 Manually fixing form method...");
  
  // Call the internal fixFormMethod function directly
  const forms = document.querySelectorAll('form[data-ms-form="signup"]');
  let fixedCount = 0;
  
  forms.forEach((form, index) => {
    const currentMethod = form.method.toLowerCase();
    
    if (currentMethod === 'get' || currentMethod === '') {
      // CRITICAL: Change to POST - browsers block passwords in GET requests
      form.method = 'post';
      form.setAttribute('method', 'post');
      console.log(`✅ FIXED: Changed form ${index + 1} method from "${currentMethod}" to "post"`);
      fixedCount++;
    }
  });
  
  if (fixedCount > 0) {
    console.log(`✅ Fixed ${fixedCount} form(s) - changed method to POST`);
    console.log("💡 Try submitting the form with a password now");
  } else {
    console.log("✅ Forms already using POST method");
  }
  
  return fixedCount;
};

// Log that debug functions are available
persistentLog(
  "Debug functions available: window.checkSignupLogs(), window.clearSignupLogs(), window.testSignupNotification(), window.checkSignupNow(), window.fixFormMethod()"
);

// --------------------- Multi-Step Form Navigation --------------------- //
// This runs INDEPENDENTLY of the signup monitoring system

persistentLog("📦 Multi-Step Form Navigation module loading...");

/**
 * Multi-Step Form Navigation with Validation
 * Allows users to navigate between form steps using arrow buttons
 * Only allows progression when all required fields are filled
 */

class MultiStepFormNavigator {
  constructor() {
    this.form = null;
    this.steps = [];
    this.currentStepIndex = 0;
    this.nextBtn = null;
    this.backBtn = null;
    this.submitBtn = null;
    this._lastStepValid = true; // Track if last validation was valid to avoid spam
    this._lastLoggedStep = -1; // Track which step we last logged field info for
    
    this.init();
  }
  
  init() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.setup());
    } else {
      this.setup();
    }
  }
  
  setup() {
    persistentLog("🔄 Initializing Multi-Step Form Navigator...");
    
    // Find the signup form
    this.form = document.querySelector('form[data-ms-form="signup"]');
    
    if (!this.form) {
      persistentLog("⚠️ No signup form found");
      return;
    }
    
    // Find all form steps
    this.steps = Array.from(this.form.querySelectorAll('.form-step, [data-form="step"]'));
    
    if (this.steps.length === 0) {
      persistentLog("⚠️ No form steps found");
      return;
    }
    
    persistentLog(`✅ Found ${this.steps.length} form steps`);
    
    // Find navigation buttons
    this.nextBtn = this.form.querySelector('[data-form="next-btn"]');
    this.backBtn = this.form.querySelector('[data-form="back-btn"]');
    this.submitBtn = this.form.querySelector('input[type="submit"], button[type="submit"]');
    
    if (!this.nextBtn || !this.backBtn) {
      persistentLog("⚠️ Navigation buttons not found");
      return;
    }
    
    // Hide all steps except the first one
    this.showStep(0);
    
    // Add event listeners
    this.attachEventListeners();
    
    persistentLog("✅ Multi-Step Form Navigator initialized");
  }
  
  attachEventListeners() {
    // Next button click
    this.nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.goToNextStep();
    });
    
    // Back button click
    this.backBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.goToPreviousStep();
    });
    
    // Validate on field change/input
    this.form.addEventListener('input', () => {
      this.validateCurrentStep();
    });
    
    // Validate on field change (for radio buttons and checkboxes)
    this.form.addEventListener('change', () => {
      this.validateCurrentStep();
    });
    
    // Initial validation
    this.validateCurrentStep();
    
    persistentLog("✅ Event listeners attached");
  }
  
  showStep(stepIndex) {
    // Hide all steps
    this.steps.forEach((step, index) => {
      if (index === stepIndex) {
        step.style.display = '';
        step.style.opacity = '1';
      } else {
        step.style.display = 'none';
      }
    });
    
    this.currentStepIndex = stepIndex;
    
    // Update button visibility
    this.updateButtonVisibility();
    
    // Validate the new step
    this.validateCurrentStep();
    
    persistentLog(`📍 Showing step ${stepIndex + 1} of ${this.steps.length}`);
  }
  
  updateButtonVisibility() {
    const isFirstStep = this.currentStepIndex === 0;
    const isLastStep = this.currentStepIndex === this.steps.length - 1;
    
    // Show/hide back button
    if (isFirstStep) {
      this.backBtn.style.display = 'none';
    } else {
      this.backBtn.style.display = '';
    }
    
    // Show/hide next button and submit button
    if (isLastStep) {
      this.nextBtn.style.display = 'none';
      if (this.submitBtn) {
        this.submitBtn.style.display = '';
      }
    } else {
      this.nextBtn.style.display = '';
      if (this.submitBtn) {
        this.submitBtn.style.display = 'none';
      }
    }
  }
  
  validateCurrentStep() {
    const currentStep = this.steps[this.currentStepIndex];
    const isValid = this.isStepValid(currentStep);
    
    // Enable/disable next button based on validation
    if (isValid) {
      this.enableButton(this.nextBtn);
      // Only log success once to reduce noise
      if (!this._lastStepValid) {
        persistentLog(`✅ Step ${this.currentStepIndex + 1} validation passed`);
        this._lastStepValid = true;
      }
    } else {
      this.disableButton(this.nextBtn);
      this._lastStepValid = false;
    }
    
    return isValid;
  }
  
  isStepValid(step) {
    // Get all required fields in this step
    const requiredFields = step.querySelectorAll('[required]');
    
    // Debug: Log which fields are being checked
    if (this._lastLoggedStep !== this.currentStepIndex) {
      const fieldInfo = Array.from(requiredFields).map(f => ({
        id: f.id || 'no-id',
        name: f.name || 'no-name',
        type: f.type,
        required: f.hasAttribute('required')
      }));
      persistentLog(`📋 Step ${this.currentStepIndex + 1} - Found ${requiredFields.length} REQUIRED field(s):`, fieldInfo);
      this._lastLoggedStep = this.currentStepIndex;
    }
    
    if (requiredFields.length === 0) {
      // No required fields, step is valid
      return true;
    }
    
    const invalidFields = [];
    
    // Check each required field
    for (let field of requiredFields) {
      if (!this.isFieldValid(field)) {
        invalidFields.push({
          name: field.name || field.id,
          type: field.type,
          id: field.id,
          hasValue: field.value ? true : false,
          valueLength: field.value ? field.value.length : 0
        });
      }
    }
    
    // Log validation failures for debugging
    if (invalidFields.length > 0 && this._lastStepValid !== false) {
      persistentLog(`⚠️ Step ${this.currentStepIndex + 1} has ${invalidFields.length} invalid REQUIRED field(s):`, invalidFields);
    }
    
    return invalidFields.length === 0;
  }
  
  isFieldValid(field) {
    const fieldType = field.type;
    const fieldName = field.name;
    const fieldId = field.id;
    
    // Handle radio buttons
    if (fieldType === 'radio') {
      // Check if any radio button with the same name is checked
      const radioGroup = this.form.querySelectorAll(`input[name="${fieldName}"]`);
      const isChecked = Array.from(radioGroup).some(radio => radio.checked);
      return isChecked;
    }
    
    // Handle checkboxes
    if (fieldType === 'checkbox') {
      return field.checked;
    }
    
    // Handle select elements
    if (field.tagName === 'SELECT') {
      return field.value !== '' && field.value !== null;
    }
    
    // Handle text inputs, email, tel, etc.
    const value = field.value.trim();
    
    // Empty check
    if (value === '') {
      return false;
    }
    
    // Email validation
    if (fieldType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value);
    }
    
    // Phone validation (basic check - should have some digits)
    if (fieldId === 'phone' || fieldName === 'phone') {
      return value.length >= 8;
    }
    
    // Password validation
    if (fieldType === 'password') {
      // Skip validation for confirm password field here (will be validated separately)
      if (fieldId === 'confirm-password' || field.getAttribute('ms-code-password') === 'confirm') {
        // This will be validated below
        const passwordField = this.form.querySelector('#psw');
        if (passwordField) {
          const matches = value === passwordField.value;
          
          // Visual feedback for password confirmation
          if (!matches && value.length > 0) {
            field.style.borderColor = '#ff6b6b';
          } else if (matches) {
            field.style.borderColor = '#51cf66';
          }
          
          return matches;
        }
      }
      
      // IGNORE the HTML pattern attribute - it's malformed
      // Use manual validation instead
      // Requirements: 8+ chars, has number, has uppercase, has lowercase
      const hasMinLength = value.length >= 8;
      const hasNumber = /\d/.test(value);
      const hasUpperCase = /[A-Z]/.test(value);
      const hasLowerCase = /[a-z]/.test(value);
      
      const isValid = hasMinLength && hasNumber && hasUpperCase && hasLowerCase;
      
      // Visual feedback for main password field
      if (fieldId === 'psw' && value.length > 0) {
        if (isValid) {
          field.style.borderColor = '#51cf66'; // Green when valid
        } else {
          field.style.borderColor = '#ff6b6b'; // Red when invalid
        }
      }
      
      return isValid;
    }
    
    return true;
  }
  
  goToNextStep() {
    // Validate current step first
    if (!this.validateCurrentStep()) {
      this.showValidationError();
      return;
    }
    
    if (this.currentStepIndex < this.steps.length - 1) {
      this.showStep(this.currentStepIndex + 1);
      
      // Scroll to top of form
      this.scrollToForm();
      
      persistentLog(`➡️ Moved to step ${this.currentStepIndex + 1}`);
    }
  }
  
  goToPreviousStep() {
    if (this.currentStepIndex > 0) {
      this.showStep(this.currentStepIndex - 1);
      
      // Scroll to top of form
      this.scrollToForm();
      
      persistentLog(`⬅️ Moved to step ${this.currentStepIndex + 1}`);
    }
  }
  
  enableButton(button) {
    if (!button) return;
    
    button.classList.remove('disabled');
    button.style.opacity = '1';
    button.style.pointerEvents = 'auto';
    button.style.cursor = 'pointer';
  }
  
  disableButton(button) {
    if (!button) return;
    
    button.classList.add('disabled');
    button.style.opacity = '0.4';
    button.style.pointerEvents = 'none';
    button.style.cursor = 'not-allowed';
  }
  
  showValidationError() {
    const currentStep = this.steps[this.currentStepIndex];
    const invalidFields = [];
    
    // Find all invalid fields
    const requiredFields = currentStep.querySelectorAll('[required]');
    requiredFields.forEach(field => {
      if (!this.isFieldValid(field)) {
        invalidFields.push(field);
        
        // Add visual indication
        field.style.borderColor = '#ff0000';
        field.style.borderWidth = '2px';
        
        // Remove red border after user starts typing
        const removeRedBorder = () => {
          field.style.borderColor = '';
          field.style.borderWidth = '';
          field.removeEventListener('input', removeRedBorder);
          field.removeEventListener('change', removeRedBorder);
        };
        
        field.addEventListener('input', removeRedBorder);
        field.addEventListener('change', removeRedBorder);
      }
    });
    
    // Scroll to first invalid field
    if (invalidFields.length > 0) {
      invalidFields[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      invalidFields[0].focus();
    }
    
    persistentLog(`⚠️ Validation failed: ${invalidFields.length} field(s) incomplete`);
  }
  
  scrollToForm() {
    // Scroll to the top of the form smoothly
    if (this.form) {
      const formRect = this.form.getBoundingClientRect();
      const absoluteTop = formRect.top + window.pageYOffset;
      const offset = 100; // Offset from top
      
      window.scrollTo({
        top: absoluteTop - offset,
        behavior: 'smooth'
      });
    }
  }
}

// Initialize the multi-step form navigator
let multiStepNavigator = null;
let navigatorInitialized = false; // Prevent multiple initializations

persistentLog("🚀 Starting Multi-Step Navigator initialization...");

function initializeNavigator() {
  if (navigatorInitialized) {
    persistentLog("⚠️ Navigator already initialized, skipping...");
    return;
  }
  
  try {
    persistentLog("✅ Creating navigator instance...");
    multiStepNavigator = new MultiStepFormNavigator();
    navigatorInitialized = true;
    window.multiStepNavigator = multiStepNavigator; // Export for debugging
  } catch (error) {
    persistentLog("❌ Error creating navigator:", error.message);
    console.error("Multi-Step Navigator Error:", error);
  }
}

try {
  // Initialize based on DOM state
  if (document.readyState === 'loading') {
    persistentLog("⏳ DOM still loading, waiting for DOMContentLoaded...");
    document.addEventListener('DOMContentLoaded', () => {
      persistentLog("✅ DOM loaded, initializing navigator...");
      initializeNavigator();
    });
  } else {
    persistentLog("✅ DOM already loaded, initializing navigator immediately...");
    initializeNavigator();
  }

  // Fallback: Also try after a delay to ensure form is ready
  setTimeout(() => {
    if (!navigatorInitialized) {
      persistentLog("⚠️ Navigator not initialized yet, retrying after 1.5s...");
      initializeNavigator();
    }
  }, 1500);

  persistentLog("✅ Multi-Step Form Navigation script loaded");
} catch (error) {
  persistentLog("❌ Error loading Multi-Step Navigator:", error.message);
  console.error("Multi-Step Navigator Error:", error);
}

// --------------------- Show/Hide Password Toggle --------------------- //
function initPasswordToggle() {
  persistentLog("🔄 Initializing password toggle functionality...");
  
  // Find all password toggle tabs containers
  const passwordToggles = document.querySelectorAll('.show-password-tabs');
  
  if (passwordToggles.length === 0) {
    persistentLog("⚠️ No password toggle buttons found");
    return;
  }
  
  passwordToggles.forEach((toggleContainer, index) => {
    // Find the password input associated with this toggle
    // The toggle is inside a .signup_input-wrap div alongside the password input
    const inputWrap = toggleContainer.closest('.signup_input-wrap');
    if (!inputWrap) {
      persistentLog(`⚠️ No input wrap found for toggle ${index}`);
      return;
    }
    
    const passwordInput = inputWrap.querySelector('input[type="password"]');
    if (!passwordInput) {
      persistentLog(`⚠️ No password input found for toggle ${index}`);
      return;
    }
    
    // Find both tab links (show/hide icons)
    const tabLinks = toggleContainer.querySelectorAll('.tab-link-tab-1');
    if (tabLinks.length < 2) {
      persistentLog(`⚠️ Not enough tab links found for toggle ${index}`);
      return;
    }
    
    const showTab = tabLinks[0]; // First tab = eye open (show password)
    const hideTab = tabLinks[1]; // Second tab = eye closed (hide password)
    
    // Add click handler to show password (eye open icon)
    showTab.addEventListener('click', (e) => {
      e.preventDefault();
      passwordInput.setAttribute('type', 'text');
      persistentLog(`👁️ Password ${index + 1} visible`);
    });
    
    // Add click handler to hide password (eye closed icon)
    hideTab.addEventListener('click', (e) => {
      e.preventDefault();
      passwordInput.setAttribute('type', 'password');
      persistentLog(`🔒 Password ${index + 1} hidden`);
    });
    
    persistentLog(`✅ Password toggle ${index + 1} initialized for input: ${passwordInput.id}`);
  });
  
  persistentLog(`✅ Password toggle initialized for ${passwordToggles.length} field(s)`);
}

// Initialize password toggle when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPasswordToggle);
} else {
  initPasswordToggle();
}

// trigger rebuild

// --------------------- Flatpickr Datepicker Initialization --------------------- //

function initFlatpickr() {
  persistentLog("🔄 Initializing Flatpickr date picker...");
  
  // Check if Flatpickr library is loaded
  if (typeof flatpickr === 'undefined') {
    persistentLog("⚠️ Flatpickr library not loaded");
    return;
  }
  
  // Find all date inputs with the data-toggle attribute
  const dateInputs = document.querySelectorAll('[data-toggle="datepicker"]');
  
  if (dateInputs.length === 0) {
    persistentLog("⚠️ No datepicker inputs found");
    return;
  }
  
  // Initialize Flatpickr on each input
  dateInputs.forEach((input, index) => {
    flatpickr(input, {
      dateFormat: "d/m/Y", // Format: dd/mm/yyyy (e.g., 25/12/2026)
      altInput: true, // Show user-friendly format
      altFormat: "d/m/Y", // Display format: "25/12/2026"
      allowInput: true, // Allow manual typing
      disableMobile: false, // Use Flatpickr on mobile instead of native picker
      
      // Optional: Set min/max dates
      // minDate: "today", // Can't select past dates
      // maxDate: new Date().fp_incr(365), // Max 1 year in future
      
      // Optional: Default to today
      // defaultDate: new Date(),
      
      onChange: function(selectedDates, dateStr, instance) {
        persistentLog(`📅 Date selected: ${dateStr}`);
        // Trigger validation when date changes
        if (window.multiStepNavigator) {
          window.multiStepNavigator.validateCurrentStep();
        }
      }
    });
    
    persistentLog(`✅ Flatpickr initialized for input ${index + 1}: ${input.id || input.name}`);
  });
  
  persistentLog(`✅ Flatpickr initialized for ${dateInputs.length} input(s)`);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFlatpickr);
} else {
  initFlatpickr();
}

// --------------------- Phone Input Initialization --------------------- //

    (function () {
  function initPhone() {
    var input = document.querySelector("#Phone-number");
    if (!input) return false;

    // évite double init si Webflow recharge des pages / interactions
    if (input.dataset.itiInit === "1") return true;

    if (!window.intlTelInput) {
      console.warn("intlTelInput lib not loaded");
      return false;
    }

    window.intlTelInput(input, {
      separateDialCode: true,
      nationalMode: false,
      initialCountry: "auto",
      autoPlaceholder: "polite",
      geoIpLookup: function (cb) {
        fetch("https://ipapi.co/json/")
          .then(function (r) { return r.json(); })
          .then(function (d) { cb((d && d.country_code) ? d.country_code.toLowerCase() : "us"); })
          .catch(function () { cb("us"); });
      }
    });

    input.dataset.itiInit = "1";
    console.log("✅ Phone input initialized with flags + dial code");
    return true;
  }

  // Webflow-safe init (après que Webflow ait fini)
  window.Webflow = window.Webflow || [];
  window.Webflow.push(function () {
    // 1er essai
    if (initPhone()) return;

    // retries (au cas où le form est injecté après)
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (initPhone() || tries >= 20) clearInterval(t);
    }, 250);
  });
})();

// --------------------- Nationality / Country Dropdown --------------------- //
// Converts the nationality field (data-ms-member=country) to a <select> dropdown

var COUNTRY_OPTIONS = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahrain", "Bangladesh", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cambodia", "Cameroon", "Canada", "Cape Verde", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominican Republic",
  "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Mauritania", "Mauritius", "Mexico", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

function initCountryDropdown() {
  var form = document.querySelector('form[data-ms-form="signup"]');
  if (!form) return false;

  var el = form.querySelector('[data-ms-member="country"]');
  if (!el) return false;

  var input = el.tagName === "INPUT" ? el : el.querySelector("input");
  if (!input && el.tagName !== "INPUT") return false;

  var target = input || el;
  var parent = target.parentNode;

  if (target.dataset.countryDropdownInit === "1") return true;

  var select = document.createElement("select");
  select.setAttribute("data-ms-member", "country");
  select.setAttribute("data-country-dropdown-init", "1");
  if (target.id) select.id = target.id;
  if (target.name) select.name = target.name;
  if (target.hasAttribute("required")) select.setAttribute("required", "");
  if (target.className) select.className = target.className;

  var placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Select country";
  placeholder.disabled = true;
  placeholder.selected = true;
  select.appendChild(placeholder);

  COUNTRY_OPTIONS.forEach(function (name) {
    var opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    select.appendChild(opt);
  });

  parent.replaceChild(select, target);

  persistentLog("Nationality/country field converted to dropdown");
  return true;
}

(function () {
  function run() {
    if (initCountryDropdown()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (initCountryDropdown() || tries >= 25) clearInterval(t);
    }, 200);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
  window.Webflow = window.Webflow || [];
  window.Webflow.push(run);
})();

// --------------------- Date Input Initialization --------------------- //

document.addEventListener("DOMContentLoaded", function () {
  const dateInput = document.getElementById("date");
  if (!dateInput) return;

  const today = new Date();
  const day = String(today.getDate()).padStart(2, '0');
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const year = today.getFullYear();
  const formattedDate = `${day}/${month}/${year}`; // DD/MM/YYYY format (e.g., 12/02/2026)

  dateInput.value = formattedDate;
});