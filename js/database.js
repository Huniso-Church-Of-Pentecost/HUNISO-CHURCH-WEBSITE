// IndexedDB Database Management System
class DatabaseManager {
    constructor() {
        this.dbName = 'ChurchManagementDB';
        this.version = 1;
        this.db = null;
    }

    // Initialize database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create Students store
                if (!db.objectStoreNames.contains('students')) {
                    const studentStore = db.createObjectStore('students', { keyPath: 'id' });
                    studentStore.createIndex('name', 'name', { unique: false });
                    studentStore.createIndex('studentId', 'studentId', { unique: true });
                }

                // Create Teachers store
                if (!db.objectStoreNames.contains('teachers')) {
                    const teacherStore = db.createObjectStore('teachers', { keyPath: 'id' });
                    teacherStore.createIndex('name', 'name', { unique: false });
                    teacherStore.createIndex('teacherId', 'teacherId', { unique: true });
                }
            };
        });
    }

    // Generate unique ID
    generateId(type) {
        const prefix = type === 'student' ? 'STU' : 'TCH';
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `${prefix}-${timestamp}-${random}`;
    }

    // Add student
    async addStudent(studentData) {
        const transaction = this.db.transaction(['students'], 'readwrite');
        const store = transaction.objectStore('students');
        
        const student = {
            id: Date.now(),
            studentId: this.generateId('student'),
            name: studentData.name,
            dob: studentData.dob,
            age: this.calculateAge(studentData.dob),
            gender: studentData.gender,
            contact: studentData.contact,
            address: studentData.address,
            photo: studentData.photo || '',
            dateAdded: new Date().toISOString(),
            qrCode: ''
        };

        return new Promise((resolve, reject) => {
            const request = store.add(student);
            request.onsuccess = () => resolve(student);
            request.onerror = () => reject(request.error);
        });
    }

    // Add teacher
    async addTeacher(teacherData) {
        const transaction = this.db.transaction(['teachers'], 'readwrite');
        const store = transaction.objectStore('teachers');
        
        const teacher = {
            id: Date.now(),
            teacherId: this.generateId('teacher'),
            name: teacherData.name,
            dob: teacherData.dob,
            age: this.calculateAge(teacherData.dob),
            gender: teacherData.gender,
            contact: teacherData.contact,
            address: teacherData.address,
            subject: teacherData.subject || '',
            photo: teacherData.photo || '',
            dateAdded: new Date().toISOString(),
            qrCode: ''
        };

        return new Promise((resolve, reject) => {
            const request = store.add(teacher);
            request.onsuccess = () => resolve(teacher);
            request.onerror = () => reject(request.error);
        });
    }

    // Get all students
    async getAllStudents() {
        const transaction = this.db.transaction(['students'], 'readonly');
        const store = transaction.objectStore('students');
        
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get all teachers
    async getAllTeachers() {
        const transaction = this.db.transaction(['teachers'], 'readonly');
        const store = transaction.objectStore('teachers');
        
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get student by ID
    async getStudent(id) {
        const transaction = this.db.transaction(['students'], 'readonly');
        const store = transaction.objectStore('students');
        
        return new Promise((resolve, reject) => {
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get teacher by ID
    async getTeacher(id) {
        const transaction = this.db.transaction(['teachers'], 'readonly');
        const store = transaction.objectStore('teachers');
        
        return new Promise((resolve, reject) => {
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Update student
    async updateStudent(id, studentData) {
        const transaction = this.db.transaction(['students'], 'readwrite');
        const store = transaction.objectStore('students');
        
        const student = await this.getStudent(id);
        const updatedStudent = {
            ...student,
            ...studentData,
            age: this.calculateAge(studentData.dob || student.dob)
        };

        return new Promise((resolve, reject) => {
            const request = store.put(updatedStudent);
            request.onsuccess = () => resolve(updatedStudent);
            request.onerror = () => reject(request.error);
        });
    }

    // Update teacher
    async updateTeacher(id, teacherData) {
        const transaction = this.db.transaction(['teachers'], 'readwrite');
        const store = transaction.objectStore('teachers');
        
        const teacher = await this.getTeacher(id);
        const updatedTeacher = {
            ...teacher,
            ...teacherData,
            age: this.calculateAge(teacherData.dob || teacher.dob)
        };

        return new Promise((resolve, reject) => {
            const request = store.put(updatedTeacher);
            request.onsuccess = () => resolve(updatedTeacher);
            request.onerror = () => reject(request.error);
        });
    }

    // Delete student
    async deleteStudent(id) {
        const transaction = this.db.transaction(['students'], 'readwrite');
        const store = transaction.objectStore('students');
        
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    // Delete teacher
    async deleteTeacher(id) {
        const transaction = this.db.transaction(['teachers'], 'readwrite');
        const store = transaction.objectStore('teachers');
        
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    // Calculate age from date of birth
    calculateAge(dob) {
        const birthDate = new Date(dob);
        const currentDate = new Date();
        let age = currentDate.getFullYear() - birthDate.getFullYear();
        const month = currentDate.getMonth() - birthDate.getMonth();
        
        if (month < 0 || (month === 0 && currentDate.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    // Search students
    async searchStudents(query) {
        const students = await this.getAllStudents();
        return students.filter(student => 
            student.name.toLowerCase().includes(query.toLowerCase()) ||
            student.studentId.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Search teachers
    async searchTeachers(query) {
        const teachers = await this.getAllTeachers();
        return teachers.filter(teacher => 
            teacher.name.toLowerCase().includes(query.toLowerCase()) ||
            teacher.teacherId.toLowerCase().includes(query.toLowerCase())
        );
    }
}

// Export for use in other files
const dbManager = new DatabaseManager();
