// CPUT SmartSchedule - Main Application
class CPUTSmartSchedule {
    constructor() {
        this.init();
    }

    init() {
        // Elements
        this.elements = {
            loginScreen: document.getElementById('login-screen'),
            appScreen: document.getElementById('app-screen'),
            loginBtn: document.getElementById('login-btn'),
            logoutBtn: document.getElementById('logout-btn'),
            studentGroup: document.getElementById('student-group'),
            classesContainer: document.getElementById('classes-container'),
            daySlider: document.getElementById('day-slider'),
            prevDayBtn: document.getElementById('prev-day'),
            nextDayBtn: document.getElementById('next-day'),
            currentDayTitle: document.getElementById('current-day-title'),
            currentDayDate: document.getElementById('current-day-date'),
            greeting: document.getElementById('greeting'),
            studentInfo: document.getElementById('student-info'),
            currentDate: document.getElementById('current-date'),
            loadingOverlay: document.getElementById('loading-overlay'),
            toast: document.getElementById('toast'),
            toastMessage: document.getElementById('toast-message'),
            featureModal: document.getElementById('feature-modal'),
            closeModal: document.getElementById('close-modal'),
            modalTitle: document.getElementById('modal-title'),
            modalDescription: document.getElementById('modal-description'),
            modalIcon: document.getElementById('modal-icon')
        };

        // State
        this.state = {
            isLoggedIn: false,
            currentGroup: null,
            currentStudent: null,
            schedule: [],
            currentDayIndex: 0,
            daysData: []
        };

        // Days of Week
        this.daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        
        // Feature Descriptions
        this.featureData = {
            schedule: {
                title: 'Smart Schedule',
                icon: 'fa-calendar-alt',
                description: 'View your daily class schedule with real-time updates. See current, upcoming, and completed classes at a glance.'
            },
            notifications: {
                title: 'Smart Notifications',
                icon: 'fa-bell',
                description: 'Get reminders before classes, important announcements from lecturers, and campus-wide alerts.'
            },
            analytics: {
                title: 'Learning Analytics',
                icon: 'fa-chart-line',
                description: 'Track your attendance, view academic progress, and get personalized study recommendations.'
            },
            campus: {
                title: 'Campus Navigation',
                icon: 'fa-map-marked-alt',
                description: 'Find your way around campus with interactive maps and directions to classrooms and facilities.'
            },
            resources: {
                title: 'Learning Resources',
                icon: 'fa-book',
                description: 'Access course materials, lecture notes, assignments, and digital library resources.'
            },
            profile: {
                title: 'Student Profile',
                icon: 'fa-user',
                description: 'Manage your personal information, academic records, and communication preferences.'
            }
        };

        // Sample Teachers
        this.teachers = [
            { id: 'T001', name: 'Prof. Sarah Johnson', subject: 'Computer Networks', email: 's.johnson@cput.ac.za', phone: '021 959 1234' },
            { id: 'T002', name: 'Dr. Michael Chen', subject: 'Database Systems', email: 'm.chen@cput.ac.za', phone: '021 959 5678' },
            { id: 'T003', name: 'Dr. Amina Patel', subject: 'Software Engineering', email: 'a.patel@cput.ac.za', phone: '021 959 9012' },
            { id: 'T004', name: 'Prof. James Wilson', subject: 'AI Fundamentals', email: 'j.wilson@cput.ac.za', phone: '021 959 3456' },
            { id: 'T005', name: 'Dr. Thabo Molefe', subject: 'Web Development', email: 't.molefe@cput.ac.za', phone: '021 959 7890' }
        ];

        // Sample Rooms
        this.rooms = [
            'Lab 301, Engineering Building',
            'Room 205, Science Block',
            'Lecture Hall 3, Main Campus',
            'Computer Lab 4, IT Building',
            'Seminar Room 1, Library Complex'
        ];

        // Sample Modules based on group
        this.modulesByGroup = {
            'IT': ['Computer Networks', 'Database Systems', 'Software Engineering', 'Web Development', 'AI Fundamentals', 'Mobile Development', 'Cybersecurity'],
            'ENG': ['Engineering Mathematics', 'Mechanical Design', 'Thermodynamics', 'Materials Science', 'Electrical Circuits', 'Civil Engineering'],
            'BUS': ['Business Management', 'Accounting Principles', 'Marketing Strategy', 'Economics', 'Financial Analysis', 'Business Law']
        };

        this.bindEvents();
        this.updateTimeAndGreeting();
        this.loadFromStorage();
        this.checkOnlineStatus();
        this.checkServiceWorker();
    }

    bindEvents() {
        // Login
        this.elements.loginBtn.addEventListener('click', () => this.handleLogin());
        this.elements.studentGroup.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });

        // Logout
        this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());

        // Day Navigation
        this.elements.prevDayBtn.addEventListener('click', () => this.navigateDay(-1));
        this.elements.nextDayBtn.addEventListener('click', () => this.navigateDay(1));

        // Feature Icons (Login Screen)
        document.querySelectorAll('.feature-icon').forEach(icon => {
            icon.addEventListener('click', (e) => {
                const feature = e.currentTarget.dataset.feature;
                this.showFeatureModal(feature);
            });
        });

        // Bottom Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.handleNavigation(view, e.currentTarget);
            });
        });

        // Modal Close
        this.elements.closeModal.addEventListener('click', () => {
            this.elements.featureModal.classList.add('hidden');
        });

        // Close modal on outside click
        this.elements.featureModal.addEventListener('click', (e) => {
            if (e.target === this.elements.featureModal) {
                this.elements.featureModal.classList.add('hidden');
            }
        });

        // Swipe functionality for days
        let touchStartX = 0;
        let touchEndX = 0;
        
        this.elements.classesContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        this.elements.classesContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        });
    }

    async handleLogin() {
        const group = this.elements.studentGroup.value.trim().toUpperCase();
        
        if (!group) {
            this.showToast('Please enter your group number', 'warning');
            return;
        }

        this.showLoading(true);

        // Simulate API call
        setTimeout(() => {
            const studentData = this.generateStudentData(group);
            
            if (studentData) {
                this.state.currentGroup = group;
                this.state.currentStudent = studentData;
                this.state.isLoggedIn = true;
                
                // Save to storage
                localStorage.setItem('cput_student_group', group);
                localStorage.setItem('cput_student_data', JSON.stringify(studentData));
                
                // Switch screens
                this.elements.loginScreen.classList.add('hidden');
                this.elements.appScreen.classList.remove('hidden');
                
                // Update UI
                this.updateStudentInfo();
                this.generateWeeklySchedule();
                this.renderDaySlider();
                this.renderSchedule();
                
                this.showToast(`Welcome, ${studentData.name}! Schedule loaded.`, 'success');
            } else {
                this.showToast('Invalid group number. Try: IT2023-456, ENG24-123', 'error');
            }
            
            this.showLoading(false);
        }, 1200);
    }

    generateStudentData(group) {
        // Determine program from group prefix
        let program = 'Information Technology';
        let avatarSeed = group;
        
        if (group.includes('ENG')) {
            program = 'Engineering';
        } else if (group.includes('BUS')) {
            program = 'Business Studies';
        }
        
        // Random student names
        const names = [
            'Thabo Molefe', 'Lerato Nkosi', 'Sipho Dlamini', 
            'Nomsa Khumalo', 'John Smith', 'Sarah Johnson',
            'Michael Chen', 'Amina Patel', 'James Wilson'
        ];
        
        return {
            group: group,
            name: names[Math.floor(Math.random() * names.length)],
            program: program,
            year: group.includes('2023') ? 2023 : 2024,
            semester: 1,
            campus: 'Bellville Campus',
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=003366`
        };
    }

    generateWeeklySchedule() {
        const today = new Date();
        const currentDayIndex = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Generate 5 days (Monday to Friday)
        this.state.daysData = [];
        
        for (let i = 1; i <= 5; i++) { // Monday (1) to Friday (5)
            const dayOffset = i <= currentDayIndex ? i - currentDayIndex : i - currentDayIndex;
            const date = new Date(today);
            date.setDate(today.getDate() + dayOffset);
            
            const dayData = {
                name: this.daysOfWeek[i],
                date: date,
                formattedDate: date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }),
                classes: this.generateDayClasses(i)
            };
            
            this.state.daysData.push(dayData);
        }
        
        // Set current day to today if it's a weekday, otherwise Monday
        const todayIndex = this.state.daysData.findIndex(d => 
            d.date.getDate() === today.getDate() && 
            d.date.getMonth() === today.getMonth()
        );
        this.state.currentDayIndex = todayIndex >= 0 ? todayIndex : 0;
    }

    generateDayClasses(dayIndex) {
        const classes = [];
        const program = this.state.currentGroup.includes('IT') ? 'IT' : 
                       this.state.currentGroup.includes('ENG') ? 'ENG' : 'BUS';
        const modules = this.modulesByGroup[program] || this.modulesByGroup['IT'];
        
        // Generate 5-7 classes per day
        const classCount = 5 + Math.floor(Math.random() * 3); // 5 to 7 classes
        
        for (let i = 0; i < classCount; i++) {
            const startHour = 8 + (i * 1.5); // 8:00, 9:30, 11:00, etc.
            const endHour = startHour + 1.5;
            
            const moduleIndex = (dayIndex * 3 + i) % modules.length;
            const teacherIndex = (dayIndex + i) % this.teachers.length;
            const roomIndex = (dayIndex * 2 + i) % this.rooms.length;
            
            const startTime = `${Math.floor(startHour).toString().padStart(2, '0')}:${startHour % 1 === 0 ? '00' : '30'}`;
            const endTime = `${Math.floor(endHour).toString().padStart(2, '0')}:${endHour % 1 === 0 ? '00' : '30'}`;
            
            const classData = {
                id: `C${dayIndex}${i}`,
                module: modules[moduleIndex],
                code: `${program}${100 + i}`,
                teacher: this.teachers[teacherIndex],
                time: `${startTime} - ${endTime}`,
                room: this.rooms[roomIndex],
                type: i % 3 === 0 ? 'Lecture' : (i % 3 === 1 ? 'Lab' : 'Tutorial'),
                status: this.getClassStatus(dayIndex, startHour)
            };
            
            classes.push(classData);
        }
        
        // Sort by time
        return classes.sort((a, b) => {
            const aTime = parseInt(a.time.split(':')[0]);
            const bTime = parseInt(b.time.split(':')[0]);
            return aTime - bTime;
        });
    }

    getClassStatus(dayIndex, startHour) {
        const now = new Date();
        const currentDay = now.getDay(); // 0 = Sunday
        const currentHour = now.getHours() + (now.getMinutes() / 60);
        
        // Adjust dayIndex (1=Monday) to match Date.getDay() format
        const classDay = dayIndex;
        
        if (classDay !== currentDay) {
            if (classDay < currentDay) return 'completed';
            return 'upcoming';
        }
        
        // Same day
        if (currentHour >= startHour && currentHour < startHour + 1.5) {
            return 'current';
        } else if (currentHour >= startHour + 1.5) {
            return 'completed';
        } else {
            return 'upcoming';
        }
    }

    renderDaySlider() {
        this.elements.daySlider.innerHTML = '';
        
        this.state.daysData.forEach((day, index) => {
            const dayElement = document.createElement('div');
            dayElement.className = `flex-shrink-0 w-1/5 text-center px-2`;
            dayElement.innerHTML = `
                <div class="py-2 rounded-lg cursor-pointer transition ${index === this.state.currentDayIndex ? 'bg-cput-blue text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}"
                     onclick="app.goToDay(${index})">
                    <div class="text-xs font-medium">${day.name.substring(0, 3)}</div>
                    <div class="text-lg font-bold">${day.date.getDate()}</div>
                    <div class="text-xs opacity-75">${day.date.toLocaleDateString('en-US', { month: 'short' })}</div>
                </div>
            `;
            this.elements.daySlider.appendChild(dayElement);
        });
        
        // Position slider to show current day
        this.updateSliderPosition();
    }

    updateSliderPosition() {
        const slideWidth = 20; // 20% per day (5 days = 100%)
        const offset = -(this.state.currentDayIndex * slideWidth);
        this.elements.daySlider.style.transform = `translateX(${offset}%)`;
    }

    renderSchedule() {
        const currentDay = this.state.daysData[this.state.currentDayIndex];
        if (!currentDay) return;
        
        // Update day title
        this.elements.currentDayTitle.textContent = `${currentDay.name}'s Classes`;
        this.elements.currentDayDate.textContent = currentDay.formattedDate;
        
        // Update date in header
        this.elements.currentDate.textContent = currentDay.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        // Render classes
        this.elements.classesContainer.innerHTML = '';
        
        if (currentDay.classes.length === 0) {
            this.elements.classesContainer.innerHTML = `
                <div class="text-center py-12">
                    <i class="fas fa-calendar-times text-4xl text-gray-300 mb-4"></i>
                    <p class="text-gray-600">No classes scheduled for ${currentDay.name}</p>
                </div>
            `;
            return;
        }
        
        currentDay.classes.forEach(cls => {
            const classCard = this.createClassCard(cls);
            this.elements.classesContainer.appendChild(classCard);
        });
    }

    createClassCard(cls) {
        const card = document.createElement('div');
        card.className = `bg-white rounded-xl p-4 shadow hover-card border-l-4 ${
            cls.status === 'current' ? 'border-status-current' :
            cls.status === 'upcoming' ? 'border-status-upcoming' :
            'border-status-completed'
        }`;
        
        const statusText = cls.status === 'current' ? 'Live Now' :
                          cls.status === 'upcoming' ? 'Upcoming' : 'Completed';
        
        const statusColor = cls.status === 'current' ? 'status-current' :
                           cls.status === 'upcoming' ? 'status-upcoming' : 'status-completed';
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <div>
                    <span class="status-badge ${statusColor}">
                        <i class="fas ${cls.status === 'current' ? 'fa-play-circle' : cls.status === 'upcoming' ? 'fa-clock' : 'fa-check-circle'} mr-1"></i>
                        ${statusText}
                    </span>
                    <span class="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">${cls.type}</span>
                </div>
                <div class="text-right">
                    <div class="font-semibold text-gray-800">${cls.time}</div>
                    <div class="text-xs text-gray-500">${cls.code}</div>
                </div>
            </div>
            
            <h3 class="font-bold text-lg text-gray-800 mb-2">${cls.module}</h3>
            
            <div class="flex items-center text-gray-600 mb-3">
                <i class="fas fa-map-marker-alt mr-2"></i>
                <span>${cls.room}</span>
            </div>
            
            <div class="flex items-center justify-between mb-4">
                <div class="flex items-center">
                    <div class="w-10 h-10 rounded-full bg-cput-blue/10 flex items-center justify-center text-cput-blue mr-3">
                        <i class="fas fa-chalkboard-teacher"></i>
                    </div>
                    <div>
                        <div class="font-medium text-gray-800">${cls.teacher.name}</div>
                        <div class="text-xs text-gray-500">${cls.teacher.subject}</div>
                    </div>
                </div>
                <button class="teacher-btn px-3 py-2 bg-cput-blue text-white rounded-lg text-sm hover:bg-cput-dark transition"
                        data-teacher-id="${cls.teacher.id}">
                    <i class="fas fa-info-circle mr-1"></i> Info
                </button>
            </div>
            
            ${cls.status === 'upcoming' ? `
            <button class="join-btn w-full py-3 bg-gradient-to-r from-cput-blue to-cput-accent text-white rounded-lg font-medium hover:opacity-90 transition">
                <i class="fas fa-video mr-2"></i> Join Virtual Class
            </button>
            ` : ''}
        `;
        
        // Add event listeners
        const teacherBtn = card.querySelector('.teacher-btn');
        teacherBtn.addEventListener('click', () => this.showTeacherInfo(cls.teacher.id));
        
        if (cls.status === 'upcoming') {
            const joinBtn = card.querySelector('.join-btn');
            joinBtn.addEventListener('click', () => this.showComingSoon('Virtual Classroom'));
        }
        
        return card;
    }

    navigateDay(direction) {
        const newIndex = this.state.currentDayIndex + direction;
        
        if (newIndex >= 0 && newIndex < this.state.daysData.length) {
            this.state.currentDayIndex = newIndex;
            this.updateSliderPosition();
            this.renderSchedule();
            
            // Update active day in slider
            document.querySelectorAll('#day-slider > div').forEach((el, idx) => {
                const dayDiv = el.querySelector('div');
                if (idx === newIndex) {
                    dayDiv.className = 'py-2 rounded-lg cursor-pointer transition bg-cput-blue text-white';
                } else {
                    dayDiv.className = 'py-2 rounded-lg cursor-pointer transition bg-gray-100 text-gray-700 hover:bg-gray-200';
                }
            });
        }
    }

    goToDay(index) {
        if (index >= 0 && index < this.state.daysData.length) {
            this.state.currentDayIndex = index;
            this.updateSliderPosition();
            this.renderSchedule();
        }
    }

    handleSwipe(startX, endX) {
        const swipeThreshold = 50;
        
        if (endX < startX - swipeThreshold) {
            this.navigateDay(1); // Swipe left = next day
        } else if (endX > startX + swipeThreshold) {
            this.navigateDay(-1); // Swipe right = previous day
        }
    }

    showTeacherInfo(teacherId) {
        const teacher = this.teachers.find(t => t.id === teacherId);
        if (!teacher) return;
        
        this.showFeatureModal('teacher', {
            title: teacher.name,
            icon: 'fa-chalkboard-teacher',
            description: `
                <div class="text-center mb-4">
                    <div class="w-20 h-20 mx-auto mb-3 bg-cput-blue/10 rounded-full flex items-center justify-center">
                        <i class="fas fa-user-graduate text-3xl text-cput-blue"></i>
                    </div>
                    <h4 class="font-bold text-lg">${teacher.subject}</h4>
                </div>
                <div class="space-y-2 text-sm">
                    <div class="flex items-center">
                        <i class="fas fa-envelope text-cput-blue mr-2"></i>
                        <span>${teacher.email}</span>
                    </div>
                    <div class="flex items-center">
                        <i class="fas fa-phone text-cput-blue mr-2"></i>
                        <span>${teacher.phone}</span>
                    </div>
                    <div class="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p class="text-sm text-gray-600">Available for consultation during office hours: Mon-Fri, 2-4 PM</p>
                    </div>
                </div>
            `
        });
    }

    showFeatureModal(feature, customData = null) {
        let modalData;
        
        if (feature === 'teacher' && customData) {
            modalData = customData;
        } else {
            modalData = this.featureData[feature] || {
                title: 'Feature',
                icon: 'fa-info-circle',
                description: 'This feature is coming soon!'
            };
        }
        
        this.elements.modalTitle.textContent = modalData.title;
        this.elements.modalIcon.innerHTML = `<i class="fas ${modalData.icon} text-2xl text-cput-blue"></i>`;
        
        if (typeof modalData.description === 'string' && !modalData.description.includes('<')) {
            this.elements.modalDescription.innerHTML = `<p class="text-gray-600">${modalData.description}</p>`;
        } else {
            this.elements.modalDescription.innerHTML = modalData.description;
        }
        
        this.elements.featureModal.classList.remove('hidden');
    }

    handleNavigation(view, button) {
        // Update active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active', 'text-cput-blue');
            item.classList.add('text-gray-500');
        });
        
        button.classList.remove('text-gray-500');
        button.classList.add('active', 'text-cput-blue');
        
        // Show appropriate view
        switch(view) {
            case 'schedule':
                // Already on schedule view
                break;
                
            case 'campus':
                this.showFeatureModal('campus');
                this.showToast('Campus navigation feature coming soon!', 'info');
                break;
                
            case 'resources':
                this.showFeatureModal('resources');
                this.showToast('Learning resources feature coming soon!', 'info');
                break;
                
            case 'profile':
                this.showFeatureModal('profile');
                this.showToast('Student profile feature coming soon!', 'info');
                break;
        }
    }

    showComingSoon(feature) {
        this.showToast(`${feature} feature coming in the next update!`, 'info');
    }

    updateStudentInfo() {
        if (!this.state.currentStudent) return;
        
        this.elements.studentInfo.textContent = `Group: ${this.state.currentStudent.group} | ${this.state.currentStudent.program}`;
        this.updateTimeAndGreeting();
    }

    updateTimeAndGreeting() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        document.getElementById('current-time').textContent = timeString;
        
        // Update greeting
        const hour = now.getHours();
        let greeting = "Good Evening";
        if (hour < 12) greeting = "Good Morning";
        else if (hour < 18) greeting = "Good Afternoon";
        
        this.elements.greeting.textContent = greeting + "!";
        
        // Update every minute
        setTimeout(() => this.updateTimeAndGreeting(), 60000);
    }

    handleLogout() {
        if (confirm('Are you sure you want to logout?')) {
            this.state.isLoggedIn = false;
            this.state.currentGroup = null;
            this.state.currentStudent = null;
            
            localStorage.removeItem('cput_student_group');
            localStorage.removeItem('cput_student_data');
            
            this.elements.appScreen.classList.add('hidden');
            this.elements.loginScreen.classList.remove('hidden');
            this.elements.studentGroup.value = '';
            this.elements.studentGroup.focus();
            
            this.showToast('Logged out successfully', 'info');
        }
    }

    showLoading(show) {
        if (show) {
            this.elements.loadingOverlay.classList.remove('hidden');
        } else {
            this.elements.loadingOverlay.classList.add('hidden');
        }
    }

    showToast(message, type = 'info') {
        const colors = {
            success: 'bg-green-600',
            error: 'bg-red-600',
            warning: 'bg-yellow-600',
            info: 'bg-blue-600'
        };
        
        this.elements.toast.className = `fixed bottom-4 right-4 ${colors[type]} text-white p-4 rounded-lg shadow-lg transform translate-y-full transition-transform duration-300 max-w-xs`;
        this.elements.toastMessage.textContent = message;
        
        // Show toast
        setTimeout(() => {
            this.elements.toast.classList.remove('translate-y-full');
        }, 10);
        
        // Auto hide
        setTimeout(() => {
            this.elements.toast.classList.add('translate-y-full');
        }, 3000);
    }

    loadFromStorage() {
        const savedGroup = localStorage.getItem('cput_student_group');
        if (savedGroup) {
            this.elements.studentGroup.value = savedGroup;
            
            const savedData = localStorage.getItem('cput_student_data');
            if (savedData) {
                try {
                    this.state.currentStudent = JSON.parse(savedData);
                    this.state.currentGroup = savedGroup;
                    this.state.isLoggedIn = true;
                    
                    // Auto-login after a short delay
                    setTimeout(() => {
                        this.elements.loginScreen.classList.add('hidden');
                        this.elements.appScreen.classList.remove('hidden');
                        this.updateStudentInfo();
                        this.generateWeeklySchedule();
                        this.renderDaySlider();
                        this.renderSchedule();
                    }, 500);
                } catch (e) {
                    console.error('Failed to load saved data:', e);
                }
            }
        }
    }

    checkOnlineStatus() {
        const isOnline = navigator.onLine;
        const statusEl = document.getElementById('connection-status');
        
        if (isOnline) {
            statusEl.innerHTML = '<i class="fas fa-wifi"></i> Online';
        } else {
            statusEl.innerHTML = '<i class="fas fa-wifi-slash"></i> Offline';
            this.showToast('Working offline. Schedule data loaded from cache.', 'warning');
        }
        
        // Listen for changes
        window.addEventListener('online', () => {
            statusEl.innerHTML = '<i class="fas fa-wifi"></i> Online';
            this.showToast('Back online!', 'success');
        });
        
        window.addEventListener('offline', () => {
            statusEl.innerHTML = '<i class="fas fa-wifi-slash"></i> Offline';
            this.showToast('Working offline.', 'warning');
        });
    }

    checkServiceWorker() {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            console.log('✅ Service Worker is controlling this page');
            this.showToast('App is ready for offline use', 'success');
        }
    }
}

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.app = new CPUTSmartSchedule();
});Networks', 'Database Systems', 'Software Engineering', 