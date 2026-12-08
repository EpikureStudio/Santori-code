// --------------------- CRITICAL FIX: Form Method POST --------------------- //
// This fixes "Passwords cannot be submitted" error caused by method="get"

(function() {
  console.log("🚨 CRITICAL: Fixing form method for password submission");
  
  function fixFormMethod() {
    // Find all signup forms
    const forms = document.querySelectorAll('form[data-ms-form="signup"]');
    console.log(`Found ${forms.length} signup form(s)`);
    
    forms.forEach((form, index) => {
      const currentMethod = form.method.toLowerCase();
      console.log(`Form ${index + 1} current method: ${currentMethod}`);
      
      if (currentMethod === 'get' || currentMethod === '') {
        // Change to POST - this is REQUIRED for password fields
        form.method = 'post';
        form.setAttribute('method', 'post');
        console.log(`✅ FIXED: Changed form ${index + 1} to POST method`);
        console.log(`   Reason: Browsers block passwords in GET requests`);
      } else {
        console.log(`✅ Form ${index + 1} already using POST`);
      }
    });
    
    // Also fix any other forms with password fields
    const formsWithPasswords = document.querySelectorAll('form:has(input[type="password"])');
    formsWithPasswords.forEach((form, index) => {
      if (!form.hasAttribute('data-ms-form')) {
        const currentMethod = form.method.toLowerCase();
        if (currentMethod === 'get' || currentMethod === '') {
          form.method = 'post';
          console.log(`✅ Fixed non-MS form ${index + 1} with passwords to POST`);
        }
      }
    });
    
    console.log("✅ Form method fix complete");
  }
  
  // Run immediately
  fixFormMethod();
  
  // Run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixFormMethod);
  }
  
  // Run after short delay (for dynamic forms)
  setTimeout(fixFormMethod, 100);
  setTimeout(fixFormMethod, 500);
  setTimeout(fixFormMethod, 1000);
  
  // Expose globally
  window.fixFormMethod = fixFormMethod;
  
  console.log("💡 Manual fix: window.fixFormMethod()");
})();
