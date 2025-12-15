document.addEventListener('DOMContentLoaded', () => {

    /* ==============================
       AUTHENTICATION & ANIMATION
       ============================== */
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        // Toggle Forms
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
        });

        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            registerForm.style.display = 'none';
            loginForm.style.display = 'block';
        });

        // Login Logic
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            if (email.endsWith('@aastu.edu.et')) {
                localStorage.setItem('user', JSON.stringify({ name: 'Student', email }));
                window.location.href = 'dashboard.html';
            } else {
                showAuthError('Access Restricted: Use your AASTU email.');
            }
        });

        // Register Logic
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('reg-email').value;
            const name = document.getElementById('reg-name').value;
            if (email.endsWith('@aastu.edu.et')) {
                localStorage.setItem('user', JSON.stringify({ name, email }));
                window.location.href = 'dashboard.html';
            } else {
                showAuthError('Access Restricted: Use your AASTU email.');
            }
        });

        function showAuthError(msg) {
            const err = document.getElementById('auth-error');
            err.textContent = msg;
            err.style.display = 'block';
        }
    }

    /* ==============================
       DASHBOARD NAVIGATION
       ============================== */
    if (document.querySelector('.dashboard-container')) {
        // Auth Check
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user) {
            window.location.href = 'index.html';
            return;
        }

        // Set User Name
        const nameDisplay = document.getElementById('welcome-name');
        if (nameDisplay) nameDisplay.textContent = user.name.split(' ')[0];
        document.getElementById('user-name').textContent = user.name;

        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });

        // Navigation Linking
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.section-view');

        window.navigateTo = function (targetId) {
            // Update Sidebar Active State
            navItems.forEach(item => {
                if (item.dataset.target === targetId) {
                    item.classList.add('active');
                } else {
                    item.classList.remove('active');
                }
            });

            // Show Target Section
            sections.forEach(sec => {
                sec.classList.remove('active');
                if (sec.id === targetId) {
                    sec.classList.add('active');
                    // Initialize section-specific features
                    if (targetId === 'drop-add-section' && typeof initDropAdd === 'function') {
                        setTimeout(() => initDropAdd(), 100);
                    }
                }
            });
        };

        // Sidebar Clicks
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const target = item.dataset.target;
                navigateTo(target);
            });
        });
    }

    /* ==============================
       FEATURE MOCKS
       ============================== */

    // 1. Tutor Assistant Logic
    let currentTutorCategory = '';
    let currentSubfield = '';
    let currentYear = 0;
    let currentSemester = 0;

    const SUBFIELDS = {
        'Engineering': [
            'Software Engineering', 'Civil Engineering', 'Electrical Engineering',
            'Mechanical Engineering', 'Chemical Engineering', 'Architecture',
            'Mining Engineering', 'Electromechanical Eng.', 'Environmental Eng.'
        ],
        'Applied Sciences': [
            'Biotechnology', 'Geology',
            'Food Science & Applied Nutrition',
            'Industrial Chemistry'
        ]
    };

    const DEPT_EMOJIS = {
        'Software Engineering': '💻', 'Civil Engineering': '🏗️', 'Electrical Engineering': '⚡',
        'Mechanical Engineering': '⚙️', 'Chemical Engineering': '⚗️', 'Architecture': '🏛️',
        'Mining Engineering': '⛏️', 'Electromechanical Eng.': '🦾', 'Environmental Eng.': '🌍',
        'Biotechnology': '🧬', 'Geology': '🌋',
        'Food Science & Applied Nutrition': '🍎', 'Industrial Chemistry': '🧪'
    };

    const YEAR_RANGES = {
        'Engineering': { start: 2, end: 5 },
        'Applied Sciences': { start: 2, end: 4 }
    };

    // Keep existing mock courses for Freshman, but generate others dynamically if needed for demo
    const MOCK_COURSES = {
        'Freshman Course': {
            1: ['Communicative English', 'Applied Math I', 'General Physics', 'General Psychology', 'Logic and Critical Thinking', 'Physical Fitness', 'Geography'],
            2: ['Social Anthropology', 'Applied Math II', 'Emerging Technology', 'Economics', 'Global Trends', 'Moral Civics', 'Inclusiveness']
        }
    };

    const RESOURCES = ['Notes', 'Assignments', 'Mid Exam', 'Final Exam', 'Video Tutorials'];

    window.startTutorFlow = (category) => {
        currentTutorCategory = category;
        currentSubfield = ''; // Reset subfield

        const subfields = SUBFIELDS[category];

        if (subfields) {
            // Show Subfields (Level 1.5)
            document.getElementById('tutor-categories').style.display = 'none';
            document.getElementById('tutor-subfields').style.display = 'block';
            document.getElementById('subfield-category-title').innerText = category + ' Departments';

            const grid = document.getElementById('subfield-grid');
            grid.innerHTML = '';

            subfields.forEach(dept => {
                const div = document.createElement('div');
                div.className = 'feature-card';
                div.style.cursor = 'pointer';
                div.style.minHeight = '140px'; // Taller for stack
                div.style.display = 'flex';
                div.style.flexDirection = 'column';
                div.style.alignItems = 'center';
                div.style.justifyContent = 'center';
                div.onclick = () => selectSubfield(dept);

                const emoji = DEPT_EMOJIS[dept] || '🎓';
                div.innerHTML = `<h3>${dept}</h3><div style="font-size: 2.5rem; margin-top: 15px;">${emoji}</div>`;
                grid.appendChild(div);
            });
        } else {
            // Direct to Semesters (Level 2) - e.g. Freshman
            selectYear(1); // Auto-select Year 1 for Freshman
        }
    };

    window.selectSubfield = (dept) => {
        currentSubfield = dept;
        document.getElementById('tutor-subfields').style.display = 'none';

        // Show Years (Level 1.75)
        const range = YEAR_RANGES[currentTutorCategory];
        document.getElementById('tutor-years').style.display = 'block';
        document.getElementById('year-category-title').innerText = `${dept} - Select Year`;

        const grid = document.getElementById('year-grid');
        grid.innerHTML = '';

        for (let y = range.start; y <= range.end; y++) {
            const div = document.createElement('div');
            div.className = 'feature-card';
            div.style.cursor = 'pointer';
            div.style.textAlign = 'center';
            div.style.padding = '30px';
            div.style.display = 'flex';
            div.style.flexDirection = 'column';
            div.style.alignItems = 'center';
            div.onclick = () => selectYear(y);
            div.innerHTML = `<h3>Year ${y}</h3><div style="font-size: 2.5rem; margin-top: 10px;">📅</div>`;
            grid.appendChild(div);
        }
    };

    window.selectYear = (year) => {
        currentYear = year;

        if (currentTutorCategory === 'Freshman Course') {
            // Direct jump for freshman
            document.getElementById('tutor-categories').style.display = 'none';
            document.getElementById('tutor-semesters').style.display = 'block';
            document.getElementById('sem-category-title').innerText = 'Freshman Course';
        } else {
            document.getElementById('tutor-years').style.display = 'none';
            document.getElementById('tutor-semesters').style.display = 'block';
            document.getElementById('sem-category-title').innerText = `${currentSubfield} - Year ${year}`;
        }

        // Update Semester Texts with Emojis Layout
        const semesterCards = document.querySelectorAll('#tutor-semesters .feature-card');
        if (semesterCards.length >= 2) {
            // Card 1
            semesterCards[0].style.display = 'flex';
            semesterCards[0].style.flexDirection = 'column';
            semesterCards[0].style.alignItems = 'center';
            semesterCards[0].style.justifyContent = 'center';
            semesterCards[0].innerHTML = `<h3>Semester I</h3><div style="font-size: 2.5rem; margin-top: 10px;">1️⃣</div>`;

            // Card 2
            semesterCards[1].style.display = 'flex';
            semesterCards[1].style.flexDirection = 'column';
            semesterCards[1].style.alignItems = 'center';
            semesterCards[1].style.justifyContent = 'center';
            semesterCards[1].innerHTML = `<h3>Semester II</h3><div style="font-size: 2.5rem; margin-top: 10px;">2️⃣</div>`;
        }
    };

    // Theme Toggle Logic
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');
            themeBtn.innerText = isLight ? '☀️ Light Mode' : '🌙 Dark Mode';
        });
    }

    window.resetTutor = () => {
        // Back from Subfields -> Categories
        document.getElementById('tutor-subfields').style.display = 'none';
        document.getElementById('tutor-categories').style.display = 'grid';
    };

    window.backFromYears = () => {
        document.getElementById('tutor-years').style.display = 'none';
        document.getElementById('tutor-subfields').style.display = 'block';
    };

    window.backFromSemesters = () => {
        document.getElementById('tutor-semesters').style.display = 'none';
        if (currentTutorCategory === 'Freshman Course') {
            // Back to Categories
            document.getElementById('tutor-categories').style.display = 'grid';
        } else {
            // Back to Years
            document.getElementById('tutor-years').style.display = 'block';
        }
    };

    window.openCourses = (semester) => {
        currentSemester = semester;

        // Try to find specific courses, otherwise generate generic ones for the demo
        let courseList = [];
        if (currentTutorCategory === 'Freshman Course') {
            courseList = MOCK_COURSES['Freshman Course'][semester];
        } else {
            // Generate generic courses for departments
            const prefix = currentSubfield.split(' ')[0]; // e.g. "Software"
            courseList = [
                `${prefix} Math ${semester}`,
                `Intro to ${prefix}`,
                `${prefix} Analysis`,
                `Advanced ${prefix}`,
                `${prefix} Lab`,
                'Technical Report Writing',
                'Research Methods'
            ];
        }

        const grid = document.getElementById('course-grid');
        grid.innerHTML = '';

        courseList.forEach(course => {
            const div = document.createElement('div');
            div.className = 'feature-card';
            div.style.cursor = 'pointer';
            div.style.minHeight = '140px';
            div.onclick = () => openResources(course);
            div.innerHTML = `
                <div class="icon-box" style="font-size: 1.5rem; margin-bottom: 10px;">📘</div>
                <h3 style="font-size: 1rem;">${course}</h3>
            `;
            grid.appendChild(div);
        });

        document.getElementById('tutor-semesters').style.display = 'none';
        document.getElementById('tutor-courses').style.display = 'block';
        document.getElementById('course-list-title').innerText = `${currentSubfield || currentTutorCategory} - Semester ${semester}`;
    };

    window.backToSemesters = () => {
        document.getElementById('tutor-courses').style.display = 'none';
        document.getElementById('tutor-semesters').style.display = 'block';
    };

    window.openResources = (courseName) => {
        document.getElementById('tutor-courses').style.display = 'none';
        document.getElementById('tutor-resources').style.display = 'block';
        document.getElementById('resource-title').innerText = courseName;

        const grid = document.getElementById('resource-grid');
        grid.innerHTML = '';

        RESOURCES.forEach(res => {
            const div = document.createElement('div');
            div.className = 'feature-card';
            div.style.cursor = 'pointer';
            div.style.textAlign = 'center';
            div.style.minHeight = '120px';
            div.innerHTML = `
                <div class="icon-box" style="margin-bottom: 10px;">📄</div>
                <h3>${res}</h3>
            `;
            // Updated to open actual content view
            div.onclick = () => openResourceContent(res, courseName);
            grid.appendChild(div);
        });
    };

    window.openResourceContent = (resourceType, courseName) => {
        document.getElementById('tutor-resources').style.display = 'none';
        document.getElementById('tutor-content-view').style.display = 'block';

        document.getElementById('content-view-title').innerText = `${courseName} - ${resourceType}`;
        document.getElementById('content-view-subtitle').innerText = `Available materials for ${resourceType}`;

        const list = document.getElementById('content-list');
        list.innerHTML = '';

        // Generate dummy files
        const count = Math.floor(Math.random() * 4) + 1; // 1 to 4 files
        for (let i = 1; i <= count; i++) {
            const li = document.createElement('li');
            li.style.padding = '15px';
            li.style.borderBottom = '1px solid #eee';
            li.style.display = 'flex';
            li.style.alignItems = 'center';
            li.style.justifyContent = 'space-between';

            li.innerHTML = `
                <div style="display:flex; align-items:center;">
                    <span style="font-size: 1.2rem; margin-right: 15px;">📥</span>
                    <div>
                        <div style="font-weight: 600;">${courseName} - ${resourceType} ${i}</div>
                        <div style="font-size: 0.8rem; color: #888;">PDF • 2.4 MB • Uploaded 2 days ago</div>
                    </div>
                </div>
                <button class="btn-primary" style="padding: 5px 15px; font-size: 0.8rem;">Download</button>
             `;
            list.appendChild(li);
        }
    };

    window.backToResources = () => {
        document.getElementById('tutor-content-view').style.display = 'none';
        document.getElementById('tutor-resources').style.display = 'block';
    };

    window.backToCourses = () => {
        document.getElementById('tutor-resources').style.display = 'none';
        document.getElementById('tutor-courses').style.display = 'block';
    };

    // 2. Exam Countdown
    const timer = document.getElementById('exam-countdown');
    if (timer) {
        const examDate = new Date();
        examDate.setDate(examDate.getDate() + 5); // 5 days from now

        setInterval(() => {
            const now = new Date();
            const diff = examDate - now;

            if (diff < 0) return;

            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);

            timer.innerText = `${d} : ${String(h).padStart(2, '0')} : ${String(m).padStart(2, '0')} : ${String(s).padStart(2, '0')}`;
        }, 1000);
    }
});

// Drop & Add Logic - Enhanced Realistic Version
// ==========================================

// Current enrolled courses (loaded from localStorage or default)
let enrolledCourses = JSON.parse(localStorage.getItem('enrolledCourses') || '[]');

// Default enrolled courses if empty
if (enrolledCourses.length === 0) {
    enrolledCourses = [
        { code: 'am1', name: 'Applied Math I', section: 'Sec B', day: 'Mon', startTime: '10:00', endTime: '11:30', location: 'Hall 201', credits: 3, instructor: 'Dr. Solomon' },
        { code: 'physics', name: 'General Physics', section: 'Sec A', day: 'Tue', startTime: '10:00', endTime: '11:30', location: 'Lab 3', credits: 4, instructor: 'Dr. Tariah' }
    ];
    localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
}

// Comprehensive course database with detailed information
const COURSE_DATABASE = {
    'am2': {
        name: 'Applied Mathematics II',
        credits: 3,
        prerequisites: ['Applied Math I'],
        sections: [
            { sec: 'Sec A', instr: 'Dr. Kebede', day: 'Mon', startTime: '08:30', endTime: '10:00', location: 'Hall 204', seats: 45, capacity: 50, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Dr. Almaz', day: 'Wed', startTime: '08:30', endTime: '10:00', location: 'Hall 205', seats: 2, capacity: 50, status: 'Risk', type: 'warning' },
            { sec: 'Sec C', instr: 'Prof. John', day: 'Thu', startTime: '10:00', endTime: '11:30', location: 'Hall 206', seats: 0, capacity: 50, status: 'Full', type: 'danger' }
        ]
    },
    'intro_se': {
        name: 'Introduction to Software Engineering',
        credits: 3,
        prerequisites: ['Computer Programming'],
        sections: [
            { sec: 'Sec A', instr: 'Mr. Dawit', day: 'Tue', startTime: '10:00', endTime: '11:30', location: 'Lab 1', seats: 12, capacity: 40, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Ms. Beth', day: 'Fri', startTime: '14:00', endTime: '15:30', location: 'Lab 2', seats: 5, capacity: 40, status: 'Open', type: 'success' },
            { sec: 'Sec C', instr: 'Dr. Michael', day: 'Wed', startTime: '13:30', endTime: '15:00', location: 'Lab 1', seats: 18, capacity: 40, status: 'Open', type: 'success' }
        ]
    },
    'english': {
        name: 'Communicative English',
        credits: 2,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Mr. Abebe', day: 'Mon', startTime: '10:00', endTime: '11:30', location: 'Room 105', seats: 30, capacity: 60, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Ms. Sena', day: 'Wed', startTime: '13:30', endTime: '15:00', location: 'Room 106', seats: 5, capacity: 60, status: 'Risk', type: 'warning' },
            { sec: 'Sec C', instr: 'Dr. Helen', day: 'Thu', startTime: '08:30', endTime: '10:00', location: 'Room 107', seats: 25, capacity: 60, status: 'Open', type: 'success' }
        ]
    },
    'physics': {
        name: 'General Physics',
        credits: 4,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Dr. Tariah', day: 'Tue', startTime: '10:00', endTime: '11:30', location: 'Lab 3', seats: 50, capacity: 80, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Dr. Sarah', day: 'Mon', startTime: '13:30', endTime: '15:00', location: 'Lab 4', seats: 15, capacity: 80, status: 'Open', type: 'success' },
            { sec: 'Sec C', instr: 'Mr. Belay', day: 'Thu', startTime: '08:30', endTime: '10:00', location: 'Lab 3', seats: 0, capacity: 80, status: 'Full', type: 'danger' }
        ]
    },
    'cpp': {
        name: 'Computer Programming (C++)',
        credits: 4,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Mr. Henok', day: 'Fri', startTime: '10:00', endTime: '11:30', location: 'Lab 5', seats: 15, capacity: 35, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Ms. Tigist', day: 'Mon', startTime: '13:30', endTime: '15:00', location: 'Lab 6', seats: 20, capacity: 35, status: 'Open', type: 'success' },
            { sec: 'Sec C', instr: 'Dr. Yonas', day: 'Wed', startTime: '10:00', endTime: '11:30', location: 'Lab 5', seats: 8, capacity: 35, status: 'Open', type: 'success' }
        ]
    },
    'logic': {
        name: 'Logic & Critical Thinking',
        credits: 2,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Alemu G.', day: 'Mon', startTime: '15:00', endTime: '16:30', location: 'Room 201', seats: 0, capacity: 45, status: 'Full', type: 'danger' },
            { sec: 'Sec B', instr: 'Dr. Mesfin', day: 'Wed', startTime: '15:00', endTime: '16:30', location: 'Room 202', seats: 12, capacity: 45, status: 'Open', type: 'success' }
        ]
    },
    'data_struct': {
        name: 'Data Structures & Algorithms',
        credits: 4,
        prerequisites: ['Computer Programming'],
        sections: [
            { sec: 'Sec A', instr: 'Dr. Getachew', day: 'Tue', startTime: '13:30', endTime: '15:00', location: 'Lab 7', seats: 22, capacity: 40, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Ms. Ruth', day: 'Thu', startTime: '13:30', endTime: '15:00', location: 'Lab 8', seats: 18, capacity: 40, status: 'Open', type: 'success' }
        ]
    },
    'database': {
        name: 'Database Systems',
        credits: 3,
        prerequisites: ['Data Structures & Algorithms'],
        sections: [
            { sec: 'Sec A', instr: 'Dr. Daniel', day: 'Wed', startTime: '08:30', endTime: '10:00', location: 'Lab 9', seats: 10, capacity: 35, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Mr. Samuel', day: 'Fri', startTime: '13:30', endTime: '15:00', location: 'Lab 10', seats: 5, capacity: 35, status: 'Risk', type: 'warning' }
        ]
    },
    'civics': {
        name: 'Civics & Ethics',
        credits: 2,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Dr. Alemayehu', day: 'Wed', startTime: '15:00', endTime: '16:30', location: 'Hall 301', seats: 45, capacity: 100, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Ms. Genet', day: 'Fri', startTime: '08:30', endTime: '10:00', location: 'Hall 302', seats: 60, capacity: 100, status: 'Open', type: 'success' }
        ]
    },
    'drawing': {
        name: 'Engineering Drawing',
        credits: 2,
        prerequisites: [],
        sections: [
            { sec: 'Sec A', instr: 'Eng. Tesfaye', day: 'Thu', startTime: '10:00', endTime: '11:30', location: 'Drawing Hall 1', seats: 25, capacity: 50, status: 'Open', type: 'success' },
            { sec: 'Sec B', instr: 'Eng. Worku', day: 'Tue', startTime: '15:00', endTime: '16:30', location: 'Drawing Hall 2', seats: 15, capacity: 50, status: 'Open', type: 'success' }
        ]
    }
};

// Helper function to convert time string to minutes for comparison
function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

// Check if two time slots overlap
function hasTimeConflict(course1, course2) {
    if (course1.day !== course2.day) return false;
    
    const start1 = timeToMinutes(course1.startTime);
    const end1 = timeToMinutes(course1.endTime);
    const start2 = timeToMinutes(course2.startTime);
    const end2 = timeToMinutes(course2.endTime);
    
    return (start1 < end2 && start2 < end1);
}

// Check prerequisites
function checkPrerequisites(courseCode) {
    const course = COURSE_DATABASE[courseCode];
    if (!course || !course.prerequisites || course.prerequisites.length === 0) {
        return { passed: true, missing: [] };
    }
    
    const enrolledCourseCodes = enrolledCourses.map(c => c.code);
    const missing = course.prerequisites.filter(prereq => 
        !enrolledCourseCodes.some(code => code === prereq.toLowerCase().replace(/\s+/g, '_') || 
        enrolledCourses.some(ec => ec.name.toLowerCase().includes(prereq.toLowerCase())))
    );
    
    return { passed: missing.length === 0, missing };
}

// Calculate total credits
function getTotalCredits() {
    return enrolledCourses.reduce((sum, course) => sum + (course.credits || 0), 0);
}

// Update enrolled courses dropdown
function updateEnrolledCoursesDropdown() {
    const dropdown = document.getElementById('da-drop-select');
    if (!dropdown) return;
    
    dropdown.innerHTML = '<option value="">Select a course to drop...</option>';
    enrolledCourses.forEach(course => {
        const option = document.createElement('option');
        option.value = course.code;
        option.textContent = `${course.name} (${course.section}) - ${course.day} ${course.startTime}`;
        dropdown.appendChild(option);
    });
}

window.confirmRegistration = () => {
    const dropCode = document.getElementById('da-drop-select').value;
    const addCode = document.getElementById('da-add-select').value;
    const selectedSection = document.getElementById('da-selected-section')?.value;
    
    if (!dropCode || !addCode || !selectedSection) {
        alert('Please select both a course to drop and a section to add.');
        return;
    }
    
    const course = COURSE_DATABASE[addCode];
    const section = course.sections.find(s => s.sec === selectedSection);
    
    if (!section) {
        alert('Selected section not found.');
        return;
    }
    
    // Remove dropped course
    enrolledCourses = enrolledCourses.filter(c => c.code !== dropCode);
    
    // Add new course
    const newCourse = {
        code: addCode,
        name: course.name,
        section: section.sec,
        day: section.day,
        startTime: section.startTime,
        endTime: section.endTime,
        location: section.location,
        credits: course.credits,
        instructor: section.instr
    };
    enrolledCourses.push(newCourse);
    
    // Update seat count (simulate)
    section.seats = Math.max(0, section.seats - 1);
    if (section.seats <= 5 && section.seats > 0) {
        section.status = 'Risk';
        section.type = 'warning';
    } else if (section.seats === 0) {
        section.status = 'Full';
        section.type = 'danger';
    }
    
    // Save to localStorage
    localStorage.setItem('enrolledCourses', JSON.stringify(enrolledCourses));
    
    // Update UI
    updateEnrolledCoursesDropdown();
    renderTimetable();
    
    const resultDiv = document.getElementById('da-analysis-result');
    resultDiv.innerHTML = `
        <div style="background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; padding: 20px; border-radius: 12px; color: #10b981; text-align: center;">
            <div style="font-size: 2rem; margin-bottom: 10px;">🎉</div>
            <h3 style="margin-bottom: 5px;">Registration Completed!</h3>
            <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 10px;">
                Successfully dropped and added course. Your schedule has been updated.
            </p>
            <div style="font-size: 0.85rem; color: var(--text-secondary);">
                Total Credits: <strong>${getTotalCredits()}</strong>
            </div>
        </div>
    `;
    
    // Reset dropdowns
    document.getElementById('da-add-select').value = '';
    document.getElementById('da-drop-select').value = '';
    document.getElementById('da-table-body').innerHTML = '<tr><td colspan="6" style="text-align: center;">Select a course to view sections.</td></tr>';
    
    // Clear selected section
    const sectionSelect = document.getElementById('da-selected-section');
    if (sectionSelect) sectionSelect.style.display = 'none';
};

window.checkAvailability = () => {
    const courseCode = document.getElementById('da-add-select').value;
    const tbody = document.getElementById('da-table-body');
    const sectionSelectDiv = document.getElementById('da-section-select-container');
    
    tbody.innerHTML = '';
    
    if (!courseCode || !COURSE_DATABASE[courseCode]) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">Select a course to view available sections.</td></tr>`;
        if (sectionSelectDiv) sectionSelectDiv.style.display = 'none';
        return;
    }
    
    const course = COURSE_DATABASE[courseCode];
    
    // Create section selector
    if (sectionSelectDiv) {
        sectionSelectDiv.innerHTML = `
            <div class="input-group" style="margin-top: 15px;">
                <label>Select Section</label>
                <select id="da-selected-section" style="width: 100%; padding: 12px; border-radius: 12px; background: var(--input-bg); color: var(--text-primary); border: 1px solid var(--border-color);">
                    <option value="">Choose a section...</option>
                    ${course.sections.map(sec => 
                        `<option value="${sec.sec}" ${sec.seats === 0 ? 'disabled' : ''}>${sec.sec} - ${sec.day} ${sec.startTime}-${sec.endTime} (${sec.seats} seats left)</option>`
                    ).join('')}
                </select>
            </div>
        `;
        sectionSelectDiv.style.display = 'block';
    }
    
    // Populate table with detailed information
    course.sections.forEach(section => {
        const tr = document.createElement('tr');
        const seatPercentage = ((section.seats / section.capacity) * 100).toFixed(0);
        const seatWarning = section.seats <= 5 && section.seats > 0 ? ' ⚠️' : '';
        
        tr.innerHTML = `
            <td><strong>${section.sec}</strong></td>
            <td>${section.instr}</td>
            <td>${section.day}<br><small style="color: var(--text-secondary);">${section.startTime} - ${section.endTime}</small></td>
            <td>${section.location}</td>
            <td style="font-weight:700;">${section.seats} / ${section.capacity}${seatWarning}</td>
            <td><span class="badge ${section.type}">${section.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
    
    // Clear previous analysis
    const resultDiv = document.getElementById('da-analysis-result');
    if (resultDiv) resultDiv.style.display = 'none';
};

window.simulateDropAdd = () => {
    const resultDiv = document.getElementById('da-analysis-result');
    const dropCode = document.getElementById('da-drop-select').value;
    const addCode = document.getElementById('da-add-select').value;
    const selectedSection = document.getElementById('da-selected-section')?.value;
    
    resultDiv.style.display = 'block';
    
    if (!dropCode) {
        resultDiv.innerHTML = `
            <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid #fbbf24; padding: 15px; border-radius: 12px; color: #f59e0b;">
                <strong>⚠️ Missing Information</strong><br>
                Please select a course to drop first.
            </div>
        `;
        return;
    }
    
    if (!addCode || !COURSE_DATABASE[addCode]) {
        resultDiv.innerHTML = `
            <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid #fbbf24; padding: 15px; border-radius: 12px; color: #f59e0b;">
                <strong>⚠️ Missing Information</strong><br>
                Please select a course to add.
            </div>
        `;
        return;
    }
    
    if (!selectedSection) {
        resultDiv.innerHTML = `
            <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid #fbbf24; padding: 15px; border-radius: 12px; color: #f59e0b;">
                <strong>⚠️ Missing Information</strong><br>
                Please select a section from the table above.
            </div>
        `;
        return;
    }
    
    const course = COURSE_DATABASE[addCode];
    const section = course.sections.find(s => s.sec === selectedSection);
    
    if (!section) {
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; padding: 15px; border-radius: 12px; color: #ef4444;">
                <strong>❌ Error</strong><br>
                Selected section not found.
            </div>
        `;
        return;
    }
    
    if (section.seats === 0) {
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; padding: 15px; border-radius: 12px; color: #ef4444;">
                <strong>❌ Section Full</strong><br>
                This section has no available seats. Please select another section.
            </div>
        `;
        return;
    }
    
    // Check prerequisites
    const prereqCheck = checkPrerequisites(addCode);
    if (!prereqCheck.passed) {
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; padding: 15px; border-radius: 12px; color: #ef4444;">
                <strong>❌ Prerequisites Not Met</strong><br>
                Missing prerequisites: ${prereqCheck.missing.join(', ')}. You must complete these courses first.
            </div>
        `;
        return;
    }
    
    // Check for time conflicts with other enrolled courses
    const newCourseSlot = {
        day: section.day,
        startTime: section.startTime,
        endTime: section.endTime
    };
    
    const conflicts = enrolledCourses
        .filter(c => c.code !== dropCode) // Exclude the course being dropped
        .filter(c => hasTimeConflict(newCourseSlot, c));
    
    if (conflicts.length > 0) {
        const conflictList = conflicts.map(c => `${c.name} (${c.day} ${c.startTime})`).join(', ');
        resultDiv.innerHTML = `
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; padding: 15px; border-radius: 12px; color: #ef4444;">
                <strong>⚠️ Time Conflict Detected</strong><br>
                This section conflicts with: ${conflictList}.<br>
                <small style="opacity: 0.8;">Please select a different section or drop the conflicting course first.</small>
            </div>
        `;
        renderTimetable();
        return;
    }
    
    // Check credit limits (typical max is 18-21 credits per semester)
    const droppedCourse = enrolledCourses.find(c => c.code === dropCode);
    const currentCredits = getTotalCredits();
    const creditsAfterDrop = currentCredits - (droppedCourse?.credits || 0);
    const totalCreditsAfterAdd = creditsAfterDrop + course.credits;
    
    if (totalCreditsAfterAdd > 21) {
        resultDiv.innerHTML = `
            <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid #fbbf24; padding: 15px; border-radius: 12px; color: #f59e0b;">
                <strong>⚠️ Credit Limit Warning</strong><br>
                Adding this course would result in ${totalCreditsAfterAdd} credits, which exceeds the recommended limit of 21 credits per semester.
            </div>
        `;
        renderTimetable();
        return;
    }
    
    // All checks passed - safe to swap
    const warnings = [];
    if (section.seats <= 5) {
        warnings.push(`Only ${section.seats} seat(s) remaining - register quickly!`);
    }
    if (totalCreditsAfterAdd > 18) {
        warnings.push(`Total credits will be ${totalCreditsAfterAdd} (above typical 18 credit load)`);
    }
    
    let warningHtml = '';
    if (warnings.length > 0) {
        warningHtml = `<div style="margin-top: 10px; padding: 10px; background: rgba(251, 191, 36, 0.1); border-radius: 8px; font-size: 0.9rem;">
            <strong>⚠️ Warnings:</strong><br>${warnings.join('<br>')}
        </div>`;
    }
    
    resultDiv.innerHTML = `
        <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid #10b981; padding: 15px; border-radius: 12px; color: #10b981;">
            <strong>✅ Safe to Swap</strong><br>
            <div style="margin-top: 10px; font-size: 0.9rem;">
                <strong>Dropping:</strong> ${droppedCourse?.name || 'N/A'}<br>
                <strong>Adding:</strong> ${course.name} (${section.sec})<br>
                <strong>Schedule:</strong> ${section.day} ${section.startTime} - ${section.endTime}<br>
                <strong>Location:</strong> ${section.location}<br>
                <strong>Credits:</strong> ${course.credits} (Total: ${totalCreditsAfterAdd})
            </div>
            ${warningHtml}
            <button class="btn-primary" onclick="confirmRegistration()" style="margin-top:15px; width:100%;">Confirm Drop & Add</button>
        </div>
    `;
    
    // updated timetable preview
    renderTimetable(course.name, addCode, section);
};

window.renderTimetable = (newCourseName = null, courseCode = null, newSection = null) => {
    const grid = document.getElementById('da-timetable');
    if (!grid) return;
    
    grid.innerHTML = '';

    // Time slots covering typical university hours (8:30 AM to 4:30 PM)
    const timeSlots = [
        { time: '08:30', end: '10:00' },
        { time: '10:00', end: '11:30' },
        { time: '11:30', end: '13:00' }, // Lunch break
        { time: '13:30', end: '15:00' },
        { time: '15:00', end: '16:30' }
    ];

    // Create schedule grid - initialize with empty slots
    const schedule = {};
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
        schedule[day] = {};
        timeSlots.forEach(slot => {
            schedule[day][slot.time] = null;
        });
    });

    // Populate with enrolled courses
    enrolledCourses.forEach(course => {
        if (schedule[course.day] && schedule[course.day][course.startTime] !== undefined) {
            schedule[course.day][course.startTime] = {
                name: course.name,
                section: course.section,
                time: `${course.startTime} - ${course.endTime}`,
                location: course.location,
                isNew: false
            };
        }
    });

    // Add new course if provided (preview)
    if (newCourseName && newSection) {
        if (schedule[newSection.day] && schedule[newSection.day][newSection.startTime] !== undefined) {
            schedule[newSection.day][newSection.startTime] = {
                name: newCourseName,
                section: newSection.sec,
                time: `${newSection.startTime} - ${newSection.endTime}`,
                location: newSection.location,
                isNew: true
            };
        }
    }

    // Build header
    grid.innerHTML += `<div class="time-slot" style="font-weight:700; background: var(--bg-secondary);">Time</div>`;
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
        grid.innerHTML += `<div class="day-header" style="font-weight:700; background: var(--bg-secondary);">${day}</div>`;
    });

    // Build time rows
    timeSlots.forEach((slot, slotIndex) => {
        // Time label
        const isLunch = slot.time === '11:30';
        grid.innerHTML += `<div class="time-slot" style="${isLunch ? 'background: rgba(251, 191, 36, 0.1);' : ''}">${slot.time}${isLunch ? '<br><small>Lunch</small>' : ''}</div>`;

        // Day columns
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach(day => {
            const course = schedule[day][slot.time];
            
            if (course) {
                const newClass = course.isNew ? 'new-add' : '';
                const conflictClass = course.isConflict ? 'conflict' : '';
                grid.innerHTML += `
                    <div class="class-block ${newClass} ${conflictClass}" style="
                        ${course.isNew ? 'border: 2px solid #10b981; background: rgba(16, 185, 129, 0.1);' : ''}
                        ${course.isConflict ? 'border: 2px solid #ef4444; background: rgba(239, 68, 68, 0.1);' : ''}
                        padding: 8px; border-radius: 8px; font-size: 0.85rem; cursor: pointer;
                    " title="${course.name} - ${course.section} | ${course.location}">
                        <strong style="display: block; margin-bottom: 3px;">${course.name}</strong>
                        <small style="opacity: 0.8;">${course.section}</small><br>
                        <small style="opacity: 0.7; font-size: 0.75rem;">${course.time}</small>
                        ${course.isNew ? '<br><span style="color: #10b981; font-size: 0.7rem;">✨ New</span>' : ''}
                    </div>
                `;
            } else {
                grid.innerHTML += `<div style="min-height: 60px; border: 1px dashed var(--border-color); border-radius: 4px; opacity: 0.3;"></div>`;
            }
        });
    });
};

// Initialize drop & add section
window.initDropAdd = () => {
    updateEnrolledCoursesDropdown();
    renderTimetable();
    
    // Update credit display if element exists
    const creditDisplay = document.getElementById('da-credit-display');
    if (creditDisplay) {
        creditDisplay.textContent = `Total Credits: ${getTotalCredits()}`;
    }
};

// Initialize on page load
setTimeout(() => {
    if (document.getElementById('da-timetable')) {
        initDropAdd();
    }
}, 1000);

// ==========================================
// FINANCE TRACKER LOGIC
// ==========================================

// State Variables
let totalBudget = 0;
let remainingBalance = 0;
let dailyLimit = 0;
let todaySpending = 0;
let expenses = [];
let durationDays = 30;
let isAccountLocked = false;
let lastSpendingDate = new Date().toISOString().split('T')[0];
const remainingBalanceThreshold = 0.20; // 20% for Emergency Mode

window.initFinance = () => {
    // Load state
    const storedBudget = localStorage.getItem('totalBudget');
    const storedRemaining = localStorage.getItem('remainingBalance');
    const storedDaily = localStorage.getItem('dailyLimit');
    const storedSpending = localStorage.getItem('todaySpending');
    const storedExpenses = localStorage.getItem('expenses');
    const storedLockStatus = localStorage.getItem('isAccountLocked');
    const storedLastDate = localStorage.getItem('lastSpendingDate');

    // Check if elements exist before using them
    const setupPanel = document.getElementById('finance-setup-panel');
    const dashboard = document.getElementById('finance-dashboard');

    if (!setupPanel || !dashboard) return;

    if (storedBudget) {
        totalBudget = parseFloat(storedBudget);
        remainingBalance = parseFloat(storedRemaining);
        dailyLimit = parseFloat(storedDaily);
        todaySpending = parseFloat(storedSpending || 0);
        expenses = storedExpenses ? JSON.parse(storedExpenses) : [];
        isAccountLocked = storedLockStatus === 'true';
        lastSpendingDate = storedLastDate || new Date().toISOString().split('T')[0];

        // Check if it's a new day - unlock account
        const today = new Date().toISOString().split('T')[0];
        if (lastSpendingDate !== today) {
            isAccountLocked = false;
            todaySpending = 0;
            lastSpendingDate = today;
            localStorage.setItem('isAccountLocked', 'false');
            localStorage.setItem('todaySpending', '0');
            localStorage.setItem('lastSpendingDate', today);
        }

        // Data Migration: Ensure IDs exist for legacy data
        let migrationNeeded = false;
        expenses = expenses.map((e, index) => {
            if (!e.id) {
                migrationNeeded = true;
                return { ...e, id: Date.now() + index };
            }
            return e;
        });

        if (migrationNeeded) {
            localStorage.setItem('expenses', JSON.stringify(expenses));
        }

        // Show dashboard, hide setup
        setupPanel.style.display = 'none';
        dashboard.style.display = 'block';

        updateFinanceDashboard();
    } else {
        // Show setup, hide dashboard 
        setupPanel.style.display = 'block';
        dashboard.style.display = 'none';
    }


    // Attach Listeners
    const btnSetKey = document.getElementById('btn-set-budget');
    if (btnSetKey) btnSetKey.onclick = setAllowance;

    const btnAddKey = document.getElementById('btn-add-expense');
    if (btnAddKey) btnAddKey.onclick = addExpense;

    const filterSelect = document.getElementById('history-filter');
    if (filterSelect) filterSelect.onchange = () => renderFinanceList();
};

window.setAllowance = () => {
    const allowanceInput = document.getElementById('monthly-allowance');
    const durationInput = document.getElementById('duration-days');
    const customLimitInput = document.getElementById('custom-daily-limit');

    const allowance = parseFloat(allowanceInput.value);
    const days = parseInt(durationInput.value);
    const customLimit = parseFloat(customLimitInput.value);

    if (isNaN(allowance) || allowance <= 0 || isNaN(days) || days <= 0) {
        alert("Please enter valid positive numbers for allowance and duration.");
        return;
    }

    if (isNaN(customLimit) || customLimit <= 0) {
        alert("Please enter a valid daily spending limit.");
        return;
    }

    totalBudget = allowance;
    durationDays = days;
    remainingBalance = totalBudget;
    dailyLimit = customLimit; // Use custom limit instead of auto-calculating
    todaySpending = 0;
    isAccountLocked = false;
    lastSpendingDate = new Date().toISOString().split('T')[0];

    // Persist
    localStorage.setItem('totalBudget', totalBudget);
    localStorage.setItem('remainingBalance', remainingBalance);
    localStorage.setItem('dailyLimit', dailyLimit);
    localStorage.setItem('durationDays', durationDays);
    localStorage.setItem('todaySpending', '0');
    localStorage.setItem('isAccountLocked', 'false');
    localStorage.setItem('lastSpendingDate', lastSpendingDate);

    // Switch View
    document.getElementById('finance-setup-panel').style.display = 'none';
    document.getElementById('finance-dashboard').style.display = 'block';

    updateFinanceDashboard();
};

window.quickAdd = (val) => {
    document.getElementById('expense-amount').value = val;
    addExpense();
};


window.addExpense = () => {
    // Check if account is locked
    if (isAccountLocked) {
        alert("🔒 Account Locked!\n\nYou've reached your daily spending limit. Your account will unlock tomorrow.");
        return;
    }

    const amountInput = document.getElementById('expense-amount');
    const categoryInput = document.getElementById('expense-category');

    const amount = parseFloat(amountInput.value);
    const category = categoryInput.value;

    if (isNaN(amount) || amount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    // Check if this expense would exceed daily limit
    if (todaySpending + amount > dailyLimit) {
        const wouldLock = confirm(
            `⚠️ Warning!\n\nAdding ${amount} ETB will exceed your daily limit of ${dailyLimit} ETB.\n` +
            `Current spending: ${todaySpending.toFixed(0)} ETB\n` +
            `After this: ${(todaySpending + amount).toFixed(0)} ETB\n\n` +
            `Your account will be LOCKED for today. Continue?`
        );

        if (!wouldLock) {
            return;
        }
    }

    // Add Expense
    const newExpense = {
        id: Date.now(),
        amount: amount,
        category: category,
        date: new Date().toISOString(),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    expenses.push(newExpense);

    recalculateFinance();

    // Check if we should lock the account
    if (todaySpending >= dailyLimit) {
        isAccountLocked = true;
        localStorage.setItem('isAccountLocked', 'true');
    }

    // Reset Input
    amountInput.value = '';

    // Persist
    saveFinanceState();
    updateFinanceDashboard();
};

window.deleteExpense = (id) => {
    const exp = expenses.find(e => e.id === id);
    if (!exp) return; // Should not happen

    if (!confirm(`Are you sure you want to delete this expense?\n\n${exp.category}: ${exp.amount} ETB`)) return;

    expenses = expenses.filter(e => e.id !== id);
    recalculateFinance();
    saveFinanceState();
    updateFinanceDashboard();
};

window.recalculateFinance = () => {
    // Recalculate totals from the source of truth (expenses list)
    // Implicit assumption: 'dailyLimit' is static based on budget/duration.
    // 'todaySpending' should ideally be filtered by date.
    const todayStr = new Date().toISOString().split('T')[0];

    todaySpending = expenses.reduce((sum, exp) => {
        const expDate = exp.date ? exp.date.split('T')[0] : todayStr;
        return expDate === todayStr ? sum + exp.amount : sum;
    }, 0);

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    remainingBalance = totalBudget - totalSpent;
};

window.saveFinanceState = () => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('todaySpending', todaySpending);
    localStorage.setItem('remainingBalance', remainingBalance);
};

window.exportToCSV = () => {
    if (expenses.length === 0) {
        alert("No expenses to export.");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Date,Time,Category,Amount (ETB)\r\n";

    expenses.forEach(e => {
        const dateStr = e.date ? e.date.split('T')[0] : "N/A";
        const timeStr = e.timestamp || "N/A";
        const row = `${dateStr},${timeStr},${e.category},${e.amount}`;
        csvContent += row + "\r\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "finance_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

window.updateFinanceDashboard = () => {
    // Displays
    document.getElementById('total-budget-display').textContent = `${totalBudget.toFixed(0)} ETB`;
    document.getElementById('remaining-balance-display').textContent = `${remainingBalance.toFixed(0)} ETB`;
    document.getElementById('daily-limit-display').textContent = `${dailyLimit.toFixed(0)} ETB`;
    document.getElementById('today-spending-display').textContent = `${todaySpending.toFixed(0)} ETB`;

    // Update Lock UI
    const lockStatus = document.getElementById('account-lock-status');
    const addExpenseBtn = document.getElementById('btn-add-expense');
    const expenseAmount = document.getElementById('expense-amount');
    const expenseCategory = document.getElementById('expense-category');
    const quickBtns = document.querySelectorAll('.quick-btns button');

    if (isAccountLocked) {
        lockStatus.style.display = 'block';
        addExpenseBtn.disabled = true;
        addExpenseBtn.style.opacity = '0.5';
        addExpenseBtn.style.cursor = 'not-allowed';
        expenseAmount.disabled = true;
        expenseCategory.disabled = true;
        quickBtns.forEach(btn => {
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.style.cursor = 'not-allowed';
        });
    } else {
        lockStatus.style.display = 'none';
        addExpenseBtn.disabled = false;
        addExpenseBtn.style.opacity = '1';
        addExpenseBtn.style.cursor = 'pointer';
        expenseAmount.disabled = false;
        expenseCategory.disabled = false;
        quickBtns.forEach(btn => {
            btn.disabled = false;
            btn.style.opacity = '1';
            btn.style.cursor = 'pointer';
        });
    }

    checkFinanceWarnings();
    renderFinanceList();
};

// updateDerivedStats function removed - savings goal and financial health features deleted

window.checkFinanceWarnings = () => {
    const warningBox = document.getElementById('warning-box');
    const warningMessage = document.getElementById('warning-message');
    const spendDisplay = document.getElementById('today-spending-display');
    const balDisplay = document.getElementById('remaining-balance-display');

    warningBox.style.display = 'none';
    spendDisplay.style.color = '#ef4444';
    balDisplay.style.color = '#10b981';

    if (todaySpending > dailyLimit) {
        const excess = todaySpending - dailyLimit;
        warningBox.style.display = 'block';
        warningBox.style.borderColor = '#ef4444';
        warningBox.style.background = 'rgba(239, 68, 68, 0.1)';
        warningBox.style.color = '#ef4444';
        warningMessage.innerHTML = `⚠️ **Daily Limit Exceeded!** Over by <strong>${excess.toFixed(0)} ETB</strong>.`;
    } else if (todaySpending > dailyLimit * 0.75) {
        warningBox.style.display = 'block';
        warningBox.style.borderColor = '#f59e0b';
        warningBox.style.background = 'rgba(245, 158, 11, 0.1)';
        warningBox.style.color = '#f59e0b';
        warningMessage.innerHTML = "⚠️ **Approaching Limit!** Spend carefully.";
    }

    const percentageRemaining = remainingBalance / totalBudget;
    if (percentageRemaining < remainingBalanceThreshold) {
        balDisplay.style.color = '#ef4444';
        if (warningBox.style.display === 'none') {
            warningBox.style.display = 'block';
            warningBox.style.borderColor = '#ef4444';
            warningBox.style.color = '#ef4444';
            warningMessage.innerHTML = '🟥 **EMERGENCY MODE!** Balance < 20%. Avoid non-essentials.';
        }
    }
};

window.renderFinanceList = () => {
    const list = document.getElementById('expense-list');
    const filterSelect = document.getElementById('history-filter');
    const filter = filterSelect ? filterSelect.value : 'all';

    // 1. Transaction List Logic
    list.innerHTML = '';
    let filtered = [...expenses];

    // Filter Logic
    const todayStr = new Date().toISOString().split('T')[0];
    const monthStr = todayStr.substring(0, 7);

    if (filter === 'today') {
        filtered = filtered.filter(e => (e.date && e.date.startsWith(todayStr)));
    } else if (filter === 'month') {
        filtered = filtered.filter(e => (e.date && e.date.startsWith(monthStr)));
    }

    // Sort Newest First
    filtered.sort((a, b) => {
        const da = a.date ? new Date(a.date) : new Date();
        const db = b.date ? new Date(b.date) : new Date();
        return db - da;
    });

    if (filtered.length === 0) {
        list.innerHTML = '<li style="color: var(--text-secondary); padding: 15px; text-align: center;">No transactions found.</li>';
    } else {
        const categoryIcons = {
            'Food': '🍔',
            'Transport': '🚕',
            'Printing': '🖨️',
            'Data': '📶',
            'Entertainment': '🎬',
            'Other': '📦'
        };

        filtered.forEach(exp => {
            const li = document.createElement('li');
            li.style.display = 'flex'; // Ensure flex behavior for new CSS

            const icon = categoryIcons[exp.category] || '💸';
            const dateLabel = exp.date ? exp.date.split('T')[0] : 'Total';

            li.innerHTML = `
                <div style="display: flex; align-items: center;">
                    <div class="trans-icon">${icon}</div>
                    <div>
                        <div style="font-weight: 600; color: var(--text-primary);">${exp.category}</div>
                        <div style="font-size: 0.8rem; color: var(--text-secondary);">${dateLabel}</div>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span style="font-weight: 700; color: var(--text-primary);">- ${exp.amount.toFixed(0)} ETB</span>
                    <button class="list-action-btn" title="Delete" onclick="deleteExpense(${exp.id})">
                        🗑️
                    </button>
                </div>
            `;
            list.appendChild(li);
        });
    }

    // 2. Doughnut Chart Logic
    const breakdown = filtered.reduce((acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
        return acc;
    }, {});

    const chart = document.getElementById('spending-doughnut');
    const legend = document.getElementById('chart-legend');

    if (chart && legend) {
        legend.innerHTML = ''; // Clear legend

        if (filtered.length === 0) {
            chart.style.background = 'conic-gradient(var(--border-color) 0% 100%)';
            legend.innerHTML = '<span style="color: var(--text-secondary);">No data</span>';
        } else {
            const totalShown = filtered.reduce((s, e) => s + e.amount, 0);

            const colors = {
                'Food': '#10b981',      // Green
                'Transport': '#f59e0b', // Amber
                'Printing': '#3b82f6',  // Blue
                'Data': '#8b5cf6',      // Purple
                'Entertainment': '#ec4899', // Pink
                'Other': '#64748b'      // Slate
            };

            // Build Conic Gradient String
            let gradientStr = [];
            let currentPct = 0;

            for (const [cat, val] of Object.entries(breakdown)) {
                if (val === 0) continue;

                const pct = (val / totalShown) * 100;
                const endPct = currentPct + pct;
                const color = colors[cat] || colors['Other'];

                gradientStr.push(`${color} ${currentPct}% ${endPct}%`);

                // Add Legend Item
                legend.innerHTML += `
                    <div class="legend-item">
                        <div class="legend-color" style="background: ${color};"></div>
                        <span>${cat}: ${val.toFixed(0)} ETB (${pct.toFixed(0)}%)</span>
                    </div>
                `;

                currentPct = endPct;
            }

            chart.style.background = `conic-gradient(${gradientStr.join(', ')})`;
        }
    }
};

// Start Finance
setTimeout(initFinance, 500);

// ==========================================
// EXAMS & ANNOUNCEMENTS LOGIC
// ==========================================

// Sample Data
let exams = [
    {
        id: 1,
        course: "Applied Mathematics II",
        type: "Final",
        date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: "09:00",
        location: "Hall 204",
        group: "freshman"
    },
    {
        id: 4,
        course: "Engineering Mechanics",
        type: "Midterm",
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: "12:00",
        location: "Main Hall 1",
        group: "engineering"
    },
    {
        id: 2,
        course: "Data Structures",
        type: "Midterm",
        date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: "14:00",
        location: "Lab 3",
        group: "applied"
    },
    {
        id: 3,
        course: "Database Systems",
        type: "Quiz",
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        time: "11:00",
        location: "Room 105",
        group: "applied"
    }
];

let results = [
    { course: "Applied Math I", type: "Final", grade: "A", date: "2024-12-01", status: "Passed" },
    { course: "Programming I", type: "Midterm", grade: "B+", date: "2024-11-15", status: "Passed" },
    { course: "Physics", type: "Final", grade: "B", date: "2024-12-05", status: "Passed" }
];

let pastPapers = [
    { id: 1, course: "Applied Math II", year: "2024", type: "midterm", title: "Midterm 2024" },
    { id: 2, course: "Data Structures", year: "2023", type: "final", title: "Final 2023" },
    { id: 3, course: "Database Systems", year: "2024", type: "midterm", title: "Midterm 2024" },
    { id: 4, course: "Programming II", year: "2023", type: "final", title: "Final 2023" }
];

let announcements = [
    {
        id: 1,
        title: "Midterm Results Released",
        content: "Midterm examination results for all courses are now available. Check the Results tab to view your performance.",
        category: "result",
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        read: false
    },
    {
        id: 2,
        title: "Exam Schedule Updated",
        content: "The final exam schedule has been updated. Please check your exam dates and times in the Exam Schedule tab.",
        category: "exam",
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "high",
        read: false
    },
    {
        id: 3,
        title: "Library Hours Extended",
        content: "During exam period, the library will be open 24/7 starting next week.",
        category: "general",
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        priority: "normal",
        read: true
    }
];

// Tab Switching
window.switchExamTab = (tabName) => {
    // Update tab buttons
    document.querySelectorAll('.exam-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Update tab content
    document.querySelectorAll('.exam-tab-content').forEach(content => {
        content.classList.remove('active');
        content.style.display = 'none';
    });
    const activeTab = document.getElementById(`exam-tab-${tabName}`);
    activeTab.style.display = 'block';
    activeTab.classList.add('active');

    // Load content based on tab
    if (tabName === 'schedule') renderExamSchedule();
    if (tabName === 'results') renderResults();
    if (tabName === 'papers') renderPastPapers();
    if (tabName === 'announcements') renderAnnouncements();
};

// Calculate urgency level
function calculateUrgency(examDate) {
    const now = new Date();
    const exam = new Date(examDate);
    const diffDays = Math.ceil((exam - now) / (1000 * 60 * 60 * 24));

    if (diffDays <= 1) return 'danger';
    if (diffDays <= 3) return 'warning';
    return 'safe';
}

// Calculate countdown
function calculateCountdown(examDate, examTime) {
    const now = new Date();
    const exam = new Date(`${examDate}T${examTime}`);
    const diff = exam - now;

    if (diff <= 0) return 'Exam Started';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

// Render Exam Schedule (split by track)
window.renderExamSchedule = () => {
    const groups = [
        { id: 'freshman', grid: document.getElementById('exams-grid-freshman'), empty: document.getElementById('exams-empty-freshman') },
        { id: 'engineering', grid: document.getElementById('exams-grid-engineering'), empty: document.getElementById('exams-empty-engineering') },
        { id: 'applied', grid: document.getElementById('exams-grid-applied'), empty: document.getElementById('exams-empty-applied') }
    ];

    groups.forEach(group => {
        const grid = group.grid;
        const empty = group.empty;
        if (!grid || !empty) return;

        const items = exams.filter(e => (e.group || 'freshman') === group.id);

        if (items.length === 0) {
            grid.style.display = 'none';
            empty.style.display = 'block';
            grid.innerHTML = '';
            return;
        }

        grid.style.display = 'grid';
        empty.style.display = 'none';
        grid.innerHTML = '';

        items.forEach(exam => {
            const urgency = calculateUrgency(exam.date);
            const countdown = calculateCountdown(exam.date, exam.time);

            const card = document.createElement('div');
            card.className = `exam-card urgency-${urgency}`;
            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 15px;">
                    <div>
                        <h3 style="font-size: 1.2rem; font-weight: 700; color: var(--text-primary); margin-bottom: 5px;">${exam.course}</h3>
                        <span class="badge ${urgency === 'danger' ? 'danger' : urgency === 'warning' ? 'warning' : 'success'}">${exam.type}</span>
                    </div>
                    <button onclick="deleteExam(${exam.id})" style="background: none; color: var(--text-secondary); font-size: 1.2rem; padding: 5px; border: none; cursor: pointer;" title="Delete">🗑️</button>
                </div>
                <div class="exam-countdown">${countdown}</div>
                <div style="color: var(--text-secondary); font-size: 0.9rem;">
                    <div style="margin-bottom: 5px;">📅 ${new Date(exam.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                    <div style="margin-bottom: 5px;">🕐 ${exam.time}</div>
                    <div>📍 ${exam.location}</div>
                </div>
            `;
            grid.appendChild(card);
        });
    });

    // Update countdowns every minute
    if (window.examCountdownInterval) clearInterval(window.examCountdownInterval);
    window.examCountdownInterval = setInterval(renderExamSchedule, 60000);
};

// Modal Functions
window.showAddExamModal = (group = 'freshman') => {
    document.getElementById('add-exam-modal').style.display = 'flex';
    const groupSelect = document.getElementById('new-exam-group');
    if (groupSelect) groupSelect.value = group;
};

window.closeAddExamModal = () => {
    document.getElementById('add-exam-modal').style.display = 'none';
    // Clear inputs
    document.getElementById('new-exam-course').value = '';
    document.getElementById('new-exam-date').value = '';
    document.getElementById('new-exam-time').value = '';
    document.getElementById('new-exam-location').value = '';
    const groupSelect = document.getElementById('new-exam-group');
    if (groupSelect) groupSelect.value = 'freshman';
};

window.addExam = () => {
    const course = document.getElementById('new-exam-course').value;
    const type = document.getElementById('new-exam-type').value;
    const date = document.getElementById('new-exam-date').value;
    const time = document.getElementById('new-exam-time').value;
    const location = document.getElementById('new-exam-location').value;
    const group = document.getElementById('new-exam-group').value || 'freshman';

    if (!course || !date || !time || !location) {
        alert('Please fill in all fields');
        return;
    }

    const newExam = {
        id: Date.now(),
        course,
        type,
        date,
        time,
        location,
        group
    };

    exams.push(newExam);
    exams.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    renderExamSchedule();
    closeAddExamModal();
};

window.deleteExam = (id) => {
    if (confirm('Are you sure you want to delete this exam?')) {
        exams = exams.filter(e => e.id !== id);
        renderExamSchedule();
    }
};

// Render Results
window.renderResults = () => {
    const tbody = document.getElementById('results-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 40px;">No results available yet.</td></tr>';
        return;
    }

    results.forEach(result => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${result.course}</strong></td>
            <td>${result.type}</td>
            <td><span style="font-weight: 700; color: var(--primary-color);">${result.grade}</span></td>
            <td>${new Date(result.date).toLocaleDateString()}</td>
            <td><span class="badge success">${result.status}</span></td>
        `;
        tbody.appendChild(tr);
    });
};

window.filterResults = () => {
    // Placeholder for filtering logic
    renderResults();
};

// Render Past Papers
window.renderPastPapers = () => {
    const list = document.getElementById('papers-list');
    if (!list) return;

    list.innerHTML = '';

    if (pastPapers.length === 0) {
        list.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 60px; color: var(--text-secondary);">No past papers available.</div>';
        return;
    }

    pastPapers.forEach(paper => {
        const card = document.createElement('div');
        card.className = 'paper-card';
        card.innerHTML = `
            <div class="paper-icon">📄</div>
            <div class="paper-title">${paper.course}</div>
            <div class="paper-meta">
                <div>${paper.title}</div>
                <div style="margin-top: 5px;">${paper.year} � ${paper.type.charAt(0).toUpperCase() + paper.type.slice(1)}</div>
            </div>
            <button class="btn-primary" style="width: 100%; margin-top: 15px; padding: 8px;" onclick="alert('Download feature coming soon!')">Download PDF</button>
        `;
        list.appendChild(card);
    });
};

window.searchPapers = () => {
    const searchTerm = document.getElementById('papers-search').value.toLowerCase();
    const filtered = pastPapers.filter(p => p.course.toLowerCase().includes(searchTerm));
    
    const list = document.getElementById('papers-list');
    list.innerHTML = '';
    
    filtered.forEach(paper => {
        const card = document.createElement('div');
        card.className = 'paper-card';
        card.innerHTML = `
            <div class="paper-icon">📄</div>
            <div class="paper-title">${paper.course}</div>
            <div class="paper-meta">
                <div>${paper.title}</div>
                <div style="margin-top: 5px;">${paper.year} � ${paper.type.charAt(0).toUpperCase() + paper.type.slice(1)}</div>
            </div>
            <button class="btn-primary" style="width: 100%; margin-top: 15px; padding: 8px;" onclick="alert('Download feature coming soon!')">Download PDF</button>
        `;
        list.appendChild(card);
    });
};

window.filterPapers = () => {
    const yearFilter = document.getElementById('papers-year-filter').value;
    const typeFilter = document.getElementById('papers-type-filter').value;
    
    let filtered = pastPapers;
    
    if (yearFilter !== 'all') {
        filtered = filtered.filter(p => p.year === yearFilter);
    }
    
    if (typeFilter !== 'all') {
        filtered = filtered.filter(p => p.type === typeFilter);
    }
    
    const list = document.getElementById('papers-list');
    list.innerHTML = '';
    
    filtered.forEach(paper => {
        const card = document.createElement('div');
        card.className = 'paper-card';
        card.innerHTML = `
            <div class="paper-icon">📄</div>
            <div class="paper-title">${paper.course}</div>
            <div class="paper-meta">
                <div>${paper.title}</div>
                <div style="margin-top: 5px;">${paper.year} � ${paper.type.charAt(0).toUpperCase() + paper.type.slice(1)}</div>
            </div>
            <button class="btn-primary" style="width: 100%; margin-top: 15px; padding: 8px;" onclick="alert('Download feature coming soon!')">Download PDF</button>
        `;
        list.appendChild(card);
    });
};

// Render Announcements
window.renderAnnouncements = () => {
    const feed = document.getElementById('announcements-feed');
    if (!feed) return;

    feed.innerHTML = '';

    if (announcements.length === 0) {
        feed.innerHTML = '<div style="text-align: center; padding: 60px; color: var(--text-secondary);">No announcements at this time.</div>';
        return;
    }

    announcements.forEach(ann => {
        const card = document.createElement('div');
        card.className = `announcement-card ${ann.priority === 'high' ? 'pinned' : ''} ${!ann.read ? 'unread' : ''}`;
        
        const timeAgo = getTimeAgo(new Date(ann.date));
        const categoryIcon = {
            exam: '📝',
            result: '📊',
            schedule: '📅',
            general: '📢'
        }[ann.category] || '📢';

        card.innerHTML = `
            <div class="announcement-header">
                <div>
                    ${ann.priority === 'high' ? '<span class="badge danger" style="margin-bottom: 10px; display: inline-block;">📌 Pinned</span>' : ''}
                    <div class="announcement-title">${ann.title}</div>
                    <div class="announcement-meta">
                        <span>${categoryIcon} ${ann.category.charAt(0).toUpperCase() + ann.category.slice(1)}</span>
                        <span>�</span>
                        <span>${timeAgo}</span>
                    </div>
                </div>
                ${!ann.read ? '<div style="width: 8px; height: 8px; background: var(--primary-color); border-radius: 50%;"></div>' : ''}
            </div>
            <div class="announcement-content">${ann.content}</div>
        `;
        
        card.onclick = () => markAsRead(ann.id);
        feed.appendChild(card);
    });
};

function getTimeAgo(date) {
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
}

function markAsRead(id) {
    const ann = announcements.find(a => a.id === id);
    if (ann) {
        ann.read = true;
        renderAnnouncements();
    }
}

window.filterAnnouncements = () => {
    const filter = document.getElementById('announcements-filter').value;
    
    const feed = document.getElementById('announcements-feed');
    feed.innerHTML = '';
    
    const filtered = filter === 'all' ? announcements : announcements.filter(a => a.category === filter);
    
    filtered.forEach(ann => {
        const card = document.createElement('div');
        card.className = `announcement-card ${ann.priority === 'high' ? 'pinned' : ''} ${!ann.read ? 'unread' : ''}`;
        
        const timeAgo = getTimeAgo(new Date(ann.date));
        const categoryIcon = {
            exam: '📝',
            result: '📊',
            schedule: '📅',
            general: '📢'
        }[ann.category] || '📢';

        card.innerHTML = `
            <div class="announcement-header">
                <div>
                    ${ann.priority === 'high' ? '<span class="badge danger" style="margin-bottom: 10px; display: inline-block;">📌 Pinned</span>' : ''}
                    <div class="announcement-title">${ann.title}</div>
                    <div class="announcement-meta">
                        <span>${categoryIcon} ${ann.category.charAt(0).toUpperCase() + ann.category.slice(1)}</span>
                        <span>�</span>
                        <span>${timeAgo}</span>
                    </div>
                </div>
                ${!ann.read ? '<div style="width: 8px; height: 8px; background: var(--primary-color); border-radius: 50%;"></div>' : ''}
            </div>
            <div class="announcement-content">${ann.content}</div>
        `;
        
        card.onclick = () => markAsRead(ann.id);
        feed.appendChild(card);
    });
};

// Initialize exams section
setTimeout(() => {
    if (document.getElementById('exam-tab-schedule')) {
        renderExamSchedule();
    }
}, 1000);
