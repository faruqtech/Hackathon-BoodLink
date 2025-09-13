// script.js - Fixed Next button with real-time validation & debug logs

// Mock data for dashboard (unchanged)
const mockMatches = [
    { id: 1, type: 'Donor', blood: 'O+', location: 'New York', status: 'Available' },
    { id: 2, type: 'Request', blood: 'A+', location: 'Boston', status: 'Urgent' },
    { id: 3, type: 'Donor', blood: 'AB-', location: 'Los Angeles', status: 'Available' },
    { id: 4, type: 'Request', blood: 'B+', location: 'Chicago', status: 'Medium' }
];

// Function to handle simple form submissions (unchanged)
function handleFormSubmission(formId) {
    const form = document.getElementById(formId);
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = {};
            formData.forEach((value, key) => { data[key] = value });
            console.log('Form Submitted:', data);
            alert('Submission successful! (Logged to console)');
            form.reset();
        });
    }
}

// Load dashboard matches (unchanged)
function loadDashboard() {
    const grid = document.getElementById('matchesGrid');
    const searchInput = document.getElementById('searchInput');
    
    if (grid && searchInput) {
        function renderMatches(matches) {
            grid.innerHTML = '';
            matches.forEach(match => {
                const card = document.createElement('div');
                card.className = 'match-card';
                card.innerHTML = `
                    <h3>${match.type}: ${match.blood}</h3>
                    <p>Location: ${match.location}</p>
                    <p>Status: <span class="status ${match.status === 'Urgent' ? 'text-red' : 'text-green'}">${match.status}</span></p>
                    <button onclick="alert('Contacting ${match.type}...')">Contact</button>
                `;
                grid.appendChild(card);
            });
        }
        
        renderMatches(mockMatches);
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = mockMatches.filter(m => 
                m.blood.toLowerCase().includes(query) || m.location.toLowerCase().includes(query)
            );
            renderMatches(filtered);
        });
    }
}

// Load profile data (unchanged for now)
function loadProfile() {
    const nameSpan = document.getElementById('profileName');
    const bloodSpan = document.getElementById('profileBlood');
    const contactSpan = document.getElementById('profileContact');
    const statusSpan = document.getElementById('profileStatus');
    const historyList = document.getElementById('historyList');
    
    if (nameSpan && bloodSpan && contactSpan && statusSpan && historyList) {
        nameSpan.textContent = mockProfile.name;
        bloodSpan.textContent = mockProfile.bloodType;
        contactSpan.textContent = mockProfile.contact;
        statusSpan.textContent = mockProfile.status;
        historyList.innerHTML = mockProfile.history.map(item => `<li>${item}</li>`).join('');
    }
}

// Handle profile editing (unchanged)
function handleProfileEdit() {
    const editBtn = document.getElementById('editProfileBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const profileCard = document.getElementById('profileCard');
    const editForm = document.getElementById('editProfileForm');
    
    if (editBtn && cancelBtn && profileCard && editForm) {
        editBtn.addEventListener('click', () => {
            profileCard.classList.add('hidden');
            editForm.classList.remove('hidden');
        });
        
        cancelBtn.addEventListener('click', () => {
            editForm.classList.add('hidden');
            profileCard.classList.remove('hidden');
        });
        
        editForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const formData = new FormData(editForm);
            const updatedProfile = {
                name: formData.get('editName'),
                bloodType: formData.get('editBloodType'),
                contact: formData.get('editContact'),
                status: formData.get('editStatus')
            };
            console.log('Profile Updated:', updatedProfile);
            alert('Profile updated successfully! (Logged to console)');
            mockProfile.name = updatedProfile.name;
            mockProfile.bloodType = updatedProfile.bloodType;
            mockProfile.contact = updatedProfile.contact;
            mockProfile.status = updatedProfile.status;
            loadProfile();
            editForm.classList.add('hidden');
            profileCard.classList.remove('hidden');
        });
    }
}

// Handle multi-step donor form - FIXED: Real-time validation, debug logs, focus on errors
function handleDonorForm() {
    console.log('handleDonorForm initialized'); // Debug log
    const form = document.getElementById('donorForm');
    const steps = document.querySelectorAll('.form-step');
    const progressSteps = document.querySelectorAll('.progress-step');
    const nextButtons = document.querySelectorAll('[id^="nextStep"]');
    const prevButtons = document.querySelectorAll('[id^="prevStep"]');
    let currentStep = 1;
    
    // Real-time validation function (call on input/change)
    function validateField(fieldId, errorId, validatorFn, errorMsg) {
        const field = document.getElementById(fieldId);
        const errorEl = document.getElementById(errorId);
        if (field && errorEl) {
            field.addEventListener('input', () => {
                const isValid = validatorFn(field.value);
                errorEl.style.display = isValid ? 'none' : 'block';
                errorEl.textContent = isValid ? '' : errorMsg;
            });
            field.addEventListener('change', () => {
                const isValid = validatorFn(field.value);
                errorEl.style.display = isValid ? 'none' : 'block';
                errorEl.textContent = isValid ? '' : errorMsg;
            });
        }
    }
    
    // Setup real-time validation for Step 1
    validateField('name', 'nameError', (val) => val.trim().length > 0, 'Please enter your full name');
    validateField('bloodType', 'nameError', (val) => val !== '', 'Please select a blood type'); // Reuse error for simplicity
    validateField('age', 'ageError', (val) => val >= 18 && val <= 65, 'Age must be between 18 and 65');
    validateField('countryCode', 'contactError', (val) => val !== '', 'Please select a country code');
    validateField('phoneNumber', 'contactError', (val) => /^\d{8,12}$/.test(val), 'Please enter a valid phone number (8-12 digits)');
    validateField('location', 'locationError', (val) => val.trim().length > 0 && /^[a-zA-Z\s-]+$/.test(val.trim()), 'Please enter a valid city name');
    validateField('donationFrequency', 'frequencyError', (val) => val !== '', 'Please select donation frequency');
    
    function updateStep(step) {
        console.log(`Updating to step ${step}`); // Debug
        steps.forEach(s => s.classList.add('hidden'));
        steps[step - 1].classList.remove('hidden');
        progressSteps.forEach(p => {
            p.classList.remove('active', 'completed');
            if (parseInt(p.dataset.step) === step) {
                p.classList.add('active');
            } else if (parseInt(p.dataset.step) < step) {
                p.classList.add('completed');
            }
        });
        currentStep = step;
    }
    
    function validateStep(step) {
        console.log(`Validating step ${step}`); // Debug
        if (step === 1) {
            const requiredFields = ['name', 'bloodType', 'age', 'countryCode', 'phoneNumber', 'location', 'donationFrequency'];
            let isValid = true;
            let firstInvalid = null;
            
            requiredFields.forEach(fieldId => {
                const field = document.getElementById(fieldId);
                if (!field || !field.value || field.value.trim() === '') {
                    isValid = false;
                    if (!firstInvalid) firstInvalid = field;
                }
            });
            
            // Age check
            const age = document.getElementById('age');
            if (age && (age.value < 18 || age.value > 65)) isValid = false;
            
            // Phone check
            const phone = document.getElementById('phoneNumber');
            if (phone && !/^\d{8,12}$/.test(phone.value)) isValid = false;
            
            // Location check
            const location = document.getElementById('location');
            if (location && (!location.value.trim() || !/^[a-zA-Z\s-]+$/.test(location.value.trim()))) isValid = false;
            
            if (!isValid && firstInvalid) {
                firstInvalid.focus();
                console.log('Validation failed, focused on:', firstInvalid.id); // Debug
                alert('Please fix the errors above before proceeding.'); // User feedback
            }
            
            console.log('Step 1 validation result:', isValid); // Debug
            return isValid;
        }
        if (step === 2) {
            const checkboxes = document.querySelectorAll('.form-step[data-step="2"] input[type="checkbox"]');
            const allChecked = Array.from(checkboxes).every(cb => cb.checked);
            console.log('Step 2 validation (checkboxes):', allChecked); // Debug
            return allChecked;
        }
        return true;
    }
    
    if (form && steps.length && progressSteps.length) {
        console.log('Form elements found, binding events'); // Debug
        
        nextButtons.forEach(btn => {
            console.log('Binding next button:', btn.id); // Debug
            btn.addEventListener('click', (e) => {
                console.log('Next button clicked:', btn.id); // Debug
                e.preventDefault(); // Prevent any default
                const nextStepNum = parseInt(btn.id.replace('nextStep', '')) + 1;
                if (validateStep(currentStep)) {
                    updateStep(nextStepNum);
                    if (nextStepNum === 3) {
                        // Populate confirmation (unchanged)
                        const confirmName = document.getElementById('confirmName');
                        const confirmBlood = document.getElementById('confirmBlood');
                        const confirmAge = document.getElementById('confirmAge');
                        const confirmContact = document.getElementById('confirmContact');
                        const confirmEligibility = document.getElementById('confirmEligibility');
                        
                        confirmName.textContent = document.getElementById('name').value;
                        confirmBlood.textContent = document.getElementById('bloodType').value;
                        confirmAge.textContent = document.getElementById('age').value;
                        confirmContact.textContent = `${document.getElementById('countryCode').value}${document.getElementById('phoneNumber').value}`;
                        confirmEligibility.textContent = 'Eligible';
                    }
                } else {
                    console.log('Validation failed for step', currentStep); // Debug
                }
            });
        });
        
        prevButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const prevStep = parseInt(btn.id.replace('prevStep', '')) - 1;
                updateStep(prevStep);
            });
        });
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (validateStep(currentStep)) {
                const formData = {
                    name: document.getElementById('name').value,
                    bloodType: document.getElementById('bloodType').value,
                    age: document.getElementById('age').value,
                    countryCode: document.getElementById('countryCode').value,
                    phoneNumber: document.getElementById('phoneNumber').value,
                    email: document.getElementById('email').value,
                    location: document.getElementById('location').value,
                    donationFrequency: document.getElementById('donationFrequency').value,
                    noRecentIllness: document.getElementById('noRecentIllness').checked,
                    noBloodDisorders: document.getElementById('noBloodDisorders').checked,
                    weightEligible: document.getElementById('weightEligible').checked
                };
                console.log('Donor Registered:', formData);
                alert('Donor registration successful! (Logged to console)');
                localStorage.setItem('donorData', JSON.stringify(formData)); // Persist
                form.reset();
                updateStep(1);
            }
        });
    } else {
        console.error('Form, steps, or progress not found!'); // Debug
    }
}

// Final initialization (unchanged)
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...'); // Debug
    if (document.getElementById('donorForm')) {
        handleDonorForm();
    }
    if (document.getElementById('matchesGrid')) {
        loadDashboard();
    }
    if (document.getElementById('profileCard')) {
        loadProfile();
        handleProfileEdit();
    }
    if (document.getElementById('requestForm')) {
        handleFormSubmission('requestForm');
    }
});