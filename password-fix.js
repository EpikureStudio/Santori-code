// --------------------- Password Field Regex Fix --------------------- //
// This script fixes the invalid regex pattern in the password field
// that's preventing form submission

(function() {
  console.log("🔧 Password regex fix script loaded");
  
  // Function to fix password field regex
  function fixPasswordRegex() {
    // Find all password input fields
    const passwordFields = document.querySelectorAll('input[type="password"]');
    
    console.log(`Found ${passwordFields.length} password field(s)`);
    
    passwordFields.forEach((field, index) => {
      const currentPattern = field.getAttribute('pattern');
      
      if (currentPattern) {
        console.log(`Password field ${index + 1} current pattern:`, currentPattern);
        
        // Check if it's the broken pattern
        if (currentPattern.includes('(?=.*[0-9](?=.*[a-z])(?=.*[A-Z])')) {
          // Fix the pattern by adding the missing closing parenthesis
          const fixedPattern = '(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z]).{8,}';
          field.setAttribute('pattern', fixedPattern);
          console.log(`✅ Fixed password field ${index + 1} pattern to:`, fixedPattern);
          
          // Also update the title attribute for better user feedback
          field.setAttribute('title', 'Password must be at least 8 characters long and contain at least one number, one lowercase letter, and one uppercase letter');
        } else {
          console.log(`Password field ${index + 1} pattern looks OK`);
        }
      } else {
        console.log(`Password field ${index + 1} has no pattern attribute`);
      }
    });
  }
  
  // Run immediately if DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixPasswordRegex);
  } else {
    fixPasswordRegex();
  }
  
  // Also run after a short delay to catch dynamically loaded forms
  setTimeout(fixPasswordRegex, 1000);
  
  // Expose function globally for manual testing
  window.fixPasswordRegex = fixPasswordRegex;
  
  console.log("💡 Manual fix available: window.fixPasswordRegex()");
})();
