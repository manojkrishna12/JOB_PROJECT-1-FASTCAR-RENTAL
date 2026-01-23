// Ensure the code runs only after the HTML document is fully loaded
document.addEventListener('DOMContentLoaded', function() {

  // --- 1. Get Form and Link Elements ---

  // Get the forms. Since they have no IDs, we select all forms within '.panel' 
  // and assume the first is 'signup' and the second is 'signin'.
  const forms = document.querySelectorAll('.panel form');
  const signupForm = forms[0];
  const signinForm = forms[1];

  const toSignInLink = document.getElementById('toSignIn');


  // --- 2. Scroll-to-Sign-In Functionality ---

  toSignInLink?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('signin')?.scrollIntoView({ behavior: 'smooth' });
  });


  // --- 3. Function to Handle Form Submission and Validation ---

  const handleFormSubmission = (form, isSignup) => {
    if (!form) return; // Exit if the form wasn't found

    form.addEventListener('submit', (e) => {
      e.preventDefault(); // Stop the form from submitting normally
      
      if (isSignup) {
        // Get input values for the SIGN UP form
        // We rely on the order of inputs: [text, email, password]
        const inputs = form.querySelectorAll('input');
        const fullNameInput = inputs[0]; 
        const emailInput = inputs[1]; 
        const passwordInput = inputs[2]; 

        const fullName = fullNameInput.value.trim();
        const password = passwordInput.value.trim();

        // 🔑 Client-Side Validation Logic
        if (fullName.length < 3) {
          alert('❌ Please enter your full name (at least 3 characters).');
          fullNameInput.focus();
          return;
        }
        
        if (password.length < 8) {
          alert('❌ Password must be at least 8 characters long.');
          passwordInput.focus();
          return;
        }

        // If validation passes (Successful Sign Up Simulation)
        console.log('Sign Up Data:', { fullName, email: emailInput.value });
        alert('✅ Account created successfully! (Data logged to console)');
        
      } else {
        // Logic for the SIGN IN form
        const emailInput = form.querySelector('input[type="email"]');
        console.log('Sign In Attempt:', { email: emailInput.value });
        alert('🚀 Attempting to sign in...');
      }
    });
  };

  // 4. Attach event handlers to both forms
  handleFormSubmission(signupForm, true); // true means it's the signup form
  handleFormSubmission(signinForm, false); // false means it's the signin form

});