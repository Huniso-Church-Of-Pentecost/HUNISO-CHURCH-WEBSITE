// Admin Panel JavaScript
let currentEditId = null;
let currentEditType = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', async function() {
    // Initialize database
    await dbManager.init();
    
    // Check if user is logged in
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
        showDashboard();
    }
    
    // Login form handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Tab buttons
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            switchTab(this.dataset.tab);
        });
    });
    
    // Add student form
    const addStudentForm = document.getElementById('add-student-form');
    if (addStudentForm) {
        addStudentForm.addEventListener('submit', handleAddStudent);
    }
    
    // Add teacher form
    const addTeacherForm = document.getElementById('add-teacher-form');
    if (addTeacherForm) {
        addTeacherForm.addEventListener('submit', handleAddTeacher);
    }
    
    // Search functionality
    const studentSearch = document.getElementById('student-search');
    if (studentSearch) {
        studentSearch.addEventListener('input', function() {
            searchStudents(this.value);
        });
    }
    
    const teacherSearch = document.getElementById('teacher-search');
    if (teacherSearch) {
        teacherSearch.addEventListener('input', function() {
            searchTeachers(this.value);
        });
    }
    
    // Photo upload handlers
    const studentPhoto = document.getElementById('student-photo');
    if (studentPhoto) {
        studentPhoto.addEventListener('change', function() {
            handlePhotoUpload(this, 'student-photo-preview');
        });
    }
    
    const teacherPhoto = document.getElementById('teacher-photo');
    if (teacherPhoto) {
        teacherPhoto.addEventListener('change', function() {
            handlePhotoUpload(this, 'teacher-photo-preview');
        });
    }
    
    // Modal close
    const modal = document.getElementById('edit-modal');
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', function() {
            modal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Edit form handler
    const editForm = document.getElementById('edit-form');
    if (editForm) {
        editForm.addEventListener('submit', handleEdit);
    }
});

// Login handler
function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (in production, use proper backend authentication)
    if (username === 'admin' && password === 'admin123') {
        sessionStorage.setItem('adminLoggedIn', 'true');
        showDashboard();
    } else {
        const errorMsg = document.getElementById('error-message');
        errorMsg.textContent = 'Invalid username or password';
        errorMsg.style.display = 'block';
    }
}

// Logout handler
function handleLogout() {
    sessionStorage.removeItem('adminLoggedIn');
    location.reload();
}

// Show dashboard
async function showDashboard() {
    document.querySelector('.login-container').style.display = 'none';
    document.querySelector('.admin-dashboard').style.display = 'block';
    
    // Load initial data
    await loadStudents();
    await loadTeachers();
    await updateStatistics();
}

// Switch tabs
function switchTab(tabName) {
    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Add active class to selected tab
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Handle photo upload
function handlePhotoUpload(input, previewId) {
    const file = input.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const preview = document.getElementById(previewId);
            if (preview) {
                preview.src = e.target.result;
                preview.style.display = 'block';
            }
        };
        reader.readAsDataURL(file);
    }
}

// Add student
async function handleAddStudent(e) {
    e.preventDefault();
    
    const photoInput = document.getElementById('student-photo');
    let photoData = '';
    
    if (photoInput.files[0]) {
        photoData = await readFileAsDataURL(photoInput.files[0]);
    }
    
    const studentData = {
        name: document.getElementById('student-name').value,
        dob: document.getElementById('student-dob').value,
        gender: document.getElementById('student-gender').value,
        contact: document.getElementById('student-contact').value,
        address: document.getElementById('student-address').value,
        photo: photoData
    };
    
    try {
        await dbManager.addStudent(studentData);
        alert('Student added successfully!');
        e.target.reset();
        const preview = document.getElementById('student-photo-preview');
        if (preview) preview.style.display = 'none';
        await loadStudents();
        await updateStatistics();
    } catch (error) {
        alert('Error adding student: ' + error.message);
    }
}

// Add teacher
async function handleAddTeacher(e) {
    e.preventDefault();
    
    const photoInput = document.getElementById('teacher-photo');
    let photoData = '';
    
    if (photoInput.files[0]) {
        photoData = await readFileAsDataURL(photoInput.files[0]);
    }
    
    const teacherData = {
        name: document.getElementById('teacher-name').value,
        dob: document.getElementById('teacher-dob').value,
        gender: document.getElementById('teacher-gender').value,
        contact: document.getElementById('teacher-contact').value,
        address: document.getElementById('teacher-address').value,
        subject: document.getElementById('teacher-subject').value,
        photo: photoData
    };
    
    try {
        await dbManager.addTeacher(teacherData);
        alert('Teacher added successfully!');
        e.target.reset();
        const preview = document.getElementById('teacher-photo-preview');
        if (preview) preview.style.display = 'none';
        await loadTeachers();
        await updateStatistics();
    } catch (error) {
        alert('Error adding teacher: ' + error.message);
    }
}

// Load students
async function loadStudents() {
    const students = await dbManager.getAllStudents();
    const tbody = document.getElementById('students-tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = createStudentRow(student);
        tbody.appendChild(row);
    });
}

// Load teachers
async function loadTeachers() {
    const teachers = await dbManager.getAllTeachers();
    const tbody = document.getElementById('teachers-tbody');
    tbody.innerHTML = '';
    
    teachers.forEach(teacher => {
        const row = createTeacherRow(teacher);
        tbody.appendChild(row);
    });
}

// Create student row
function createStudentRow(student) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${student.studentId}</td>
        <td><img src="${student.photo || 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'50\' height=\'50\'%3E%3Crect fill=\'%23ddd\' width=\'50\' height=\'50\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23999\' font-size=\'20\'%3E?%3C/text%3E%3C/svg%3E'}" alt="${student.name}"></td>
        <td>${student.name}</td>
        <td>${student.age}</td>
        <td>${student.gender}</td>
        <td>${student.contact}</td>
        <td>
            <button class="btn-action btn-id-card" onclick="viewIdCard(${student.id}, 'student')">ID Card</button>
            <button class="btn-action btn-edit" onclick="editStudent(${student.id})">Edit</button>
            <button class="btn-action btn-delete" onclick="deleteStudent(${student.id})">Delete</button>
        </td>
    `;
    return tr;
}

// Create teacher row
function createTeacherRow(teacher) {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td>${teacher.teacherId}</td>
        <td><img src="${teacher.photo || 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'50\' height=\'50\'%3E%3Crect fill=\'%23ddd\' width=\'50\' height=\'50\'/%3E%3Ctext x=\'50%25\' y=\'50%25\' dominant-baseline=\'middle\' text-anchor=\'middle\' fill=\'%23999\' font-size=\'20\'%3E?%3C/text%3E%3C/svg%3E'}" alt="${teacher.name}"></td>
        <td>${teacher.name}</td>
        <td>${teacher.age}</td>
        <td>${teacher.gender}</td>
        <td>${teacher.subject || 'N/A'}</td>
        <td>${teacher.contact}</td>
        <td>
            <button class="btn-action btn-id-card" onclick="viewIdCard(${teacher.id}, 'teacher')">ID Card</button>
            <button class="btn-action btn-edit" onclick="editTeacher(${teacher.id})">Edit</button>
            <button class="btn-action btn-delete" onclick="deleteTeacher(${teacher.id})">Delete</button>
        </td>
    `;
    return tr;
}

// Edit student
async function editStudent(id) {
    const student = await dbManager.getStudent(id);
    currentEditId = id;
    currentEditType = 'student';
    
    document.getElementById('edit-name').value = student.name;
    document.getElementById('edit-dob').value = student.dob;
    document.getElementById('edit-gender').value = student.gender;
    document.getElementById('edit-contact').value = student.contact;
    document.getElementById('edit-address').value = student.address;
    
    // Show/hide subject field
    const subjectGroup = document.getElementById('edit-subject-group');
    subjectGroup.style.display = 'none';
    
    document.getElementById('edit-modal').style.display = 'block';
}

// Edit teacher
async function editTeacher(id) {
    const teacher = await dbManager.getTeacher(id);
    currentEditId = id;
    currentEditType = 'teacher';
    
    document.getElementById('edit-name').value = teacher.name;
    document.getElementById('edit-dob').value = teacher.dob;
    document.getElementById('edit-gender').value = teacher.gender;
    document.getElementById('edit-contact').value = teacher.contact;
    document.getElementById('edit-address').value = teacher.address;
    
    // Show subject field for teachers
    const subjectGroup = document.getElementById('edit-subject-group');
    subjectGroup.style.display = 'block';
    document.getElementById('edit-subject').value = teacher.subject || '';
    
    document.getElementById('edit-modal').style.display = 'block';
}

// Handle edit
async function handleEdit(e) {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('edit-name').value,
        dob: document.getElementById('edit-dob').value,
        gender: document.getElementById('edit-gender').value,
        contact: document.getElementById('edit-contact').value,
        address: document.getElementById('edit-address').value
    };
    
    if (currentEditType === 'teacher') {
        data.subject = document.getElementById('edit-subject').value;
    }
    
    try {
        if (currentEditType === 'student') {
            await dbManager.updateStudent(currentEditId, data);
            await loadStudents();
        } else {
            await dbManager.updateTeacher(currentEditId, data);
            await loadTeachers();
        }
        
        alert('Updated successfully!');
        document.getElementById('edit-modal').style.display = 'none';
        await updateStatistics();
    } catch (error) {
        alert('Error updating: ' + error.message);
    }
}

// Delete student
async function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        try {
            await dbManager.deleteStudent(id);
            await loadStudents();
            await updateStatistics();
            alert('Student deleted successfully!');
        } catch (error) {
            alert('Error deleting student: ' + error.message);
        }
    }
}

// Delete teacher
async function deleteTeacher(id) {
    if (confirm('Are you sure you want to delete this teacher?')) {
        try {
            await dbManager.deleteTeacher(id);
            await loadTeachers();
            await updateStatistics();
            alert('Teacher deleted successfully!');
        } catch (error) {
            alert('Error deleting teacher: ' + error.message);
        }
    }
}

// Search students
async function searchStudents(query) {
    if (query.trim() === '') {
        await loadStudents();
        return;
    }
    
    const students = await dbManager.searchStudents(query);
    const tbody = document.getElementById('students-tbody');
    tbody.innerHTML = '';
    
    students.forEach(student => {
        const row = createStudentRow(student);
        tbody.appendChild(row);
    });
}

// Search teachers
async function searchTeachers(query) {
    if (query.trim() === '') {
        await loadTeachers();
        return;
    }
    
    const teachers = await dbManager.searchTeachers(query);
    const tbody = document.getElementById('teachers-tbody');
    tbody.innerHTML = '';
    
    teachers.forEach(teacher => {
        const row = createTeacherRow(teacher);
        tbody.appendChild(row);
    });
}

// View ID card
function viewIdCard(id, type) {
    window.open(`id-card.html?id=${id}&type=${type}`, '_blank');
}

// Update statistics
async function updateStatistics() {
    const students = await dbManager.getAllStudents();
    const teachers = await dbManager.getAllTeachers();
    
    document.getElementById('total-students').textContent = students.length;
    document.getElementById('total-teachers').textContent = teachers.length;
    document.getElementById('total-members').textContent = students.length + teachers.length;
}

// Helper function to read file as data URL
function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
    });
}
