// Main JavaScript for Church Website

// Hamburger Menu Toggle
document.addEventListener('DOMContentLoaded', function() {
    // Create hamburger menu if it doesn't exist
    const navbar = document.querySelector('.navbar');
    const nav = document.querySelector('.navbar nav');
    
    if (navbar && !document.querySelector('.hamburger')) {
        const hamburger = document.createElement('div');
        hamburger.className = 'hamburger';
        hamburger.innerHTML = '<span></span><span></span><span></span>';
        navbar.insertBefore(hamburger, nav);
        
        hamburger.addEventListener('click', function() {
            nav.classList.toggle('active');
        });
    }

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                // Close mobile menu after clicking
                if (nav) {
                    nav.classList.remove('active');
                }
            }
        });
    });

    // Contact Form Handler
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            // Store message in localStorage
            const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
            messages.push({
                name: name,
                email: email,
                message: message,
                date: new Date().toISOString()
            });
            localStorage.setItem('contactMessages', JSON.stringify(messages));
            
            // Show success message
            alert('Thank you for your message! We will get back to you soon.');
            
            // Clear form
            contactForm.reset();
        });
    }

    // Profile Management (existing functionality)
    const profileForm = document.querySelector('.profile-form');
    if (profileForm) {
        displayProfiles();
    }
});

// Profile Functions (from existing code)
function saveProfile() {
    let username = document.getElementById('username').value;
    let dob = document.getElementById('dob').value;

    if (username && dob) {
        let age = calculateAge(dob);
        let profiles = JSON.parse(localStorage.getItem('profiles')) || {};
        let profileId = new Date().getTime();
        
        profiles[profileId] = { name: username, dob: dob, age: age };
        localStorage.setItem('profiles', JSON.stringify(profiles));
        
        document.getElementById('username').value = '';
        document.getElementById('dob').value = '';
        
        displayProfiles();
        showSuccessMessage(username);
        
        if (age >= 18) {
            showAdultMessage();
        }
    } else {
        alert("Please enter both your name and date of birth.");
    }
}

function calculateAge(dob) {
    let birthDate = new Date(dob);
    let currentDate = new Date();
    let age = currentDate.getFullYear() - birthDate.getFullYear();
    let month = currentDate.getMonth() - birthDate.getMonth();
    
    if (month < 0 || (month === 0 && currentDate.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

function displayProfiles() {
    let profiles = JSON.parse(localStorage.getItem('profiles')) || {};
    let profileList = document.getElementById('profile-info');
    
    if (!profileList) return;
    
    profileList.innerHTML = '';
    
    if (Object.keys(profiles).length === 0) {
        profileList.innerHTML = 'No profiles saved yet.';
    } else {
        for (let profileId in profiles) {
            let profile = profiles[profileId];
            let profileDiv = document.createElement('div');
            profileDiv.style.cssText = 'padding: 10px; margin: 10px 0; background-color: rgba(255,255,255,0.7); border-radius: 5px;';
            profileDiv.innerHTML = `<strong>Name:</strong> ${profile.name}, <strong>Age:</strong> ${profile.age} <button onclick="deleteProfile(${profileId})" style="margin-left: 10px; padding: 5px 10px; background-color: #e74c3c; color: white; border: none; border-radius: 3px; cursor: pointer;">Delete</button>`;
            profileList.appendChild(profileDiv);
        }
    }
}

function deleteProfile(profileId) {
    let profiles = JSON.parse(localStorage.getItem('profiles')) || {};
    delete profiles[profileId];
    localStorage.setItem('profiles', JSON.stringify(profiles));
    displayProfiles();
}

function showSuccessMessage(username) {
    let successMessage = document.getElementById('success-message');
    if (!successMessage) return;
    
    successMessage.innerHTML = `You have successfully stored your credentials, ${username}!`;
    successMessage.style.display = 'block';
    
    setTimeout(() => {
        successMessage.style.display = 'none';
    }, 3000);
}

function showAdultMessage() {
    let adultMessage = document.getElementById('adult-message');
    if (!adultMessage) return;
    
    adultMessage.innerHTML = "Hurray, you are an adult!";
    adultMessage.style.display = 'block';
    
    setTimeout(() => {
        adultMessage.style.display = 'none';
    }, 3000);
}
