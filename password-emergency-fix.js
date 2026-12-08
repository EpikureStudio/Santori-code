// --------------------- Force Clear Cache & Password Fix --------------------- //
// This script MUST run before any other form validation scripts

(function() {
  console.log("🚀 Emergency password fix - running immediately");
  
  // Function to fix password validation
  function forceFixPasswordFields() {
    console.log("🔧 Forcing password field fixes...");
    
    // Find all password fields
    const passwordFields = document.querySelectorAll('input[type="password"]');
    console.log(`Found ${passwordFields.length} password field(s)`);
    
    passwordFields.forEach((field, index) => {
      console.log(`Checking password field ${index + 1}:`, field.id);
      
      // Get current pattern
      const currentPattern = field.getAttribute('pattern');
      console.log(`  Current pattern:`, currentPattern);
      
      // Set correct pattern (just to be sure)
      const correctPattern = '(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z]).{8,}';
      field.setAttribute('pattern', correctPattern);
      
      // Remove any conflicting validation attributes
      field.removeAttribute('data-validate');
      field.removeAttribute('data-password-check');
      
      // Set helpful title
      field.setAttribute('title', 'Password must be at least 8 characters with at least one number, one lowercase and one uppercase letter');
      
      // Make sure it's not disabled
      field.disabled = false;
      field.readOnly = false;
      
      // Remove any custom validity
      field.setCustomValidity('');
      
      console.log(`  ✅ Fixed password field ${index + 1}`);
    });
    
    // Override any form validation that might be blocking passwords
    const signupForms = document.querySelectorAll('form[data-ms-form="signup"]');
    signupForms.forEach((form, index) => {
      console.log(`Setting up form ${index + 1} password bypass`);
      
      // Intercept validation
      form.addEventListener('invalid', function(e) {
        if (e.target.type === 'password') {
          console.log('Password field invalid event - allowing submission');
          e.target.setCustomValidity('');
        }
      }, true);
      
      // Before submit, clear all password field custom validity
      form.addEventListener('submit', function(e) {
        console.log('Form submitting - clearing password validity');
        const pwdFields = form.querySelectorAll('input[type="password"]');
        pwdFields.forEach(field => {
          field.setCustomValidity('');
          console.log(`Cleared validity for ${field.id}`);
        });
      }, true);
    });
    
    console.log("✅ Password fields fixed and validation overridden");
  }
  
  // Run immediately
  forceFixPasswordFields();
  
  // Run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', forceFixPasswordFields);
  }
  
  // Run after 500ms (catch late-loading scripts)
  setTimeout(forceFixPasswordFields, 500);
  
  // Run after 2 seconds (catch multi-step form initialization)
  setTimeout(forceFixPasswordFields, 2000);
  
  // Expose for manual testing
  window.forceFixPasswordFields = forceFixPasswordFields;
  
  console.log("💡 Manual fix: window.forceFixPasswordFields()");
})();
