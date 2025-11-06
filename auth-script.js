// Toggle between login and register forms
document.addEventListener('DOMContentLoaded', function() {
    const showRegisterBtn = document.getElementById('showRegister');
    const showLoginBtn = document.getElementById('showLogin');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginFormElement = document.getElementById('loginFormElement');
    const registerFormElement = document.getElementById('registerFormElement');

    // Show register form
    if (showRegisterBtn) {
        showRegisterBtn.addEventListener('click', function(e) {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        });
    }

    // Show login form
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', function(e) {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
        });
    }

    // Handle registration
    if (registerFormElement) {
        registerFormElement.addEventListener('submit', function(e) {
            e.preventDefault();

            const name = document.getElementById('registerName').value.trim();
            const email = document.getElementById('registerEmail').value.trim().toLowerCase();
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('registerConfirmPassword').value;
            const agreeTerms = document.getElementById('agreeTerms').checked;

            // Validation
            if (!name || !email || !password || !confirmPassword) {
                alert('Please fill in all fields!');
                return;
            }

            if (password.length < 6) {
                alert('Password must be at least 6 characters long!');
                return;
            }

            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }

            if (!agreeTerms) {
                alert('Please agree to the Terms & Conditions!');
                return;
            }

            // Check if user already exists
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const userExists = users.find(u => u.email.toLowerCase() === email);

            if (userExists) {
                alert('An account with this email already exists!');
                return;
            }

            // Create new user
            const newUser = {
                name: name,
                email: email,
                password: password,
                registeredDate: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            
            // Initialize community members if not exists
            if (!localStorage.getItem('communityMembers')) {
                localStorage.setItem('communityMembers', JSON.stringify([]));
            }
            
            console.log('=== REGISTRATION DEBUG ===');
            console.log('New User Registered:', newUser);
            console.log('All Users After Registration:', users);

            alert(`✅ Registration successful!

You can now login with:
Email: ${email}
Password: ${password}`);

            // Clear form and show login
            registerFormElement.reset();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
        });
    }

    // Handle login
    if (loginFormElement) {
        loginFormElement.addEventListener('submit', function(e) {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value.trim().toLowerCase();
            const password = document.getElementById('loginPassword').value;

            // Validation
            if (!email || !password) {
                alert('Please enter both email and password!');
                return;
            }

            // Check credentials
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            console.log('=== LOGIN DEBUG ===');
            console.log('Entered Email:', email);
            console.log('Entered Password:', password);
            console.log('All Users:', users);
            
            const user = users.find(u => u.email.toLowerCase() === email && u.password === password);
            console.log('Found User:', user);

            if (!user) {
                const emailExists = users.find(u => u.email.toLowerCase() === email);
                if (emailExists) {
                    alert('❌ Invalid password! Please try again.');
                } else {
                    alert('❌ Email not registered! Please create an account first.');
                }
                return;
            }

            // Successful login
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('currentUserEmail', user.email);
            
            // Initialize community members if not exists
            if (!localStorage.getItem('communityMembers')) {
                localStorage.setItem('communityMembers', JSON.stringify([]));
            }
            
            console.log('=== LOGIN SUCCESS DEBUG ===');
            console.log('Login Successful for:', user);
            console.log('Redirecting to index.html');

            alert(`✅ Welcome back, ${user.name}!`);

            // Redirect to main app
            window.location.href = 'index.html';
        });
    }

    // Forgot password handler
    const forgotPasswordLink = document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            const email = prompt('Enter your registered email address:');
            if (email) {
                const users = JSON.parse(localStorage.getItem('users') || '[]');
                const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
                
                if (user) {
                    alert(`Your password is: ${user.password}\n\n(In a real application, this would be sent to your email)`);
                } else {
                    alert('No account found with this email address!');
                }
            }
        });
    }
});
