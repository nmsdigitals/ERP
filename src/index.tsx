import { Hono } from 'hono'
import { cors } from 'hono/cors'
import auth from './routes/auth'
import api from './routes/api'

const app = new Hono()

app.use('*', cors())

// Mount routes
app.route('/auth', auth)
app.route('/api', api)

// Main HTML App
app.get('/', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Superior Colleges LMS</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.5.0/css/all.min.css">
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
  <style>
    :root {
      --primary: #1e3a5f;
      --primary-light: #2563eb;
      --secondary: #059669;
      --accent: #f59e0b;
      --danger: #dc2626;
      --surface: #f8fafc;
    }
    * { box-sizing: border-box; }
    body { font-family: 'Inter', system-ui, sans-serif; background: var(--surface); margin: 0; }
    
    /* Sidebar */
    .sidebar { width: 260px; min-height: 100vh; background: var(--primary); position: fixed; left: 0; top: 0; z-index: 100; transition: transform 0.3s; overflow-y: auto; }
    .sidebar-logo { padding: 24px 20px; border-bottom: 1px solid rgba(255,255,255,0.1); }
    .sidebar-logo h1 { color: white; font-size: 1.1rem; font-weight: 700; margin: 0; }
    .sidebar-logo p { color: rgba(255,255,255,0.6); font-size: 0.75rem; margin: 4px 0 0; }
    .nav-section { padding: 16px 12px 4px; color: rgba(255,255,255,0.4); font-size: 0.65rem; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 10px 16px; color: rgba(255,255,255,0.75); text-decoration: none; border-radius: 8px; margin: 2px 8px; cursor: pointer; transition: all 0.2s; font-size: 0.875rem; }
    .nav-item:hover, .nav-item.active { background: rgba(255,255,255,0.12); color: white; }
    .nav-item i { width: 18px; text-align: center; }
    
    /* Main content */
    .main { margin-left: 260px; min-height: 100vh; }
    .topbar { background: white; border-bottom: 1px solid #e2e8f0; padding: 0 24px; height: 64px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 50; }
    .page-content { padding: 24px; }
    
    /* Cards */
    .card { background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
    .stat-card { padding: 20px; display: flex; align-items: center; gap: 16px; }
    .stat-icon { width: 52px; height: 52px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; }
    
    /* Status Chips */
    .chip { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 20px; font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .chip-green { background: #dcfce7; color: #166534; }
    .chip-blue { background: #dbeafe; color: #1e40af; }
    .chip-yellow { background: #fef9c3; color: #854d0e; }
    .chip-red { background: #fee2e2; color: #991b1b; }
    .chip-gray { background: #f1f5f9; color: #475569; }
    .chip-purple { background: #ede9fe; color: #6d28d9; }
    .chip-orange { background: #ffedd5; color: #9a3412; }
    
    /* Buttons */
    .btn { display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 8px; font-size: 0.875rem; font-weight: 500; cursor: pointer; border: none; transition: all 0.2s; text-decoration: none; }
    .btn-primary { background: var(--primary-light); color: white; }
    .btn-primary:hover { background: #1d4ed8; }
    .btn-secondary { background: white; color: #374151; border: 1px solid #d1d5db; }
    .btn-secondary:hover { background: #f9fafb; }
    .btn-success { background: #059669; color: white; }
    .btn-danger { background: #dc2626; color: white; }
    .btn-sm { padding: 5px 12px; font-size: 0.8rem; }
    
    /* Forms */
    .form-label { display: block; font-size: 0.8rem; font-weight: 600; color: #374151; margin-bottom: 4px; }
    .form-input { width: 100%; padding: 9px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 0.875rem; outline: none; transition: border 0.2s; }
    .form-input:focus { border-color: var(--primary-light); box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
    select.form-input { cursor: pointer; }
    
    /* Table */
    .table { width: 100%; border-collapse: collapse; }
    .table th { background: #f8fafc; padding: 10px 16px; font-size: 0.75rem; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    .table td { padding: 12px 16px; font-size: 0.875rem; border-bottom: 1px solid #f1f5f9; color: #374151; }
    .table tr:hover td { background: #f8fafc; }
    
    /* Progress bar */
    .progress-bar { background: #e2e8f0; border-radius: 100px; overflow: hidden; }
    .progress-fill { height: 100%; border-radius: 100px; background: var(--primary-light); transition: width 0.5s; }
    
    /* Video player */
    .video-container { position: relative; background: #000; border-radius: 12px; overflow: hidden; }
    .video-overlay { position: absolute; inset: 0; z-index: 2; }
    .video-lock { position: absolute; inset: 0; background: rgba(0,0,0,0.7); display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 10; color: white; }
    
    /* Modal */
    .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .modal { background: white; border-radius: 16px; max-width: 600px; width: 100%; max-height: 90vh; overflow-y: auto; box-shadow: 0 20px 60px rgba(0,0,0,0.3); }
    .modal-header { padding: 20px 24px; border-bottom: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; background: white; z-index: 1; border-radius: 16px 16px 0 0; }
    .modal-body { padding: 24px; }
    .modal-footer { padding: 16px 24px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; gap: 12px; }
    
    /* Login */
    .login-screen { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); }
    
    /* Notification dot */
    .notif-dot { width: 8px; height: 8px; background: #ef4444; border-radius: 50%; position: absolute; top: 2px; right: 2px; }
    
    /* Course card */
    .course-card { border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; background: white; transition: box-shadow 0.2s, transform 0.2s; cursor: pointer; }
    .course-card:hover { box-shadow: 0 8px 24px rgba(0,0,0,0.12); transform: translateY(-2px); }
    .course-thumb { height: 160px; background: linear-gradient(135deg, #1e3a5f, #2563eb); position: relative; overflow: hidden; }
    .course-thumb img { width: 100%; height: 100%; object-fit: cover; }
    
    /* Sidebar mobile */
    @media (max-width: 768px) {
      .sidebar { transform: translateX(-100%); }
      .sidebar.open { transform: translateX(0); }
      .main { margin-left: 0; }
    }
    
    /* Tabs */
    .tabs { display: flex; border-bottom: 2px solid #e2e8f0; gap: 0; }
    .tab { padding: 10px 20px; font-size: 0.875rem; font-weight: 500; color: #6b7280; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.2s; }
    .tab.active { color: var(--primary-light); border-bottom-color: var(--primary-light); }
    .tab:hover { color: #374151; }
    
    /* Quiz styles */
    .quiz-option { padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 8px; cursor: pointer; transition: all 0.2s; margin-bottom: 8px; }
    .quiz-option:hover { border-color: #93c5fd; background: #eff6ff; }
    .quiz-option.selected { border-color: var(--primary-light); background: #eff6ff; }
    .quiz-option.correct { border-color: #16a34a; background: #dcfce7; }
    .quiz-option.wrong { border-color: #dc2626; background: #fee2e2; }

    /* Loader */
    .loader { border: 3px solid #f3f4f6; border-top-color: var(--primary-light); border-radius: 50%; width: 32px; height: 32px; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    .hidden { display: none !important; }
    .page { display: none; }
    .page.active { display: block; }
    
    /* Scrollbar */
    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: #f1f5f9; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
  </style>
</head>
<body>

<!-- ══════════════════════════════════════════ LOGIN PAGE ══ -->
<div id="loginPage" class="login-screen">
  <div style="width:100%;max-width:420px;padding:20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <div style="width:72px;height:72px;background:white;border-radius:16px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:16px;box-shadow:0 4px 20px rgba(0,0,0,0.2);">
        <i class="fas fa-graduation-cap" style="font-size:2rem;color:#1e3a5f;"></i>
      </div>
      <h1 style="color:white;font-size:1.75rem;font-weight:700;margin:0;">Superior Colleges</h1>
      <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:0.9rem;">Learning Management System</p>
    </div>
    <div class="card" style="padding:32px;">
      <h2 style="font-size:1.25rem;font-weight:600;color:#1e293b;margin:0 0 24px;">Sign In</h2>
      <div id="loginError" class="hidden" style="background:#fee2e2;color:#991b1b;padding:10px 14px;border-radius:8px;font-size:0.875rem;margin-bottom:16px;"></div>
      <div style="margin-bottom:16px;">
        <label class="form-label">Email Address</label>
        <input id="loginEmail" class="form-input" type="email" placeholder="your@email.com" value="admin@superior.edu.pk">
      </div>
      <div style="margin-bottom:24px;">
        <label class="form-label">Password</label>
        <input id="loginPassword" class="form-input" type="password" placeholder="••••••••" value="admin123">
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:11px;" onclick="doLogin()">
        <i class="fas fa-sign-in-alt"></i> Sign In
      </button>
      <div style="margin-top:20px;padding:16px;background:#f8fafc;border-radius:8px;font-size:0.78rem;color:#64748b;">
        <p style="margin:0 0 8px;font-weight:600;color:#334155;">Demo Credentials:</p>
        <div style="display:grid;gap:4px;">
          <div onclick="fillCreds('admin@superior.edu.pk','admin123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;hover:background:#e2e8f0;"><b>Super Admin:</b> admin@superior.edu.pk / admin123</div>
          <div onclick="fillCreds('karachi@superior.edu.pk','city123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;"><b>City Admin:</b> karachi@superior.edu.pk / city123</div>
          <div onclick="fillCreds('campus@superior.edu.pk','campus123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;"><b>Campus Admin:</b> campus@superior.edu.pk / campus123</div>
          <div onclick="fillCreds('faculty@superior.edu.pk','faculty123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;"><b>Faculty:</b> faculty@superior.edu.pk / faculty123</div>
          <div onclick="fillCreds('student@superior.edu.pk','student123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;"><b>Student:</b> student@superior.edu.pk / student123</div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- ══════════════════════════════════════════ MAIN APP ══ -->
<div id="app" class="hidden">
  <!-- Sidebar -->
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-logo">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:40px;height:40px;background:white;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <i class="fas fa-graduation-cap" style="color:#1e3a5f;font-size:1.1rem;"></i>
        </div>
        <div>
          <h1>Superior LMS</h1>
          <p>Education Platform</p>
        </div>
      </div>
    </div>
    <nav id="sidebarNav"></nav>
  </aside>

  <!-- Main -->
  <div class="main">
    <!-- Topbar -->
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:16px;">
        <button onclick="toggleSidebar()" style="background:none;border:none;cursor:pointer;padding:6px;border-radius:8px;color:#6b7280;" class="md:hidden">
          <i class="fas fa-bars fa-lg"></i>
        </button>
        <div id="pageTitle" style="font-size:1.1rem;font-weight:600;color:#1e293b;"></div>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="position:relative;cursor:pointer;" onclick="showPage('notifications')">
          <div style="width:38px;height:38px;background:#f1f5f9;border-radius:10px;display:flex;align-items:center;justify-content:center;">
            <i class="fas fa-bell" style="color:#6b7280;"></i>
          </div>
          <div id="notifBadge" class="hidden notif-dot"></div>
        </div>
        <div onclick="showPage('profile')" style="cursor:pointer;display:flex;align-items:center;gap:10px;padding:6px 12px;border-radius:10px;background:#f1f5f9;">
          <div id="userAvatar" style="width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;color:white;font-size:0.8rem;font-weight:600;"></div>
          <div>
            <div id="userName" style="font-size:0.8rem;font-weight:600;color:#1e293b;line-height:1.2;"></div>
            <div id="userRole" style="font-size:0.7rem;color:#6b7280;line-height:1.2;"></div>
          </div>
        </div>
        <button onclick="doLogout()" class="btn btn-secondary btn-sm">
          <i class="fas fa-sign-out-alt"></i>
        </button>
      </div>
    </header>

    <!-- Pages Container -->
    <div class="page-content">
      <div id="pageContainer"></div>
    </div>
  </div>
</div>

<!-- ══════════════════════════════════════════ MODALS ══ -->
<div id="modalContainer"></div>

<script>
// ═══════════════════════════════════════════════════════
//  APP STATE
// ═══════════════════════════════════════════════════════
let currentUser = null;
let sessionId = localStorage.getItem('lms_session') || '';
let currentPage = 'dashboard';
let appData = {
  cities: [], campuses: [], sections: [], courses: [],
  enrollments: [], notifications: [], stats: {}, users: []
};

// ═══════════════════════════════════════════════════════
//  API HELPER
// ═══════════════════════════════════════════════════════
async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
    ...options
  });
  if (res.status === 401) { doLogout(); return null; }
  return res.json();
}

// ═══════════════════════════════════════════════════════
//  AUTH
// ═══════════════════════════════════════════════════════
function fillCreds(email, pass) {
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = pass;
}

async function doLogin() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.classList.add('hidden');
  
  const res = await fetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (!res.ok) { errEl.textContent = data.error || 'Login failed'; errEl.classList.remove('hidden'); return; }
  
  sessionId = data.sessionId;
  currentUser = data.user;
  localStorage.setItem('lms_session', sessionId);
  await initApp();
}

async function doLogout() {
  await fetch('/auth/logout', { method: 'POST', headers: { 'x-session-id': sessionId } });
  localStorage.removeItem('lms_session');
  sessionId = ''; currentUser = null;
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('app').classList.add('hidden');
}

// ═══════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════
async function initApp() {
  if (!sessionId) return;
  if (!currentUser) {
    currentUser = await api('/auth/me');
    if (!currentUser) return;
  }
  
  // Load base data
  const [cities, campuses, sections, stats, notifs] = await Promise.all([
    api('/api/cities'), api('/api/campuses'), api('/api/sections'),
    api('/api/stats'), api('/api/notifications')
  ]);
  appData.cities = cities || [];
  appData.campuses = campuses || [];
  appData.sections = sections || [];
  appData.stats = stats || {};
  appData.notifications = notifs || [];
  
  // Update notification badge
  const unread = (appData.notifications || []).filter(n => !n.reads.includes(currentUser.id));
  if (unread.length > 0) document.getElementById('notifBadge').classList.remove('hidden');
  
  // Set user info in topbar
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('userRole').textContent = formatRole(currentUser.role);
  document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  
  // Build sidebar navigation
  buildSidebar();
  
  // Show app
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  
  // Show dashboard
  showPage('dashboard');
}

function formatRole(role) {
  const map = {
    super_admin: 'Super Administrator', city_admin: 'City / Regional Admin',
    campus_admin: 'Campus Administrator', faculty: 'Faculty Member', student: 'Student'
  };
  return map[role] || role;
}

// ═══════════════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════════════
function buildSidebar() {
  const role = currentUser.role;
  const items = [];
  
  items.push({ section: 'Main' });
  items.push({ icon: 'fa-tachometer-alt', label: 'Dashboard', page: 'dashboard' });
  items.push({ icon: 'fa-bell', label: 'Notifications', page: 'notifications' });
  
  if (['super_admin', 'city_admin', 'campus_admin'].includes(role)) {
    items.push({ section: 'Administration' });
    if (role === 'super_admin') items.push({ icon: 'fa-city', label: 'Cities & Campuses', page: 'campuses' });
    items.push({ icon: 'fa-users', label: 'User Management', page: 'users' });
    items.push({ icon: 'fa-sitemap', label: 'Classes & Sections', page: 'sections' });
    items.push({ icon: 'fa-clipboard-list', label: 'Audit Logs', page: 'audit' });
  }
  
  items.push({ section: 'Learning' });
  items.push({ icon: 'fa-book-open', label: 'Courses', page: 'courses' });
  
  if (['faculty', 'campus_admin', 'super_admin'].includes(role)) {
    items.push({ icon: 'fa-user-graduate', label: 'Enrollments', page: 'enrollments' });
    items.push({ icon: 'fa-tasks', label: 'Submissions', page: 'submissions' });
    items.push({ icon: 'fa-chart-bar', label: 'Reports', page: 'reports' });
  }
  
  if (role === 'student') {
    items.push({ icon: 'fa-chart-line', label: 'My Progress', page: 'progress' });
    items.push({ icon: 'fa-trophy', label: 'My Grades', page: 'grades' });
  }
  
  items.push({ section: 'Account' });
  items.push({ icon: 'fa-user-circle', label: 'My Profile', page: 'profile' });
  
  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = items.map(item => {
    if (item.section) return \`<div class="nav-section">\${item.section}</div>\`;
    return \`<div class="nav-item" id="nav-\${item.page}" onclick="showPage('\${item.page}')">
      <i class="fas \${item.icon}"></i> \${item.label}
    </div>\`;
  }).join('');
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ═══════════════════════════════════════════════════════
//  PAGE ROUTER
// ═══════════════════════════════════════════════════════
const pageTitles = {
  dashboard: 'Dashboard', notifications: 'Notifications', campuses: 'Cities & Campuses',
  users: 'User Management', sections: 'Classes & Sections', courses: 'Courses',
  enrollments: 'Enrollments', submissions: 'Assignment Submissions', reports: 'Reports & Analytics',
  audit: 'Audit Logs', progress: 'My Learning Progress', grades: 'My Grades', profile: 'My Profile',
  course_detail: 'Course Detail', lesson: 'Lesson Player'
};

async function showPage(page, params = {}) {
  currentPage = page;
  
  // Update nav active state
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navEl = document.getElementById('nav-' + page);
  if (navEl) navEl.classList.add('active');
  
  document.getElementById('pageTitle').textContent = pageTitles[page] || page;
  const container = document.getElementById('pageContainer');
  container.innerHTML = '<div style="display:flex;justify-content:center;padding:60px;"><div class="loader"></div></div>';
  
  switch (page) {
    case 'dashboard': await renderDashboard(); break;
    case 'notifications': await renderNotifications(); break;
    case 'campuses': renderCampuses(); break;
    case 'users': await renderUsers(); break;
    case 'sections': renderSections(); break;
    case 'courses': await renderCourses(); break;
    case 'enrollments': await renderEnrollments(); break;
    case 'submissions': await renderSubmissions(); break;
    case 'reports': await renderReports(); break;
    case 'audit': await renderAudit(); break;
    case 'progress': await renderProgress(); break;
    case 'grades': await renderGrades(); break;
    case 'profile': renderProfile(); break;
    case 'course_detail': await renderCourseDetail(params.courseId); break;
    case 'lesson': await renderLesson(params.lessonId, params.courseId); break;
    default: container.innerHTML = '<div class="card" style="padding:40px;text-align:center;color:#6b7280;">Page not found</div>';
  }
}

// ═══════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════
async function renderDashboard() {
  const stats = appData.stats;
  const role = currentUser.role;
  
  let html = '';
  
  // Welcome banner
  html += \`<div style="background:linear-gradient(135deg,#1e3a5f,#2563eb);border-radius:16px;padding:28px 32px;margin-bottom:24px;color:white;">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
      <div>
        <h2 style="margin:0;font-size:1.4rem;">Welcome back, \${currentUser.name.split(' ')[0]}! 👋</h2>
        <p style="margin:6px 0 0;opacity:0.8;font-size:0.9rem;">\${formatRole(role)} · Superior Colleges LMS</p>
      </div>
      <div style="background:rgba(255,255,255,0.15);padding:12px 20px;border-radius:12px;text-align:center;">
        <div style="font-size:1.5rem;font-weight:700;">\${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div>
        <div style="font-size:0.75rem;opacity:0.8;">\${new Date().toLocaleDateString('en-US',{weekday:'long'})}</div>
      </div>
    </div>
  </div>\`;
  
  // Stat cards
  html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">';
  
  if (role === 'student') {
    // Student stats - load progress
    const progress = await api('/api/my-progress');
    const totalCourses = (progress || []).length;
    const avgProgress = totalCourses > 0 ? Math.round((progress || []).reduce((s, p) => s + p.overallProgress, 0) / totalCourses) : 0;
    const quizzesPassed = (progress || []).reduce((s, p) => s + p.quizzesPassed, 0);
    const assigned = (progress || []).reduce((s, p) => s + p.assignmentsSubmitted, 0);
    
    html += statCard('Enrolled Courses', totalCourses, 'fa-book-open', '#3b82f6', '#eff6ff');
    html += statCard('Avg. Progress', avgProgress + '%', 'fa-chart-line', '#8b5cf6', '#f5f3ff');
    html += statCard('Quizzes Passed', quizzesPassed, 'fa-check-circle', '#059669', '#dcfce7');
    html += statCard('Assignments Submitted', assigned, 'fa-file-alt', '#f59e0b', '#fef9c3');
  } else {
    html += statCard('Active Campuses', stats.totalCampuses, 'fa-university', '#3b82f6', '#eff6ff');
    html += statCard('Total Students', stats.totalStudents, 'fa-user-graduate', '#8b5cf6', '#f5f3ff');
    html += statCard('Faculty Members', stats.totalFaculty, 'fa-chalkboard-teacher', '#059669', '#dcfce7');
    html += statCard('Active Courses', stats.totalCourses, 'fa-book-open', '#f59e0b', '#fef9c3');
  }
  html += '</div>';
  
  // Two-column layout
  html += '<div style="display:grid;grid-template-columns:2fr 1fr;gap:20px;flex-wrap:wrap;">';
  
  // Left: Quick actions / recent courses
  html += '<div>';
  
  if (role === 'student') {
    const courses = await api('/api/courses');
    html += \`<div class="card" style="padding:20px;margin-bottom:20px;">
      <h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📚 Continue Learning</h3>
      <div style="display:grid;gap:12px;">\`;
    (courses || []).slice(0, 3).forEach(course => {
      html += \`<div onclick="showPage('course_detail',{courseId:'\${course.id}'})" style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer;transition:all 0.2s;" onmouseover="this.style.borderColor='#93c5fd'" onmouseout="this.style.borderColor='#e2e8f0'">
        <div style="width:48px;height:48px;border-radius:8px;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <i class="fas fa-book-open" style="color:white;"></i>
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-weight:600;font-size:0.875rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${course.title}</div>
          <div style="font-size:0.75rem;color:#6b7280;">\${course.status === 'published' ? '🟢 In Progress' : course.status}</div>
        </div>
        <i class="fas fa-chevron-right" style="color:#9ca3af;"></i>
      </div>\`;
    });
    html += '</div></div>';
  } else {
    // Admin/Faculty quick stats
    html += \`<div class="card" style="padding:20px;margin-bottom:20px;">
      <h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📊 Performance Overview</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div style="text-align:center;padding:16px;background:#eff6ff;border-radius:10px;">
          <div style="font-size:2rem;font-weight:700;color:#2563eb;">\${stats.quizPassRate || 0}%</div>
          <div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Quiz Pass Rate</div>
        </div>
        <div style="text-align:center;padding:16px;background:#dcfce7;border-radius:10px;">
          <div style="font-size:2rem;font-weight:700;color:#059669;">\${stats.videoCompletionRate || 0}%</div>
          <div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Video Completion</div>
        </div>
        <div style="text-align:center;padding:16px;background:#fef9c3;border-radius:10px;">
          <div style="font-size:2rem;font-weight:700;color:#d97706;">\${stats.totalEnrollments || 0}</div>
          <div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Total Enrollments</div>
        </div>
        <div style="text-align:center;padding:16px;background:#fee2e2;border-radius:10px;">
          <div style="font-size:2rem;font-weight:700;color:#dc2626;">\${stats.pendingSubmissions || 0}</div>
          <div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Pending Reviews</div>
        </div>
      </div>
    </div>\`;
    
    // Recent activity
    html += '<div class="card" style="padding:20px;">';
    html += '<h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">🕒 Recent Activity</h3>';
    const logs = (stats.recentActivity || []);
    if (logs.length === 0) {
      html += '<p style="color:#9ca3af;text-align:center;padding:20px;">No recent activity</p>';
    } else {
      html += '<div style="display:grid;gap:8px;">';
      logs.forEach(log => {
        html += \`<div style="display:flex;align-items:flex-start;gap:10px;padding:10px;background:#f8fafc;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:#2563eb;margin-top:6px;flex-shrink:0;"></div>
          <div style="flex:1;"><div style="font-size:0.8rem;color:#374151;">\${log.details}</div>
          <div style="font-size:0.72rem;color:#9ca3af;">\${new Date(log.timestamp).toLocaleString()}</div></div>
        </div>\`;
      });
      html += '</div>';
    }
    html += '</div>';
  }
  
  html += '</div>'; // end left col
  
  // Right: Notifications
  html += '<div>';
  html += '<div class="card" style="padding:20px;">';
  html += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">';
  html += '<h3 style="margin:0;font-size:1rem;font-weight:600;">🔔 Notifications</h3>';
  html += '<button class="btn btn-secondary btn-sm" onclick="showPage(\'notifications\')">View All</button>';
  html += '</div>';
  
  const notifs = (appData.notifications || []).slice(0, 5);
  if (notifs.length === 0) {
    html += '<p style="color:#9ca3af;text-align:center;padding:20px 0;">No notifications</p>';
  } else {
    notifs.forEach(n => {
      const colors = { info: '#eff6ff', warning: '#fef9c3', urgent: '#fee2e2' };
      const textColors = { info: '#1d4ed8', warning: '#92400e', urgent: '#991b1b' };
      const icons = { info: 'fa-info-circle', warning: 'fa-exclamation-triangle', urgent: 'fa-exclamation-circle' };
      const unread = !n.reads.includes(currentUser.id);
      html += \`<div style="padding:10px;border-radius:8px;background:\${colors[n.type]};margin-bottom:8px;\${unread ? 'border-left:3px solid '+textColors[n.type] : ''}">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
          <i class="fas \${icons[n.type]}" style="color:\${textColors[n.type]};font-size:0.75rem;"></i>
          <span style="font-size:0.78rem;font-weight:600;color:\${textColors[n.type]};">\${n.title}</span>
          \${unread ? '<span class="chip chip-red" style="font-size:0.6rem;padding:1px 6px;">NEW</span>' : ''}
        </div>
        <p style="margin:0;font-size:0.75rem;color:#4b5563;line-height:1.4;">\${n.message.substring(0, 80)}...</p>
      </div>\`;
    });
  }
  html += '</div></div>'; // end right col + grid
  html += '</div>';
  
  document.getElementById('pageContainer').innerHTML = html;
  
  // Draw chart if admin
  if (role !== 'student') {
    setTimeout(() => drawDashboardChart(stats), 100);
  }
}

function statCard(label, value, icon, iconColor, iconBg) {
  return \`<div class="card stat-card">
    <div class="stat-icon" style="background:\${iconBg};color:\${iconColor};"><i class="fas \${icon}"></i></div>
    <div>
      <div style="font-size:1.6rem;font-weight:700;color:#1e293b;">\${value}</div>
      <div style="font-size:0.75rem;color:#6b7280;">\${label}</div>
    </div>
  </div>\`;
}

function drawDashboardChart(stats) {
  const canvas = document.getElementById('dashChart');
  if (!canvas) return;
  new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels: ['Students', 'Faculty', 'Courses'],
      datasets: [{ data: [stats.totalStudents || 0, stats.totalFaculty || 0, stats.totalCourses || 0],
        backgroundColor: ['#3b82f6', '#059669', '#f59e0b'], borderWidth: 0 }]
    },
    options: { responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '70%' }
  });
}

// ═══════════════════════════════════════════════════════
//  COURSES
// ═══════════════════════════════════════════════════════
async function renderCourses() {
  const courses = await api('/api/courses');
  appData.courses = courses || [];
  const role = currentUser.role;
  
  let html = \`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div>
      <h2 style="margin:0;font-size:1.1rem;font-weight:600;">All Courses</h2>
      <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">\${courses.length} course(s) found</p>
    </div>
    \${['super_admin','campus_admin','faculty'].includes(role) ? \`<button class="btn btn-primary" onclick="openCreateCourseModal()"><i class="fas fa-plus"></i> New Course</button>\` : ''}
  </div>\`;
  
  if (courses.length === 0) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-book-open" style="font-size:3rem;color:#e2e8f0;"></i><p style="color:#9ca3af;margin-top:12px;">No courses found</p></div>';
  } else {
    html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px;">';
    courses.forEach(course => {
      const campus = appData.campuses.find(cp => cp.id === course.campusId);
      const statusChip = course.status === 'published' ? 'chip-green' : course.status === 'draft' ? 'chip-yellow' : 'chip-gray';
      html += \`<div class="course-card" onclick="showPage('course_detail',{courseId:'\${course.id}'})">
        <div class="course-thumb">
          <img src="\${course.thumbnail || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80'}" 
               alt="\${course.title}" onerror="this.src='https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80'">
          <div style="position:absolute;top:10px;right:10px;"><span class="chip \${statusChip}">\${course.status}</span></div>
        </div>
        <div style="padding:16px;">
          <h3 style="margin:0 0 6px;font-size:0.95rem;font-weight:600;line-height:1.3;">\${course.title}</h3>
          <p style="margin:0 0 12px;font-size:0.8rem;color:#6b7280;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">\${course.description}</p>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:0.75rem;color:#6b7280;"><i class="fas fa-university"></i> \${campus?.name || 'Unknown'}</span>
            <span style="font-size:0.75rem;color:#6b7280;"><i class="fas fa-calendar"></i> \${new Date(course.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>\`;
    });
    html += '</div>';
  }
  
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  COURSE DETAIL
// ═══════════════════════════════════════════════════════
async function renderCourseDetail(courseId) {
  const [coursesRes, lessonsRes, quizzesRes, assignmentsRes] = await Promise.all([
    api('/api/courses'),
    api('/api/courses/' + courseId + '/lessons'),
    api('/api/courses/' + courseId + '/quizzes'),
    api('/api/courses/' + courseId + '/assignments'),
  ]);
  
  const course = (coursesRes || []).find(c => c.id === courseId);
  if (!course) { document.getElementById('pageContainer').innerHTML = '<p>Course not found</p>'; return; }
  
  const lessons = lessonsRes || [];
  const quizzes = quizzesRes || [];
  const assignments = assignmentsRes || [];
  
  // Student: get progress
  let videoProgressData = [], quizAttemptsData = [], submissionsData = [];
  if (currentUser.role === 'student') {
    [videoProgressData, quizAttemptsData, submissionsData] = await Promise.all([
      api('/api/progress/video/' + courseId),
      Promise.all(quizzes.map(q => api('/api/quiz-attempts/' + q.id))).then(r => r.flat()),
      api('/api/submissions'),
    ]);
    submissionsData = (submissionsData || []).filter(s => s.courseId === courseId);
  }
  
  const campus = appData.campuses.find(cp => cp.id === course.campusId);
  const role = currentUser.role;
  
  document.getElementById('pageTitle').textContent = course.title;
  
  let html = \`
  <button class="btn btn-secondary btn-sm" onclick="showPage('courses')" style="margin-bottom:16px;">
    <i class="fas fa-arrow-left"></i> Back to Courses
  </button>
  
  <div style="display:grid;grid-template-columns:1fr 320px;gap:20px;align-items:start;">
    <div>
      <!-- Course Header -->
      <div class="card" style="padding:24px;margin-bottom:20px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
              <span class="chip \${course.status==='published'?'chip-green':'chip-yellow'}">\${course.status}</span>
              <span class="chip chip-blue">\${campus?.name || 'N/A'}</span>
            </div>
            <h1 style="margin:0 0 8px;font-size:1.3rem;font-weight:700;">\${course.title}</h1>
            <p style="margin:0;color:#6b7280;font-size:0.9rem;line-height:1.5;">\${course.description}</p>
          </div>
          \${['faculty','campus_admin','super_admin'].includes(role) ? \`
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" onclick="openAddLessonModal('\${courseId}')"><i class="fas fa-plus"></i> Add Lesson</button>
            <button class="btn btn-secondary btn-sm" onclick="openAddQuizModal('\${courseId}','\${lessons[0]?.id||''}')"><i class="fas fa-question-circle"></i> Add Quiz</button>
            <button class="btn btn-secondary btn-sm" onclick="toggleCourseStatus('\${courseId}','\${course.status}')">
              <i class="fas \${course.status==='published'?'fa-eye-slash':'fa-eye'}"></i> \${course.status==='published'?'Archive':'Publish'}
            </button>
          </div>\` : ''}
        </div>
      </div>
      
      <!-- Lessons List -->
      <div class="card" style="padding:20px;margin-bottom:20px;">
        <h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📹 Course Lessons</h3>\`;
  
  if (lessons.length === 0) {
    html += '<p style="color:#9ca3af;text-align:center;padding:20px;">No lessons yet.</p>';
  } else {
    lessons.forEach((lesson, idx) => {
      const vp = videoProgressData.find(v => v.lessonId === lesson.id);
      const lessonQuiz = quizzes.find(q => q.lessonId === lesson.id);
      const quizAttempt = lessonQuiz ? quizAttemptsData.filter(qa => qa.quizId === lessonQuiz.id) : [];
      const passed = quizAttempt.some(qa => qa.passed);
      
      let statusChip = '<span class="chip chip-gray">Not Started</span>';
      if (vp && !vp.completed) statusChip = \`<span class="chip chip-blue">In Progress \${Math.round((vp.watchedSeconds/vp.totalSeconds)*100)}%</span>\`;
      if (vp && vp.completed && !passed && lessonQuiz) statusChip = '<span class="chip chip-yellow">Quiz Ready</span>';
      if (passed) statusChip = '<span class="chip chip-green">Completed</span>';
      if (!lessonQuiz && vp && vp.completed) statusChip = '<span class="chip chip-green">Watched</span>';
      
      const canWatch = role !== 'student' || idx === 0 || (() => {
        if (idx === 0) return true;
        const prevLesson = lessons[idx - 1];
        const prevQuiz = quizzes.find(q => q.lessonId === prevLesson.id);
        if (!prevQuiz) {
          const prevVp = videoProgressData.find(v => v.lessonId === prevLesson.id);
          return prevVp && prevVp.completed;
        }
        return quizAttemptsData.some(qa => qa.quizId === prevQuiz.id && qa.passed);
      })();
      
      html += \`<div style="display:flex;align-items:center;gap:12px;padding:14px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:8px;\${canWatch?'cursor:pointer;':'opacity:0.6;'}" 
        \${canWatch ? \`onclick="showPage('lesson',{lessonId:'\${lesson.id}',courseId:'\${courseId}'})" onmouseover="this.style.borderColor='#93c5fd'" onmouseout="this.style.borderColor='#e2e8f0'"\` : ''}>
        <div style="width:40px;height:40px;border-radius:50%;background:\${canWatch?'#eff6ff':'#f1f5f9'};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700;color:\${canWatch?'#2563eb':'#9ca3af'};">\${idx+1}</div>
        <div style="flex:1;">
          <div style="font-weight:600;font-size:0.875rem;">\${lesson.title}</div>
          <div style="font-size:0.75rem;color:#6b7280;">\${Math.floor(lesson.videoDuration/60)} min · \${lesson.description?.substring(0,50) || ''}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          \${role==='student' ? statusChip : ''}
          \${lessonQuiz ? '<span class="chip chip-purple" style="font-size:0.65rem;">Quiz</span>' : ''}
          \${!canWatch && role==='student' ? '<i class="fas fa-lock" style="color:#9ca3af;"></i>' : '<i class="fas fa-play-circle" style="color:#2563eb;"></i>'}
        </div>
      </div>\`;
    });
  }
  html += '</div></div>';
  
  // Right sidebar - course info
  html += \`<div>
    <div class="card" style="padding:20px;margin-bottom:16px;">
      <img src="\${course.thumbnail || ''}" style="width:100%;border-radius:8px;margin-bottom:16px;" onerror="this.style.display='none'">
      <h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:600;">Course Info</h4>
      <div style="display:grid;gap:10px;font-size:0.825rem;">
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Campus</span><span style="font-weight:500;">\${campus?.name}</span></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Lessons</span><span style="font-weight:500;">\${lessons.length}</span></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Quizzes</span><span style="font-weight:500;">\${quizzes.length}</span></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Assignments</span><span style="font-weight:500;">\${assignments.length}</span></div>
      </div>
    </div>
    
    \${assignments.length > 0 ? \`<div class="card" style="padding:20px;">
      <h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:600;">📋 Assignments</h4>
      \${assignments.map(a => {
        const sub = submissionsData.find(s => s.assignmentId === a.id);
        const assignmentQuiz = quizzes.find(q => q.id === a.quizId);
        const quizPassed = assignmentQuiz ? quizAttemptsData.some(qa => qa.quizId === assignmentQuiz.id && qa.passed) : true;
        return \`<div style="padding:12px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;">
          <div style="font-weight:600;font-size:0.8rem;margin-bottom:4px;">\${a.title}</div>
          <div style="font-size:0.73rem;color:#6b7280;">Due: \${new Date(a.dueDate).toLocaleDateString()}</div>
          <div style="margin-top:8px;">
            \${sub ? \`<span class="chip \${sub.status==='graded'?'chip-green':sub.status==='returned'?'chip-red':'chip-blue'}">\${sub.status} \${sub.score!==undefined?'('+sub.score+'/'+a.maxScore+')':''}</span>\`
            : quizPassed && role === 'student' 
              ? \`<button class="btn btn-success btn-sm" onclick="openSubmitAssignmentModal('\${a.id}','\${courseId}')"><i class="fas fa-upload"></i> Submit</button>\`
              : \`<span class="chip chip-gray">🔒 Pass quiz first</span>\`}
          </div>
        </div>\`;
      }).join('')}
    </div>\` : ''}
  </div></div>\`;
  
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  LESSON PLAYER
// ═══════════════════════════════════════════════════════
async function renderLesson(lessonId, courseId) {
  const [lessonsRes, quizzesRes] = await Promise.all([
    api('/api/courses/' + courseId + '/lessons'),
    api('/api/courses/' + courseId + '/quizzes'),
  ]);
  
  const lesson = (lessonsRes || []).find(l => l.id === lessonId);
  if (!lesson) { document.getElementById('pageContainer').innerHTML = '<p>Lesson not found</p>'; return; }
  
  const lessonQuiz = (quizzesRes || []).find(q => q.lessonId === lessonId);
  const allLessons = (lessonsRes || []).sort((a, b) => a.order - b.order);
  const currentIdx = allLessons.findIndex(l => l.id === lessonId);
  const nextLesson = allLessons[currentIdx + 1];
  
  // Student: get video progress
  let vpData = null, qaData = [];
  if (currentUser.role === 'student') {
    const allVp = await api('/api/progress/video/' + courseId);
    vpData = (allVp || []).find(v => v.lessonId === lessonId);
    if (lessonQuiz) {
      const attempts = await api('/api/quiz-attempts/' + lessonQuiz.id);
      qaData = attempts || [];
    }
  }
  
  const watchedPct = vpData ? Math.round((vpData.watchedSeconds / lesson.videoDuration) * 100) : 0;
  const videoCompleted = vpData?.completed || false;
  const quizPassed = qaData.some(qa => qa.passed);
  const bestScore = qaData.length > 0 ? Math.max(...qaData.map(qa => qa.score)) : null;
  
  document.getElementById('pageTitle').textContent = lesson.title;
  
  let html = \`
  <button class="btn btn-secondary btn-sm" onclick="showPage('course_detail',{courseId:'\${courseId}'})" style="margin-bottom:16px;">
    <i class="fas fa-arrow-left"></i> Back to Course
  </button>
  
  <div style="display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start;">
    <div>
      <!-- Video Player -->
      <div class="card" style="padding:0;overflow:hidden;margin-bottom:20px;">
        <div class="video-container" style="aspect-ratio:16/9;">
          <iframe id="videoFrame" src="\${lesson.videoUrl}?enablejsapi=1&autoplay=0&rel=0\${currentUser.role!=='student'?'':''}" 
            style="width:100%;height:100%;border:none;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope" allowfullscreen></iframe>
          <div class="video-overlay" id="videoOverlay" \${currentUser.role!=='student'?'style="display:none;"':''}></div>
        </div>
        
        <!-- Progress bar -->
        \${currentUser.role === 'student' ? \`
        <div style="padding:16px 20px;border-top:1px solid #e2e8f0;">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
            <span style="font-size:0.8rem;font-weight:600;color:#374151;">Watch Progress</span>
            <span id="watchPct" style="font-size:0.8rem;font-weight:700;color:#2563eb;">\${watchedPct}%</span>
          </div>
          <div class="progress-bar" style="height:8px;">
            <div id="watchBar" class="progress-fill" style="width:\${watchedPct}%;"></div>
          </div>
          \${videoCompleted ? '<p style="margin:8px 0 0;font-size:0.75rem;color:#059669;"><i class="fas fa-check-circle"></i> 80% threshold reached – Quiz unlocked!</p>' 
            : '<p style="margin:8px 0 0;font-size:0.75rem;color:#6b7280;">Watch at least 80% to unlock the quiz.</p>'}
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
            <button class="btn btn-secondary btn-sm" onclick="markProgress(15)"><i class="fas fa-forward"></i> +15 sec</button>
            <button class="btn btn-primary btn-sm" onclick="markProgress(Math.ceil(lesson_duration*0.85))"><i class="fas fa-check"></i> Mark as Watched</button>
          </div>
        </div>\` : ''}
      </div>
      
      <!-- Lesson Info -->
      <div class="card" style="padding:20px;margin-bottom:20px;">
        <h2 style="margin:0 0 8px;font-size:1.1rem;font-weight:700;">\${lesson.title}</h2>
        <p style="margin:0 0 16px;color:#6b7280;font-size:0.875rem;">\${lesson.description || ''}</p>
        \${lesson.resources?.length > 0 ? \`
        <div>
          <h4 style="font-size:0.8rem;font-weight:600;margin:0 0 8px;">📎 Resources</h4>
          \${lesson.resources.map(r => \`<a href="\${r.url}" class="btn btn-secondary btn-sm" style="margin-right:8px;"><i class="fas fa-file-pdf"></i> \${r.name}</a>\`).join('')}
        </div>\` : ''}
      </div>
      
      <!-- Quiz Section -->
      \${lessonQuiz ? \`<div class="card" style="padding:20px;" id="quizSection">
        <h3 style="margin:0 0 4px;font-size:1rem;font-weight:600;">📝 \${lessonQuiz.title}</h3>
        <p style="margin:0 0 16px;font-size:0.8rem;color:#6b7280;">Passing score: \${lessonQuiz.passingScore}% · Attempt limit: \${lessonQuiz.attemptLimit} · Time: \${lessonQuiz.timeLimitMinutes || 'No limit'} min</p>
        
        \${currentUser.role === 'student' ? (() => {
          if (!videoCompleted) return '<div style="text-align:center;padding:24px;background:#f8fafc;border-radius:10px;"><i class="fas fa-lock fa-2x" style="color:#9ca3af;margin-bottom:8px;"></i><p style="color:#6b7280;margin:0;font-size:0.875rem;">Watch 80% of the video to unlock this quiz</p></div>';
          if (quizPassed) return \`<div style="padding:16px;background:#dcfce7;border-radius:10px;display:flex;align-items:center;gap:12px;">
            <i class="fas fa-check-circle fa-2x" style="color:#16a34a;"></i>
            <div><div style="font-weight:600;color:#166534;">Quiz Passed! Score: \${bestScore}%</div>
            <div style="font-size:0.8rem;color:#15803d;">Assignment is now unlocked</div></div>
          </div>\`;
          const attempts = qaData.length;
          if (attempts >= lessonQuiz.attemptLimit) return '<div style="padding:16px;background:#fee2e2;border-radius:10px;color:#991b1b;font-size:0.875rem;"><i class="fas fa-times-circle"></i> Attempt limit reached.</div>';
          return \`<button class="btn btn-primary" onclick="startQuiz('\${lessonQuiz.id}','\${courseId}')"><i class="fas fa-play"></i> Start Quiz (\${lessonQuiz.attemptLimit - attempts} attempts left)</button>
          \${bestScore !== null ? \`<span style="margin-left:12px;font-size:0.8rem;color:#6b7280;">Best score: \${bestScore}%</span>\` : ''}\`;
        })() : \`<div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" onclick="openAddQuizModal('\${courseId}','\${lesson.id}','\${lessonQuiz.id}')"><i class="fas fa-edit"></i> Edit Quiz</button>
        </div>\`}
      </div>\` : (currentUser.role !== 'student' ? \`<div class="card" style="padding:20px;">
        <button class="btn btn-secondary" onclick="openAddQuizModal('\${courseId}','\${lesson.id}')"><i class="fas fa-plus"></i> Add Quiz to this Lesson</button>
      </div>\` : '')}
    </div>
    
    <!-- Right: Lesson list -->
    <div class="card" style="padding:16px;">
      <h4 style="margin:0 0 12px;font-size:0.875rem;font-weight:600;">Course Content</h4>
      \${allLessons.map((l, i) => \`<div onclick="showPage('lesson',{lessonId:'\${l.id}',courseId:'\${courseId}'})" 
        style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:8px;cursor:pointer;\${l.id===lessonId?'background:#eff6ff;border:1px solid #bfdbfe;':'border:1px solid transparent;'}" 
        onmouseover="this.style.background='\${l.id===lessonId?'#eff6ff':'#f8fafc'}'" onmouseout="this.style.background='\${l.id===lessonId?'#eff6ff':''}'" >
        <div style="width:28px;height:28px;border-radius:50%;background:\${l.id===lessonId?'#2563eb':'#e2e8f0'};display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;color:\${l.id===lessonId?'white':'#6b7280'};flex-shrink:0;">\${i+1}</div>
        <div style="flex:1;min-width:0;"><div style="font-size:0.78rem;font-weight:\${l.id===lessonId?'600':'400'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">\${l.title}</div>
        <div style="font-size:0.68rem;color:#9ca3af;">\${Math.floor(l.videoDuration/60)} min</div></div>
      </div>\`).join('')}
      
      \${nextLesson ? \`<button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:12px;" onclick="showPage('lesson',{lessonId:'\${nextLesson.id}',courseId:'\${courseId}'})">
        Next Lesson <i class="fas fa-arrow-right"></i>
      </button>\` : ''}
    </div>
  </div>\`;
  
  document.getElementById('pageContainer').innerHTML = html;
  
  // Store lesson duration for progress tracking
  window.lesson_duration = lesson.videoDuration;
  window.current_lesson_id = lessonId;
  window.current_course_id = courseId;
  window.current_watched = vpData ? vpData.watchedSeconds : 0;
}

async function markProgress(additionalSeconds) {
  const newWatched = Math.min(window.lesson_duration, (window.current_watched || 0) + additionalSeconds);
  window.current_watched = newWatched;
  
  const res = await api('/api/progress/video', {
    method: 'POST',
    body: JSON.stringify({
      lessonId: window.current_lesson_id,
      courseId: window.current_course_id,
      watchedSeconds: newWatched,
      totalSeconds: window.lesson_duration
    })
  });
  
  if (res) {
    const pct = Math.round((newWatched / window.lesson_duration) * 100);
    const el = document.getElementById('watchPct');
    const bar = document.getElementById('watchBar');
    if (el) el.textContent = pct + '%';
    if (bar) bar.style.width = pct + '%';
    
    if (res.completed && !document.querySelector('.quiz-unlocked-msg')) {
      showToast('🎉 80% threshold reached! Quiz is now unlocked.', 'success');
      setTimeout(() => showPage('lesson', { lessonId: window.current_lesson_id, courseId: window.current_course_id }), 1500);
    }
  }
}

// ═══════════════════════════════════════════════════════
//  QUIZ ENGINE
// ═══════════════════════════════════════════════════════
async function startQuiz(quizId, courseId) {
  const quizzes = await api('/api/courses/' + courseId + '/quizzes');
  const quiz = (quizzes || []).find(q => q.id === quizId);
  if (!quiz) return;
  
  let currentQ = 0;
  const answers = new Array(quiz.questions.length).fill(-1);
  let timeLeft = quiz.timeLimitMinutes ? quiz.timeLimitMinutes * 60 : null;
  let timerInterval = null;
  
  function renderQuestion() {
    const q = quiz.questions[currentQ];
    const progressPct = ((currentQ + 1) / quiz.questions.length) * 100;
    
    let timerHtml = '';
    if (timeLeft !== null) {
      timerHtml = \`<div id="quizTimer" style="font-size:0.875rem;font-weight:600;color:\${timeLeft < 60 ? '#dc2626':'#374151'}">\${Math.floor(timeLeft/60)}:\${String(timeLeft%60).padStart(2,'0')}</div>\`;
    }
    
    document.getElementById('modalContainer').innerHTML = \`
    <div class="modal-backdrop">
      <div class="modal" style="max-width:700px;">
        <div class="modal-header">
          <div style="flex:1;">
            <h3 style="margin:0;font-size:1rem;">\${quiz.title}</h3>
            <div style="display:flex;align-items:center;gap:12px;margin-top:6px;">
              <span style="font-size:0.75rem;color:#6b7280;">Question \${currentQ+1} of \${quiz.questions.length}</span>
              \${timerHtml}
            </div>
            <div class="progress-bar" style="height:4px;margin-top:8px;">
              <div class="progress-fill" style="width:\${progressPct}%;"></div>
            </div>
          </div>
        </div>
        <div class="modal-body">
          <h4 style="margin:0 0 20px;font-size:1rem;line-height:1.4;">\${currentQ+1}. \${q.text}</h4>
          <div id="optionsContainer">
            \${q.options.map((opt, i) => \`<div class="quiz-option \${answers[currentQ]===i?'selected':''}" onclick="selectAnswer(\${i})">
              <span style="font-weight:600;margin-right:8px;">\${String.fromCharCode(65+i)}.</span> \${opt}
            </div>\`).join('')}
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" onclick="closeModal()" \${currentQ>0?'':'disabled'} id="prevBtn" style="display:\${currentQ>0?'flex':'none'}">
            <i class="fas fa-arrow-left"></i> Previous
          </button>
          <span style="flex:1;"></span>
          \${currentQ < quiz.questions.length - 1 
            ? \`<button class="btn btn-primary" onclick="nextQuestion()" id="nextBtn"><i class="fas fa-arrow-right"></i> Next</button>\`
            : \`<button class="btn btn-success" onclick="submitQuiz('\${quizId}','\${courseId}')"><i class="fas fa-check"></i> Submit Quiz</button>\`}
        </div>
      </div>
    </div>\`;
  }
  
  window.quizState = { quiz, currentQ, answers, timeLeft };
  
  window.selectAnswer = (i) => {
    window.quizState.answers[window.quizState.currentQ] = i;
    answers[window.quizState.currentQ] = i;
    renderQuestion();
  };
  
  window.nextQuestion = () => {
    if (window.quizState.currentQ < quiz.questions.length - 1) {
      window.quizState.currentQ++;
      currentQ = window.quizState.currentQ;
      renderQuestion();
    }
  };
  
  if (timeLeft !== null) {
    timerInterval = setInterval(() => {
      timeLeft--;
      window.quizState.timeLeft = timeLeft;
      const timerEl = document.getElementById('quizTimer');
      if (timerEl) timerEl.textContent = \`\${Math.floor(timeLeft/60)}:\${String(timeLeft%60).padStart(2,'0')}\`;
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        submitQuiz(quizId, courseId);
      }
    }, 1000);
  }
  window._quizTimer = timerInterval;
  
  renderQuestion();
}

async function submitQuiz(quizId, courseId) {
  if (window._quizTimer) clearInterval(window._quizTimer);
  const { answers } = window.quizState;
  
  const res = await api('/api/quiz-attempts', {
    method: 'POST',
    body: JSON.stringify({ quizId, courseId, answers })
  });
  
  if (!res) return;
  
  // Show result
  const quizzes = await api('/api/courses/' + courseId + '/quizzes');
  const quiz = (quizzes || []).find(q => q.id === quizId);
  
  document.getElementById('modalContainer').innerHTML = \`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:480px;text-align:center;">
      <div class="modal-body" style="padding:40px;">
        <div style="font-size:4rem;margin-bottom:16px;">\${res.passed ? '🎉' : '😞'}</div>
        <h2 style="margin:0 0 8px;font-size:1.5rem;font-weight:700;">\${res.passed ? 'Quiz Passed!' : 'Quiz Failed'}</h2>
        <p style="color:#6b7280;margin:0 0 24px;">You scored \${res.score}% (Passing: \${quiz?.passingScore || 60}%)</p>
        <div style="font-size:3rem;font-weight:800;color:\${res.passed?'#059669':'#dc2626'};">\${res.score}%</div>
        <div style="background:#f8fafc;border-radius:10px;padding:16px;margin-top:20px;text-align:left;">
          <div style="font-size:0.8rem;font-weight:600;margin-bottom:8px;">Answer Review:</div>
          \${(quiz?.questions || []).map((q, i) => \`<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #e2e8f0;font-size:0.78rem;">
            <i class="fas \${answers[i]===q.correctIndex?'fa-check-circle':'fa-times-circle'}" style="color:\${answers[i]===q.correctIndex?'#059669':'#dc2626'};"></i>
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">\${q.text}</span>
          </div>\`).join('')}
        </div>
        \${res.passed ? '<p style="color:#059669;font-weight:600;margin-top:16px;"><i class="fas fa-unlock"></i> Assignment is now unlocked!</p>' : ''}
      </div>
      <div class="modal-footer" style="justify-content:center;">
        <button class="btn btn-primary" onclick="closeModal();showPage('lesson',{lessonId:window.current_lesson_id,courseId:'\${courseId}'})">Continue</button>
      </div>
    </div>
  </div>\`;
}

// ═══════════════════════════════════════════════════════
//  USERS
// ═══════════════════════════════════════════════════════
async function renderUsers() {
  const users = await api('/api/users');
  appData.users = users || [];
  
  const roleColors = { super_admin:'chip-red', city_admin:'chip-purple', campus_admin:'chip-blue', faculty:'chip-green', student:'chip-yellow' };
  const roleLabels = { super_admin:'Super Admin', city_admin:'City Admin', campus_admin:'Campus Admin', faculty:'Faculty', student:'Student' };
  
  let html = \`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div>
      <h2 style="margin:0;font-size:1.1rem;font-weight:600;">User Management</h2>
      <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">\${users.length} user(s)</p>
    </div>
    <button class="btn btn-primary" onclick="openCreateUserModal()"><i class="fas fa-user-plus"></i> Add User</button>
  </div>
  
  <div class="card" style="overflow:hidden;">
    <div style="padding:16px;border-bottom:1px solid #e2e8f0;display:flex;gap:12px;flex-wrap:wrap;">
      <input class="form-input" style="max-width:280px;" placeholder="🔍 Search users..." oninput="filterUsers(this.value)">
      <select class="form-input" style="max-width:160px;" onchange="filterUsersByRole(this.value)">
        <option value="">All Roles</option>
        <option value="student">Students</option>
        <option value="faculty">Faculty</option>
        <option value="campus_admin">Campus Admin</option>
        <option value="city_admin">City Admin</option>
        <option value="super_admin">Super Admin</option>
      </select>
    </div>
    <div style="overflow-x:auto;">
      <table class="table" id="usersTable">
        <thead><tr>
          <th>Name</th><th>Email</th><th>Role</th><th>Campus</th><th>Status</th><th>Actions</th>
        </tr></thead>
        <tbody>\`;
  
  (users || []).forEach(u => {
    const campus = appData.campuses.find(cp => cp.id === u.campusId);
    html += \`<tr data-name="\${u.name.toLowerCase()}" data-role="\${u.role}">
      <td><div style="display:flex;align-items:center;gap:10px;">
        <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;color:white;font-size:0.85rem;font-weight:600;flex-shrink:0;">\${u.name.charAt(0)}</div>
        <div><div style="font-weight:600;">\${u.name}</div><div style="font-size:0.72rem;color:#9ca3af;">\${u.id}</div></div>
      </div></td>
      <td style="color:#6b7280;">\${u.email}</td>
      <td><span class="chip \${roleColors[u.role]}">\${roleLabels[u.role]}</span></td>
      <td style="font-size:0.825rem;">\${campus?.name || '—'}</td>
      <td><span class="chip \${u.active?'chip-green':'chip-red'}">\${u.active?'Active':'Inactive'}</span></td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="openEditUserModal('\${u.id}')"><i class="fas fa-edit"></i></button>
        <button class="btn btn-secondary btn-sm" style="margin-left:4px;" onclick="toggleUserStatus('\${u.id}',\${!u.active})"><i class="fas fa-\${u.active?'ban':'check'}"></i></button>
      </td>
    </tr>\`;
  });
  
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

function filterUsers(q) {
  document.querySelectorAll('#usersTable tbody tr').forEach(row => {
    row.style.display = row.dataset.name.includes(q.toLowerCase()) ? '' : 'none';
  });
}

function filterUsersByRole(role) {
  document.querySelectorAll('#usersTable tbody tr').forEach(row => {
    row.style.display = (!role || row.dataset.role === role) ? '' : 'none';
  });
}

async function toggleUserStatus(userId, active) {
  await api('/api/users/' + userId, { method: 'PATCH', body: JSON.stringify({ active }) });
  await renderUsers();
}

// ═══════════════════════════════════════════════════════
//  NOTIFICATIONS
// ═══════════════════════════════════════════════════════
async function renderNotifications() {
  const notifs = await api('/api/notifications');
  appData.notifications = notifs || [];
  document.getElementById('notifBadge').classList.add('hidden');
  
  const canSend = ['super_admin','city_admin','campus_admin','faculty'].includes(currentUser.role);
  
  let html = \`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <h2 style="margin:0;font-size:1.1rem;font-weight:600;">Notifications</h2>
    \${canSend ? '<button class="btn btn-primary" onclick="openSendNotifModal()"><i class="fas fa-paper-plane"></i> Send Notification</button>' : ''}
  </div>\`;
  
  if ((notifs || []).length === 0) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-bell-slash fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;margin-top:12px;">No notifications</p></div>';
  } else {
    (notifs || []).forEach(n => {
      const unread = !n.reads.includes(currentUser.id);
      const colors = { info: { bg:'#eff6ff', border:'#3b82f6', icon:'fa-info-circle', text:'#1d4ed8' }, 
                       warning: { bg:'#fffbeb', border:'#f59e0b', icon:'fa-exclamation-triangle', text:'#b45309' },
                       urgent: { bg:'#fef2f2', border:'#ef4444', icon:'fa-exclamation-circle', text:'#b91c1c' } };
      const c = colors[n.type];
      html += \`<div onclick="markNotifRead('\${n.id}')" style="padding:16px 20px;border-radius:12px;background:\${c.bg};border-left:4px solid \${c.border};margin-bottom:12px;cursor:pointer;\${unread?'box-shadow:0 2px 8px rgba(0,0,0,0.08)':'opacity:0.75'}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <i class="fas \${c.icon}" style="color:\${c.text};"></i>
              <span style="font-weight:600;font-size:0.9rem;color:\${c.text};">\${n.title}</span>
              \${unread?'<span class="chip chip-blue" style="font-size:0.65rem;">UNREAD</span>':''}
              <span class="chip chip-gray" style="font-size:0.65rem;text-transform:none;">\${n.scope}</span>
            </div>
            <p style="margin:0 0 8px;font-size:0.875rem;color:#374151;line-height:1.5;">\${n.message}</p>
            <span style="font-size:0.72rem;color:#9ca3af;">\${new Date(n.createdAt).toLocaleString()} · \${n.reads.length} read(s)</span>
          </div>
        </div>
      </div>\`;
    });
  }
  
  document.getElementById('pageContainer').innerHTML = html;
  
  // Mark all as read
  (notifs || []).forEach(n => {
    if (!n.reads.includes(currentUser.id)) {
      api('/api/notifications/' + n.id + '/read', { method: 'POST' });
    }
  });
}

async function markNotifRead(id) {
  await api('/api/notifications/' + id + '/read', { method: 'POST' });
}

// ═══════════════════════════════════════════════════════
//  ENROLLMENTS
// ═══════════════════════════════════════════════════════
async function renderEnrollments() {
  const [enrollments, users, courses] = await Promise.all([
    api('/api/enrollments'), api('/api/users'), api('/api/courses')
  ]);
  
  let html = \`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div><h2 style="margin:0;font-size:1.1rem;font-weight:600;">Enrollments</h2>
    <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">\${(enrollments||[]).length} enrollment(s)</p></div>
    <button class="btn btn-primary" onclick="openEnrollModal()"><i class="fas fa-user-plus"></i> Enroll Student</button>
  </div>
  <div class="card" style="overflow:hidden;">
    <div style="overflow-x:auto;">
      <table class="table">
        <thead><tr><th>Student</th><th>Course</th><th>Enrolled By</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>\`;
  
  (enrollments || []).forEach(e => {
    const student = (users || []).find(u => u.id === e.studentId);
    const course = (courses || []).find(c => c.id === e.courseId);
    const enrolledBy = (users || []).find(u => u.id === e.enrolledBy);
    html += \`<tr>
      <td><div style="font-weight:600;">\${student?.name||'Unknown'}</div><div style="font-size:0.72rem;color:#9ca3af;">\${student?.email||''}</div></td>
      <td style="font-size:0.85rem;">\${course?.title||'Unknown'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">\${enrolledBy?.name||'System'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">\${new Date(e.enrolledAt).toLocaleDateString()}</td>
      <td><button class="btn btn-danger btn-sm" onclick="removeEnrollment('\${e.id}')"><i class="fas fa-trash"></i></button></td>
    </tr>\`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

async function removeEnrollment(id) {
  if (!confirm('Remove this enrollment?')) return;
  await api('/api/enrollments/' + id, { method: 'DELETE' });
  await renderEnrollments();
}

// ═══════════════════════════════════════════════════════
//  SUBMISSIONS
// ═══════════════════════════════════════════════════════
async function renderSubmissions() {
  const submissions = await api('/api/submissions');
  const users = await api('/api/users');
  const courses = await api('/api/courses');
  
  let html = \`<div style="margin-bottom:20px;">
    <h2 style="margin:0 0 4px;font-size:1.1rem;font-weight:600;">Assignment Submissions</h2>
    <p style="margin:0;font-size:0.8rem;color:#6b7280;">\${(submissions||[]).filter(s=>s.status==='submitted').length} pending review</p>
  </div>
  <div class="card" style="overflow:hidden;">
    <div style="overflow-x:auto;">
      <table class="table">
        <thead><tr><th>Student</th><th>Assignment</th><th>Course</th><th>Status</th><th>Score</th><th>Submitted</th><th>Actions</th></tr></thead>
        <tbody>\`;
  
  (submissions || []).sort((a,b)=>new Date(b.submittedAt)-new Date(a.submittedAt)).forEach(s => {
    const student = (users || []).find(u => u.id === s.studentId);
    const course = (courses || []).find(c => c.id === s.courseId);
    html += \`<tr>
      <td><div style="font-weight:600;">\${student?.name||'Unknown'}</div></td>
      <td style="font-size:0.825rem;">\${s.assignmentId}</td>
      <td style="font-size:0.8rem;color:#6b7280;">\${course?.title||'Unknown'}</td>
      <td><span class="chip \${s.status==='graded'?'chip-green':s.status==='returned'?'chip-red':'chip-blue'}">\${s.status}</span></td>
      <td style="font-weight:600;">\${s.score !== undefined ? s.score : '—'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">\${new Date(s.submittedAt).toLocaleDateString()}</td>
      <td>
        \${s.status==='submitted'?
          \`<button class="btn btn-success btn-sm" onclick="openGradeModal('\${s.id}')"><i class="fas fa-check"></i> Grade</button>\`:
          \`<button class="btn btn-secondary btn-sm" onclick="openGradeModal('\${s.id}')"><i class="fas fa-eye"></i> View</button>\`}
      </td>
    </tr>\`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  REPORTS
// ═══════════════════════════════════════════════════════
async function renderReports() {
  const stats = await api('/api/stats');
  const courses = await api('/api/courses');
  
  let html = \`<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Reports & Analytics</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
    \${statCard('Total Enrollments', stats.totalEnrollments||0, 'fa-user-graduate', '#3b82f6', '#eff6ff')}
    \${statCard('Quiz Pass Rate', (stats.quizPassRate||0)+'%', 'fa-check-circle', '#059669', '#dcfce7')}
    \${statCard('Video Completion', (stats.videoCompletionRate||0)+'%', 'fa-play-circle', '#8b5cf6', '#f5f3ff')}
    \${statCard('Pending Reviews', stats.pendingSubmissions||0, 'fa-clock', '#f59e0b', '#fef9c3')}
  </div>
  
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
    <div class="card" style="padding:20px;">
      <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Course Adoption</h3>
      <canvas id="courseChart" height="200"></canvas>
    </div>
    <div class="card" style="padding:20px;">
      <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Platform Overview</h3>
      <canvas id="overviewChart" height="200"></canvas>
    </div>
  </div>
  
  <div class="card" style="padding:20px;margin-top:20px;">
    <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Course Performance Summary</h3>
    <table class="table">
      <thead><tr><th>Course</th><th>Campus</th><th>Status</th><th>Sections</th></tr></thead>
      <tbody>\${(courses||[]).map(c=>{
        const campus = appData.campuses.find(cp=>cp.id===c.campusId);
        return \`<tr><td>\${c.title}</td><td>\${campus?.name||'—'}</td>
          <td><span class="chip \${c.status==='published'?'chip-green':'chip-yellow'}">\${c.status}</span></td>
          <td>\${c.sectionIds.length}</td></tr>\`;
      }).join('')}</tbody>
    </table>
  </div>\`;
  
  document.getElementById('pageContainer').innerHTML = html;
  
  setTimeout(() => {
    new Chart(document.getElementById('courseChart'), {
      type: 'bar',
      data: {
        labels: (courses||[]).slice(0,5).map(c=>c.title.substring(0,20)+'...'),
        datasets: [{ label: 'Sections', data: (courses||[]).slice(0,5).map(c=>c.sectionIds.length), backgroundColor: '#3b82f6' }]
      },
      options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
    new Chart(document.getElementById('overviewChart'), {
      type: 'pie',
      data: {
        labels: ['Students', 'Faculty', 'Published Courses'],
        datasets: [{ data: [stats.totalStudents||0, stats.totalFaculty||0, stats.totalCourses||0], backgroundColor: ['#3b82f6','#059669','#f59e0b'] }]
      },
      options: { responsive: true }
    });
  }, 100);
}

// ═══════════════════════════════════════════════════════
//  AUDIT LOGS
// ═══════════════════════════════════════════════════════
async function renderAudit() {
  const logs = await api('/api/audit-logs');
  const colors = { CREATE:'chip-green', UPDATE:'chip-blue', ENROLL:'chip-purple', SUBMIT:'chip-yellow', GRADE:'chip-orange' };
  
  let html = \`<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Audit Logs</h2>
  <div class="card" style="overflow:hidden;">
    <div style="overflow-x:auto;">
      <table class="table">
        <thead><tr><th>Action</th><th>Entity</th><th>Details</th><th>User</th><th>Timestamp</th></tr></thead>
        <tbody>\`;
  
  (logs || []).forEach(log => {
    const user = appData.users?.find(u => u.id === log.userId);
    html += \`<tr>
      <td><span class="chip \${colors[log.action]||'chip-gray'}">\${log.action}</span></td>
      <td style="font-size:0.825rem;font-weight:500;">\${log.entity}</td>
      <td style="font-size:0.8rem;color:#374151;">\${log.details}</td>
      <td style="font-size:0.8rem;color:#6b7280;">\${user?.name||log.userId}</td>
      <td style="font-size:0.75rem;color:#9ca3af;">\${new Date(log.timestamp).toLocaleString()}</td>
    </tr>\`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  CAMPUSES
// ═══════════════════════════════════════════════════════
function renderCampuses() {
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Cities & Campuses</h2>';
  html += '<div style="display:grid;gap:20px;">';
  
  appData.cities.forEach(city => {
    const cityCampuses = appData.campuses.filter(cp => cp.cityId === city.id);
    html += \`<div class="card" style="padding:20px;">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
        <div style="width:40px;height:40px;background:#eff6ff;border-radius:10px;display:flex;align-items:center;justify-content:center;">
          <i class="fas fa-city" style="color:#2563eb;"></i>
        </div>
        <div>
          <h3 style="margin:0;font-size:1rem;font-weight:600;">\${city.name}</h3>
          <span style="font-size:0.75rem;color:#6b7280;">Code: \${city.code} · \${cityCampuses.length} campus(es)</span>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;">\`;
    
    cityCampuses.forEach(cp => {
      html += \`<div style="padding:14px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
          <span style="font-weight:600;font-size:0.875rem;">\${cp.name}</span>
          <span class="chip \${cp.active?'chip-green':'chip-gray'}">\${cp.active?'Active':'Inactive'}</span>
        </div>
        <div style="font-size:0.75rem;color:#6b7280;">\${cp.code}</div>
      </div>\`;
    });
    html += '</div></div>';
  });
  html += '</div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  SECTIONS
// ═══════════════════════════════════════════════════════
function renderSections() {
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Classes & Sections</h2>';
  html += '<div class="card" style="overflow:hidden;"><table class="table"><thead><tr><th>Section</th><th>Campus</th><th>City</th></tr></thead><tbody>';
  
  appData.sections.forEach(s => {
    const campus = appData.campuses.find(cp => cp.id === s.campusId);
    const city = appData.cities.find(c => c.id === s.cityId);
    html += \`<tr><td><div style="font-weight:600;">\${s.name}</div><div style="font-size:0.72rem;color:#9ca3af;">\${s.id}</div></td>
      <td style="font-size:0.85rem;">\${campus?.name||'—'}</td>
      <td style="font-size:0.85rem;color:#6b7280;">\${city?.name||'—'}</td></tr>\`;
  });
  html += '</tbody></table></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  PROGRESS (Student)
// ═══════════════════════════════════════════════════════
async function renderProgress() {
  const progress = await api('/api/my-progress');
  
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">My Learning Progress</h2>';
  
  if (!(progress || []).length) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-book-open fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;">Not enrolled in any courses</p></div>';
  } else {
    (progress || []).forEach(p => {
      html += \`<div class="card" style="padding:20px;margin-bottom:16px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <h3 style="margin:0 0 4px;font-size:1rem;font-weight:600;">\${p.course?.title}</h3>
            <p style="margin:0;font-size:0.8rem;color:#6b7280;">\${p.totalLessons} lessons</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.5rem;font-weight:700;color:#2563eb;">\${p.overallProgress}%</div>
            <div style="font-size:0.75rem;color:#6b7280;">Overall Progress</div>
          </div>
        </div>
        <div class="progress-bar" style="height:10px;margin-bottom:16px;">
          <div class="progress-fill" style="width:\${p.overallProgress}%;"></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;">
          \${miniStat('Lessons Done', p.completedLessons+'/'+p.totalLessons, '#3b82f6')}
          \${miniStat('Quizzes Passed', p.quizzesPassed, '#059669')}
          \${miniStat('Assignments', p.assignmentsSubmitted, '#f59e0b')}
          \${miniStat('Graded', p.assignmentsGraded, '#8b5cf6')}
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:14px;" onclick="showPage('course_detail',{courseId:'\${p.course?.id}'})">
          <i class="fas fa-play"></i> Continue Learning
        </button>
      </div>\`;
    });
  }
  document.getElementById('pageContainer').innerHTML = html;
}

function miniStat(label, value, color) {
  return \`<div style="text-align:center;padding:12px;background:#f8fafc;border-radius:8px;">
    <div style="font-size:1.4rem;font-weight:700;color:\${color};">\${value}</div>
    <div style="font-size:0.72rem;color:#6b7280;">\${label}</div>
  </div>\`;
}

// ═══════════════════════════════════════════════════════
//  GRADES (Student)
// ═══════════════════════════════════════════════════════
async function renderGrades() {
  const [submissions, progress] = await Promise.all([api('/api/submissions'), api('/api/my-progress')]);
  
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">My Grades</h2>';
  
  const graded = (submissions || []).filter(s => s.status === 'graded');
  if (graded.length === 0) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-star fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;">No graded assignments yet</p></div>';
  } else {
    html += '<div class="card" style="overflow:hidden;"><table class="table"><thead><tr><th>Assignment</th><th>Score</th><th>Status</th><th>Feedback</th><th>Date</th></tr></thead><tbody>';
    graded.forEach(s => {
      html += \`<tr>
        <td style="font-weight:600;font-size:0.875rem;">\${s.assignmentId}</td>
        <td><span style="font-size:1.1rem;font-weight:700;color:\${s.score>=60?'#059669':'#dc2626'};">\${s.score}</span><span style="color:#9ca3af;font-size:0.75rem;">/100</span></td>
        <td><span class="chip \${s.status==='graded'?'chip-green':'chip-red'}">\${s.status}</span></td>
        <td style="font-size:0.8rem;color:#6b7280;">\${s.feedback||'—'}</td>
        <td style="font-size:0.75rem;color:#9ca3af;">\${new Date(s.gradedAt||s.submittedAt).toLocaleDateString()}</td>
      </tr>\`;
    });
    html += '</tbody></table></div>';
  }
  document.getElementById('pageContainer').innerHTML = html;
}

// ═══════════════════════════════════════════════════════
//  PROFILE
// ═══════════════════════════════════════════════════════
function renderProfile() {
  const campus = appData.campuses.find(cp => cp.id === currentUser.campusId);
  const city = appData.cities.find(c => c.id === currentUser.cityId);
  
  const html = \`<div style="max-width:600px;">
    <div class="card" style="padding:32px;text-align:center;margin-bottom:20px;">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;color:white;font-size:2rem;font-weight:700;margin:0 auto 16px;">
        \${currentUser.name.charAt(0)}
      </div>
      <h2 style="margin:0 0 4px;font-size:1.25rem;font-weight:700;">\${currentUser.name}</h2>
      <p style="margin:0 0 12px;color:#6b7280;">\${formatRole(currentUser.role)}</p>
      <span class="chip chip-green">Active</span>
    </div>
    <div class="card" style="padding:24px;">
      <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Account Details</h3>
      <div style="display:grid;gap:12px;">
        \${profileRow('fa-envelope', 'Email', currentUser.email)}
        \${profileRow('fa-id-badge', 'User ID', currentUser.id)}
        \${profileRow('fa-shield-alt', 'Role', formatRole(currentUser.role))}
        \${campus ? profileRow('fa-university', 'Campus', campus.name) : ''}
        \${city ? profileRow('fa-city', 'City', city.name) : ''}
        \${profileRow('fa-calendar', 'Member Since', new Date(currentUser.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}))}
      </div>
    </div>
  </div>\`;
  document.getElementById('pageContainer').innerHTML = html;
}

function profileRow(icon, label, value) {
  return \`<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f8fafc;border-radius:8px;">
    <div style="width:36px;height:36px;background:#eff6ff;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
      <i class="fas \${icon}" style="color:#2563eb;font-size:0.85rem;"></i>
    </div>
    <div><div style="font-size:0.72rem;color:#9ca3af;">\${label}</div><div style="font-weight:600;font-size:0.875rem;">\${value}</div></div>
  </div>\`;
}

// ═══════════════════════════════════════════════════════
//  MODALS
// ═══════════════════════════════════════════════════════
function closeModal() {
  document.getElementById('modalContainer').innerHTML = '';
}

function showModal(html) {
  document.getElementById('modalContainer').innerHTML = \`<div class="modal-backdrop" onclick="if(event.target===this)closeModal()">\${html}</div>\`;
}

// Create User Modal
function openCreateUserModal() {
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Add New User</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div><label class="form-label">Full Name *</label><input id="un" class="form-input" placeholder="Dr. John Smith"></div>
        <div><label class="form-label">Email *</label><input id="ue" class="form-input" type="email" placeholder="john@superior.edu.pk"></div>
        <div><label class="form-label">Password *</label><input id="up" class="form-input" type="password" placeholder="Password"></div>
        <div><label class="form-label">Role *</label>
          <select id="ur" class="form-input">
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="campus_admin">Campus Admin</option>
            <option value="city_admin">City Admin</option>
          </select>
        </div>
        <div><label class="form-label">City</label>
          <select id="ucity" class="form-input">
            <option value="">Select City</option>
            \${appData.cities.map(c=>\`<option value="\${c.id}">\${c.name}</option>\`).join('')}
          </select>
        </div>
        <div><label class="form-label">Campus</label>
          <select id="ucampus" class="form-input">
            <option value="">Select Campus</option>
            \${appData.campuses.map(c=>\`<option value="\${c.id}">\${c.name}</option>\`).join('')}
          </select>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createUser()"><i class="fas fa-save"></i> Create User</button>
    </div>
  </div>\`);
}

async function createUser() {
  const data = {
    name: document.getElementById('un').value,
    email: document.getElementById('ue').value,
    password: document.getElementById('up').value,
    role: document.getElementById('ur').value,
    cityId: document.getElementById('ucity').value || undefined,
    campusId: document.getElementById('ucampus').value || undefined,
  };
  if (!data.name || !data.email || !data.password) return showToast('Fill all required fields', 'error');
  await api('/api/users', { method: 'POST', body: JSON.stringify(data) });
  closeModal(); showToast('User created!', 'success'); await renderUsers();
}

// Edit User Modal
async function openEditUserModal(userId) {
  const user = appData.users?.find(u => u.id === userId);
  if (!user) return;
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Edit User: \${user.name}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div><label class="form-label">Full Name</label><input id="en" class="form-input" value="\${user.name}"></div>
        <div><label class="form-label">Email</label><input id="ee" class="form-input" type="email" value="\${user.email}"></div>
        <div><label class="form-label">City</label>
          <select id="ecity" class="form-input">
            <option value="">Select City</option>
            \${appData.cities.map(c=>\`<option value="\${c.id}" \${c.id===user.cityId?'selected':''}>\${c.name}</option>\`).join('')}
          </select>
        </div>
        <div><label class="form-label">Campus</label>
          <select id="ecampus" class="form-input">
            <option value="">Select Campus</option>
            \${appData.campuses.map(c=>\`<option value="\${c.id}" \${c.id===user.campusId?'selected':''}>\${c.name}</option>\`).join('')}
          </select>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="updateUser('\${userId}')"><i class="fas fa-save"></i> Update</button>
    </div>
  </div>\`);
}

async function updateUser(userId) {
  const data = { name: document.getElementById('en').value, email: document.getElementById('ee').value,
    cityId: document.getElementById('ecity').value || undefined, campusId: document.getElementById('ecampus').value || undefined };
  await api('/api/users/' + userId, { method: 'PATCH', body: JSON.stringify(data) });
  closeModal(); showToast('User updated!', 'success'); await renderUsers();
}

// Create Course Modal
function openCreateCourseModal() {
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Create New Course</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Course Title *</label><input id="ct" class="form-input" placeholder="e.g. Biology XI - Cell Structure"></div>
      <div><label class="form-label">Description</label><textarea id="cd" class="form-input" rows="3" placeholder="Course description..."></textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">City</label>
          <select id="cCity" class="form-input">
            \${appData.cities.map(c=>\`<option value="\${c.id}">\${c.name}</option>\`).join('')}
          </select>
        </div>
        <div><label class="form-label">Campus</label>
          <select id="cCampus" class="form-input">
            \${appData.campuses.map(cp=>\`<option value="\${cp.id}">\${cp.name}</option>\`).join('')}
          </select>
        </div>
      </div>
      <div><label class="form-label">Thumbnail URL</label><input id="cThumb" class="form-input" placeholder="https://..."></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createCourse()"><i class="fas fa-save"></i> Create Course</button>
    </div>
  </div>\`);
}

async function createCourse() {
  const data = {
    title: document.getElementById('ct').value,
    description: document.getElementById('cd').value,
    cityId: document.getElementById('cCity').value,
    campusId: document.getElementById('cCampus').value,
    facultyId: currentUser.id,
    thumbnail: document.getElementById('cThumb').value,
    status: 'draft', sectionIds: []
  };
  if (!data.title) return showToast('Title is required', 'error');
  await api('/api/courses', { method: 'POST', body: JSON.stringify(data) });
  closeModal(); showToast('Course created!', 'success'); await renderCourses();
}

async function toggleCourseStatus(courseId, currentStatus) {
  const newStatus = currentStatus === 'published' ? 'archived' : 'published';
  await api('/api/courses/' + courseId, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
  showToast('Course status updated!', 'success');
  await renderCourseDetail(courseId);
}

// Add Lesson Modal
function openAddLessonModal(courseId) {
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Add New Lesson</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Lesson Title *</label><input id="lt" class="form-input" placeholder="e.g. Introduction to Cell Theory"></div>
      <div><label class="form-label">Description</label><textarea id="ld" class="form-input" rows="2"></textarea></div>
      <div><label class="form-label">YouTube Video URL *</label><input id="lv" class="form-input" placeholder="https://www.youtube.com/embed/VIDEO_ID"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Duration (seconds)</label><input id="ldur" class="form-input" type="number" placeholder="600" value="600"></div>
        <div><label class="form-label">Order</label><input id="lord" class="form-input" type="number" placeholder="1" value="1"></div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="addLesson('\${courseId}')"><i class="fas fa-save"></i> Add Lesson</button>
    </div>
  </div>\`);
}

async function addLesson(courseId) {
  const data = { title: document.getElementById('lt').value, description: document.getElementById('ld').value,
    videoUrl: document.getElementById('lv').value, videoDuration: parseInt(document.getElementById('ldur').value)||600,
    order: parseInt(document.getElementById('lord').value)||1 };
  if (!data.title || !data.videoUrl) return showToast('Title and Video URL are required', 'error');
  await api('/api/courses/' + courseId + '/lessons', { method: 'POST', body: JSON.stringify(data) });
  closeModal(); showToast('Lesson added!', 'success'); await renderCourseDetail(courseId);
}

// Add Quiz Modal
function openAddQuizModal(courseId, lessonId, editQuizId) {
  showModal(\`<div class="modal" style="max-width:700px;">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Add Quiz to Lesson</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Quiz Title *</label><input id="qt" class="form-input" placeholder="Quiz: Introduction"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
        <div><label class="form-label">Passing Score (%)</label><input id="qps" class="form-input" type="number" value="60"></div>
        <div><label class="form-label">Attempt Limit</label><input id="qal" class="form-input" type="number" value="3"></div>
        <div><label class="form-label">Time Limit (min)</label><input id="qtl" class="form-input" type="number" value="15"></div>
      </div>
      <div id="questionsContainer">
        <label class="form-label">Questions</label>
        <div id="questionsList"></div>
        <button class="btn btn-secondary btn-sm" onclick="addQuestion()"><i class="fas fa-plus"></i> Add Question</button>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveQuiz('\${courseId}','\${lessonId}')"><i class="fas fa-save"></i> Save Quiz</button>
    </div>
  </div>\`);
  
  window._questions = [];
  addQuestion();
}

window.addQuestion = function() {
  window._questions = window._questions || [];
  const idx = window._questions.length;
  window._questions.push({ text: '', options: ['', '', '', ''], correctIndex: 0 });
  
  const list = document.getElementById('questionsList');
  const div = document.createElement('div');
  div.style = 'padding:14px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:10px;';
  div.innerHTML = \`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
    <span style="font-weight:600;font-size:0.825rem;">Question \${idx+1}</span>
    <button onclick="removeQuestion(\${idx})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
  </div>
  <input class="form-input" style="margin-bottom:8px;" placeholder="Question text" oninput="window._questions[\${idx}].text=this.value">
  \${[0,1,2,3].map(i=>\`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
    <input type="radio" name="correct\${idx}" value="\${i}" \${i===0?'checked':''} onchange="window._questions[\${idx}].correctIndex=\${i}">
    <input class="form-input" style="flex:1;" placeholder="Option \${String.fromCharCode(65+i)}" oninput="window._questions[\${idx}].options[\${i}]=this.value">
  </div>\`).join('')}\`;
  list.appendChild(div);
};

window.removeQuestion = function(idx) {
  window._questions.splice(idx, 1);
  const list = document.getElementById('questionsList');
  list.children[idx]?.remove();
};

async function saveQuiz(courseId, lessonId) {
  const data = {
    lessonId, title: document.getElementById('qt').value,
    passingScore: parseInt(document.getElementById('qps').value)||60,
    attemptLimit: parseInt(document.getElementById('qal').value)||3,
    timeLimitMinutes: parseInt(document.getElementById('qtl').value)||15,
    questions: (window._questions||[]).map((q,i)=>({id:'q'+Date.now()+i, ...q}))
  };
  if (!data.title) return showToast('Title is required', 'error');
  await api('/api/courses/' + courseId + '/quizzes', { method: 'POST', body: JSON.stringify(data) });
  closeModal(); showToast('Quiz added!', 'success'); await renderCourseDetail(courseId);
}

// Enroll Modal
async function openEnrollModal() {
  const students = (appData.users || await api('/api/users') || []).filter(u => u.role === 'student');
  const courses = appData.courses || await api('/api/courses') || [];
  
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Enroll Student</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Student *</label>
        <select id="esStudent" class="form-input">
          <option value="">Select Student</option>
          \${students.map(s=>\`<option value="\${s.id}">\${s.name} (\${s.email})</option>\`).join('')}
        </select>
      </div>
      <div><label class="form-label">Course *</label>
        <select id="esCourse" class="form-input">
          <option value="">Select Course</option>
          \${courses.map(c=>\`<option value="\${c.id}">\${c.title}</option>\`).join('')}
        </select>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="enrollStudent()"><i class="fas fa-user-plus"></i> Enroll</button>
    </div>
  </div>\`);
}

async function enrollStudent() {
  const studentId = document.getElementById('esStudent').value;
  const courseId = document.getElementById('esCourse').value;
  if (!studentId || !courseId) return showToast('Select student and course', 'error');
  const res = await api('/api/enrollments', { method: 'POST', body: JSON.stringify({ studentId, courseId }) });
  if (res?.error) return showToast(res.error, 'error');
  closeModal(); showToast('Student enrolled!', 'success'); await renderEnrollments();
}

// Submit Assignment Modal
function openSubmitAssignmentModal(assignmentId, courseId) {
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Submit Assignment</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Your Response *</label>
        <textarea id="subText" class="form-input" rows="5" placeholder="Write your response here..."></textarea>
      </div>
      <div><label class="form-label">File Name (optional)</label>
        <input id="subFile" class="form-input" placeholder="e.g. my_assignment.pdf">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="submitAssignment('\${assignmentId}','\${courseId}')"><i class="fas fa-upload"></i> Submit</button>
    </div>
  </div>\`);
}

async function submitAssignment(assignmentId, courseId) {
  const text = document.getElementById('subText').value;
  const fileOriginalName = document.getElementById('subFile').value;
  if (!text) return showToast('Please write your response', 'error');
  const res = await api('/api/submissions', { method: 'POST', body: JSON.stringify({ assignmentId, courseId, text, fileOriginalName }) });
  if (res?.error) return showToast(res.error, 'error');
  closeModal(); showToast('Assignment submitted successfully!', 'success'); await renderCourseDetail(courseId);
}

// Grade Modal
async function openGradeModal(submissionId) {
  const submissions = await api('/api/submissions');
  const sub = (submissions||[]).find(s => s.id === submissionId);
  if (!sub) return;
  
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Grade Submission</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div style="padding:14px;background:#f8fafc;border-radius:8px;">
        <div style="font-size:0.8rem;font-weight:600;margin-bottom:6px;">Student Response:</div>
        <p style="margin:0;font-size:0.875rem;color:#374151;">\${sub.text||'No text response'}</p>
        \${sub.fileOriginalName?'<p style="margin:8px 0 0;font-size:0.75rem;color:#6b7280;"><i class="fas fa-file"></i> '+sub.fileOriginalName+'</p>':''}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Score (0-100) *</label><input id="gScore" class="form-input" type="number" min="0" max="100" value="\${sub.score||''}" placeholder="85"></div>
        <div><label class="form-label">Status</label>
          <select id="gStatus" class="form-input">
            <option value="graded" \${sub.status==='graded'?'selected':''}>Graded</option>
            <option value="returned" \${sub.status==='returned'?'selected':''}>Returned (Rework)</option>
          </select>
        </div>
      </div>
      <div><label class="form-label">Feedback</label>
        <textarea id="gFeedback" class="form-input" rows="3" placeholder="Write feedback...">\${sub.feedback||''}</textarea>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="gradeSubmission('\${submissionId}')"><i class="fas fa-check"></i> Save Grade</button>
    </div>
  </div>\`);
}

async function gradeSubmission(submissionId) {
  const score = parseInt(document.getElementById('gScore').value);
  const status = document.getElementById('gStatus').value;
  const feedback = document.getElementById('gFeedback').value;
  if (isNaN(score)) return showToast('Enter a valid score', 'error');
  await api('/api/submissions/' + submissionId + '/grade', { method: 'PATCH', body: JSON.stringify({ score, status, feedback }) });
  closeModal(); showToast('Submission graded!', 'success'); await renderSubmissions();
}

// Send Notification Modal
function openSendNotifModal() {
  showModal(\`<div class="modal">
    <div class="modal-header">
      <h3 style="margin:0;font-size:1rem;">Send Notification</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.2rem;color:#9ca3af;">×</button>
    </div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Title *</label><input id="nTitle" class="form-input" placeholder="Notification title..."></div>
      <div><label class="form-label">Message *</label><textarea id="nMsg" class="form-input" rows="3" placeholder="Notification message..."></textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Type</label>
          <select id="nType" class="form-input">
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div><label class="form-label">Scope</label>
          <select id="nScope" class="form-input">
            <option value="global">Global (All)</option>
            <option value="city">City</option>
            <option value="campus">Campus</option>
            <option value="course">Course</option>
          </select>
        </div>
      </div>
      <div><label class="form-label">Scope ID (optional)</label>
        <input id="nScopeId" class="form-input" placeholder="e.g. c1 for City, cp1 for Campus, cr1 for Course">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="sendNotification()"><i class="fas fa-paper-plane"></i> Send</button>
    </div>
  </div>\`);
}

async function sendNotification() {
  const data = {
    title: document.getElementById('nTitle').value,
    message: document.getElementById('nMsg').value,
    type: document.getElementById('nType').value,
    scope: document.getElementById('nScope').value,
    scopeId: document.getElementById('nScopeId').value || undefined
  };
  if (!data.title || !data.message) return showToast('Title and message required', 'error');
  await api('/api/notifications', { method: 'POST', body: JSON.stringify(data) });
  closeModal(); showToast('Notification sent!', 'success'); await renderNotifications();
}

// ═══════════════════════════════════════════════════════
//  TOAST
// ═══════════════════════════════════════════════════════
function showToast(message, type = 'info') {
  const colors = { success: '#059669', error: '#dc2626', info: '#2563eb', warning: '#f59e0b' };
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warning: 'fa-exclamation-circle' };
  const toast = document.createElement('div');
  toast.style = \`position:fixed;bottom:24px;right:24px;background:\${colors[type]};color:white;padding:12px 20px;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.2);font-size:0.875rem;font-weight:500;z-index:9999;display:flex;align-items:center;gap:8px;max-width:360px;animation:slideIn 0.3s ease;\`;
  toast.innerHTML = \`<i class="fas \${icons[type]}"></i> \${message}\`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ═══════════════════════════════════════════════════════
//  INIT ON LOAD
// ═══════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', async () => {
  if (sessionId) {
    await initApp();
  }
});

// Add slide-in animation
const style = document.createElement('style');
style.textContent = '@keyframes slideIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}';
document.head.appendChild(style);
</script>
</body>
</html>
`)
})

export default app
