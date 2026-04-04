// ═══════════════════════════════════════════════════════════
//  SUPERIOR COLLEGES LMS – Frontend Application v2.0
// ═══════════════════════════════════════════════════════════

// ── State ──────────────────────────────────────────────────
let currentUser = null;
let sessionId = localStorage.getItem('lms_session') || '';
let currentPage = 'dashboard';
let appData = { cities:[], campuses:[], sections:[], courses:[], enrollments:[], notifications:[], stats:{}, users:[] };

// ── API Helper ─────────────────────────────────────────────
async function api(path, options = {}) {
  try {
    const res = await fetch(path, { headers: { 'Content-Type':'application/json', 'x-session-id':sessionId }, ...options });
    if (res.status === 401) { doLogout(); return null; }
    return res.json();
  } catch(e) { console.error('API error:', e); return null; }
}

// ── Auth ───────────────────────────────────────────────────
function fillCreds(email, pass) {
  document.getElementById('loginEmail').value = email;
  document.getElementById('loginPassword').value = pass;
}
async function doLogin() {
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.classList.add('hidden');
  try {
    const res = await fetch('/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email,password}) });
    const data = await res.json();
    if (!res.ok) { errEl.textContent = data.error||'Login failed'; errEl.classList.remove('hidden'); return; }
    sessionId = data.sessionId; currentUser = data.user;
    localStorage.setItem('lms_session', sessionId);
    await initApp();
  } catch(e) { errEl.textContent = 'Connection error'; errEl.classList.remove('hidden'); }
}
async function doLogout() {
  await fetch('/auth/logout', { method:'POST', headers:{'x-session-id':sessionId} });
  localStorage.removeItem('lms_session'); sessionId=''; currentUser=null;
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('app').classList.add('hidden');
}

// ── Init ───────────────────────────────────────────────────
async function initApp() {
  if (!sessionId) return;
  if (!currentUser) { currentUser = await api('/auth/me'); if (!currentUser) return; }
  const [cities, campuses, sections, stats, notifs] = await Promise.all([
    api('/api/cities'), api('/api/campuses'), api('/api/sections'),
    api('/api/stats'), api('/api/notifications')
  ]);
  appData.cities = cities||[]; appData.campuses = campuses||[]; appData.sections = sections||[];
  appData.stats = stats||{}; appData.notifications = notifs||[];
  const unread = appData.notifications.filter(n => !n.reads.includes(currentUser.id));
  if (unread.length > 0) document.getElementById('notifBadge').classList.remove('hidden');
  document.getElementById('userName').textContent = currentUser.name;
  document.getElementById('userRole').textContent = formatRole(currentUser.role);
  document.getElementById('userAvatar').textContent = currentUser.name.charAt(0).toUpperCase();
  buildSidebar();
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  showPage('dashboard');
}
function formatRole(role) {
  const m = { super_admin:'Super Administrator', city_admin:'City / Regional Admin', campus_admin:'Campus Administrator', faculty:'Faculty Member', student:'Student' };
  return m[role] || role;
}

// ── Sidebar ────────────────────────────────────────────────
function buildSidebar() {
  const role = currentUser.role;
  const items = [];
  items.push({ section:'Main' });
  items.push({ icon:'fa-tachometer-alt', label:'Dashboard', page:'dashboard' });
  items.push({ icon:'fa-bell', label:'Notifications', page:'notifications' });
  if (['super_admin','city_admin','campus_admin'].includes(role)) {
    items.push({ section:'Administration' });
    if (role === 'super_admin') {
      items.push({ icon:'fa-city', label:'Cities & Campuses', page:'campuses' });
      items.push({ icon:'fa-layer-group', label:'Classes & Sections', page:'sections' });
    }
    items.push({ icon:'fa-users', label:'User Management', page:'users' });
    if (role !== 'super_admin') items.push({ icon:'fa-sitemap', label:'Classes & Sections', page:'sections' });
    items.push({ icon:'fa-clipboard-list', label:'Audit Logs', page:'audit' });
  }
  items.push({ section:'Learning' });
  items.push({ icon:'fa-book-open', label:'Courses', page:'courses' });
  if (['faculty','campus_admin','super_admin'].includes(role)) {
    items.push({ icon:'fa-user-graduate', label:'Enrollments', page:'enrollments' });
    items.push({ icon:'fa-tasks', label:'Submissions', page:'submissions' });
    items.push({ icon:'fa-chart-bar', label:'Reports', page:'reports' });
  }
  if (role === 'student') {
    items.push({ icon:'fa-chart-line', label:'My Progress', page:'progress' });
    items.push({ icon:'fa-trophy', label:'My Grades', page:'grades' });
  }
  items.push({ section:'Account' });
  items.push({ icon:'fa-user-circle', label:'My Profile', page:'profile' });
  document.getElementById('sidebarNav').innerHTML = items.map(item => {
    if (item.section) return `<div class="nav-section">${item.section}</div>`;
    return `<div class="nav-item" id="nav-${item.page}" onclick="showPage('${item.page}')"><i class="fas ${item.icon}"></i> ${item.label}</div>`;
  }).join('');
}
function toggleSidebar() { document.getElementById('sidebar').classList.toggle('open'); }

// ── Router ─────────────────────────────────────────────────
const pageTitles = {
  dashboard:'Dashboard', notifications:'Notifications', campuses:'Cities & Campuses',
  users:'User Management', sections:'Classes & Sections', courses:'Courses',
  enrollments:'Enrollments', submissions:'Assignment Submissions', reports:'Reports & Analytics',
  audit:'Audit Logs', progress:'My Learning Progress', grades:'My Grades', profile:'My Profile',
  course_detail:'Course Detail', lesson:'Lesson Player'
};
async function showPage(page, params = {}) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const navEl = document.getElementById('nav-'+page);
  if (navEl) navEl.classList.add('active');
  document.getElementById('pageTitle').textContent = pageTitles[page]||page;
  const container = document.getElementById('pageContainer');
  container.innerHTML = '<div style="display:flex;justify-content:center;padding:60px;"><div class="loader"></div></div>';
  switch(page) {
    case 'dashboard':     await renderDashboard(); break;
    case 'notifications': await renderNotifications(); break;
    case 'campuses':      await renderCampuses(); break;
    case 'users':         await renderUsers(); break;
    case 'sections':      await renderSections(); break;
    case 'courses':       await renderCourses(); break;
    case 'enrollments':   await renderEnrollments(); break;
    case 'submissions':   await renderSubmissions(); break;
    case 'reports':       await renderReports(); break;
    case 'audit':         await renderAudit(); break;
    case 'progress':      await renderProgress(); break;
    case 'grades':        await renderGrades(); break;
    case 'profile':       renderProfile(); break;
    case 'course_detail': await renderCourseDetail(params.courseId); break;
    case 'lesson':        await renderLesson(params.lessonId, params.courseId); break;
    default: container.innerHTML = '<div class="card" style="padding:40px;text-align:center;color:#6b7280;">Page not found</div>';
  }
}

// ── Dashboard ──────────────────────────────────────────────
async function renderDashboard() {
  const stats = appData.stats;
  const role = currentUser.role;
  let html = `<div style="background:linear-gradient(135deg,#1e3a5f,#2563eb);border-radius:16px;padding:28px 32px;margin-bottom:24px;color:white;">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
      <div>
        <h2 style="margin:0;font-size:1.4rem;">Welcome back, ${currentUser.name.split(' ')[0]}! 👋</h2>
        <p style="margin:6px 0 0;opacity:0.8;font-size:0.9rem;">${formatRole(role)} &middot; Superior Colleges LMS</p>
      </div>
      <div style="background:rgba(255,255,255,0.15);padding:12px 20px;border-radius:12px;text-align:center;">
        <div style="font-size:1.5rem;font-weight:700;">${new Date().toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div>
        <div style="font-size:0.75rem;opacity:0.8;">${new Date().toLocaleDateString('en-US',{weekday:'long'})}</div>
      </div>
    </div>
  </div>`;

  html += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">';
  if (role === 'student') {
    const progress = await api('/api/my-progress') || [];
    const totalCourses = progress.length;
    const avgProg = totalCourses > 0 ? Math.round(progress.reduce((s,p) => s+p.overallProgress,0)/totalCourses) : 0;
    const quizzesPassed = progress.reduce((s,p) => s+p.quizzesPassed,0);
    const assigned = progress.reduce((s,p) => s+p.assignmentsSubmitted,0);
    html += statCard('Enrolled Courses', totalCourses, 'fa-book-open', '#3b82f6', '#eff6ff');
    html += statCard('Avg. Progress', avgProg+'%', 'fa-chart-line', '#8b5cf6', '#f5f3ff');
    html += statCard('Quizzes Passed', quizzesPassed, 'fa-check-circle', '#059669', '#dcfce7');
    html += statCard('Submitted', assigned, 'fa-file-alt', '#f59e0b', '#fef9c3');
  } else {
    html += statCard('Active Campuses', stats.totalCampuses||0, 'fa-university', '#3b82f6', '#eff6ff');
    html += statCard('Total Students', stats.totalStudents||0, 'fa-user-graduate', '#8b5cf6', '#f5f3ff');
    html += statCard('Faculty Members', stats.totalFaculty||0, 'fa-chalkboard-teacher', '#059669', '#dcfce7');
    html += statCard('Active Courses', stats.totalCourses||0, 'fa-book-open', '#f59e0b', '#fef9c3');
  }
  html += '</div>';

  html += '<div style="display:grid;grid-template-columns:2fr 1fr;gap:20px;">';
  html += '<div>';
  if (role === 'student') {
    const courses = await api('/api/courses') || [];
    html += `<div class="card" style="padding:20px;margin-bottom:20px;"><h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📚 Continue Learning</h3><div style="display:grid;gap:12px;">`;
    courses.slice(0,3).forEach(course => {
      html += `<div onclick="showPage('course_detail',{courseId:'${course.id}'})" style="display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #e2e8f0;border-radius:10px;cursor:pointer;" onmouseover="this.style.borderColor='#93c5fd'" onmouseout="this.style.borderColor='#e2e8f0'">
        <div style="width:48px;height:48px;border-radius:8px;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fas fa-book-open" style="color:white;"></i></div>
        <div style="flex:1;min-width:0;"><div style="font-weight:600;font-size:0.875rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${course.title}</div>
        <div style="font-size:0.75rem;color:#6b7280;margin-top:2px;">🟢 In Progress</div></div>
        <i class="fas fa-chevron-right" style="color:#9ca3af;"></i></div>`;
    });
    html += '</div></div>';
  } else {
    html += `<div class="card" style="padding:20px;margin-bottom:20px;"><h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📊 Performance Overview</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div style="text-align:center;padding:16px;background:#eff6ff;border-radius:10px;"><div style="font-size:2rem;font-weight:700;color:#2563eb;">${stats.quizPassRate||0}%</div><div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Quiz Pass Rate</div></div>
        <div style="text-align:center;padding:16px;background:#dcfce7;border-radius:10px;"><div style="font-size:2rem;font-weight:700;color:#059669;">${stats.videoCompletionRate||0}%</div><div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Video Completion</div></div>
        <div style="text-align:center;padding:16px;background:#fef9c3;border-radius:10px;"><div style="font-size:2rem;font-weight:700;color:#d97706;">${stats.totalEnrollments||0}</div><div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Total Enrollments</div></div>
        <div style="text-align:center;padding:16px;background:#fee2e2;border-radius:10px;"><div style="font-size:2rem;font-weight:700;color:#dc2626;">${stats.pendingSubmissions||0}</div><div style="font-size:0.8rem;color:#6b7280;margin-top:4px;">Pending Reviews</div></div>
      </div></div>`;
    html += '<div class="card" style="padding:20px;"><h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">🕒 Recent Activity</h3>';
    const logs = stats.recentActivity||[];
    if (!logs.length) { html += '<p style="color:#9ca3af;text-align:center;padding:20px;">No recent activity</p>'; }
    else {
      html += '<div style="display:grid;gap:8px;">';
      logs.forEach(log => {
        html += `<div style="display:flex;align-items:flex-start;gap:10px;padding:10px;background:#f8fafc;border-radius:8px;">
          <div style="width:8px;height:8px;border-radius:50%;background:#2563eb;margin-top:6px;flex-shrink:0;"></div>
          <div><div style="font-size:0.8rem;color:#374151;">${log.details}</div>
          <div style="font-size:0.72rem;color:#9ca3af;">${new Date(log.timestamp).toLocaleString()}</div></div></div>`;
      });
      html += '</div>';
    }
    html += '</div>';
  }
  html += '</div>';

  html += '<div><div class="card" style="padding:20px;">';
  html += '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;"><h3 style="margin:0;font-size:1rem;font-weight:600;">🔔 Notifications</h3><button class="btn btn-secondary btn-sm" onclick="showPage(\'notifications\')">View All</button></div>';
  const notifs = appData.notifications.slice(0,5);
  if (!notifs.length) { html += '<p style="color:#9ca3af;text-align:center;padding:20px 0;">No notifications</p>'; }
  else {
    notifs.forEach(n => {
      const bgMap = {info:'#eff6ff',warning:'#fffbeb',urgent:'#fef2f2'};
      const colorMap = {info:'#1d4ed8',warning:'#b45309',urgent:'#b91c1c'};
      const iconMap = {info:'fa-info-circle',warning:'fa-exclamation-triangle',urgent:'fa-exclamation-circle'};
      const unread = !n.reads.includes(currentUser.id);
      html += `<div style="padding:10px;border-radius:8px;background:${bgMap[n.type]};margin-bottom:8px;${unread?'border-left:3px solid '+colorMap[n.type]:'opacity:0.8'}">
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px;">
          <i class="fas ${iconMap[n.type]}" style="color:${colorMap[n.type]};font-size:0.75rem;"></i>
          <span style="font-size:0.78rem;font-weight:600;color:${colorMap[n.type]};">${n.title}</span>
          ${unread?'<span class="chip chip-red" style="font-size:0.6rem;padding:1px 6px;">NEW</span>':''}
        </div>
        <p style="margin:0;font-size:0.75rem;color:#4b5563;line-height:1.4;">${n.message.substring(0,80)}${n.message.length>80?'...':''}</p></div>`;
    });
  }
  html += '</div></div></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}
function statCard(label, value, icon, iconColor, iconBg) {
  return `<div class="card stat-card"><div class="stat-icon" style="background:${iconBg};color:${iconColor};"><i class="fas ${icon}"></i></div>
    <div><div style="font-size:1.6rem;font-weight:700;color:#1e293b;">${value}</div><div style="font-size:0.75rem;color:#6b7280;">${label}</div></div></div>`;
}

// ═══════════════════════════════════════════════════════════
//  CITIES & CAMPUSES — Accordion with Full CRUD
// ═══════════════════════════════════════════════════════════
async function renderCampuses() {
  // Always refresh from API
  const [cities, campuses] = await Promise.all([api('/api/cities'), api('/api/campuses')]);
  appData.cities = cities||[]; appData.campuses = campuses||[];
  const isSA = currentUser.role === 'super_admin';
  const isCA = currentUser.role === 'city_admin';

  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div>
      <h2 style="margin:0;font-size:1.1rem;font-weight:600;">Cities &amp; Campuses</h2>
      <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">${appData.cities.length} zone(s) &middot; ${appData.campuses.length} campus(es)</p>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      ${isSA ? `<button class="btn btn-primary" onclick="openAddCityModal()"><i class="fas fa-plus"></i> Add Zone</button>` : ''}
      <button class="btn btn-success" onclick="openAddCampusModal()"><i class="fas fa-university"></i> Add Campus</button>
    </div>
  </div>

  <div style="margin-bottom:16px;">
    <input class="form-input" style="max-width:320px;" placeholder="🔍 Search zones or campuses..." oninput="filterAccordion(this.value)" id="campusSearch">
  </div>

  <div id="campusAccordion" style="display:grid;gap:12px;">`;

  appData.cities.forEach((city, idx) => {
    const cityCampuses = appData.campuses.filter(cp => cp.cityId === city.id);
    const activeCnt = cityCampuses.filter(cp => cp.active).length;
    html += `
    <div class="card accordion-item" data-zone="${city.name.toLowerCase()}" style="overflow:hidden;">
      <div style="display:flex;align-items:center;justify-content:space-between;padding:18px 20px;cursor:pointer;user-select:none;" onclick="toggleAccordion('acc${idx}','chevron${idx}')">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="width:44px;height:44px;background:linear-gradient(135deg,#1e3a5f,#2563eb);border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <i class="fas fa-map-marker-alt" style="color:white;font-size:1rem;"></i>
          </div>
          <div>
            <div style="font-weight:700;font-size:1rem;">${city.name}</div>
            <div style="font-size:0.75rem;color:#6b7280;margin-top:2px;">
              <span class="chip chip-blue" style="font-size:0.65rem;">${city.code}</span>
              &nbsp;${cityCampuses.length} campuses &middot; ${activeCnt} active
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${isSA ? `
            <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();openEditCityModal('${city.id}')"><i class="fas fa-edit"></i></button>
            <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();deleteCity('${city.id}','${city.name}')"><i class="fas fa-trash"></i></button>
          ` : ''}
          <button class="btn btn-success btn-sm" onclick="event.stopPropagation();openAddCampusModal('${city.id}')"><i class="fas fa-plus"></i> Campus</button>
          <i class="fas fa-chevron-down" id="chevron${idx}" style="color:#6b7280;transition:transform 0.3s;margin-left:4px;"></i>
        </div>
      </div>
      <div id="acc${idx}" style="display:none;border-top:1px solid #f1f5f9;padding:16px 20px;">
        ${cityCampuses.length === 0 ? `<p style="color:#9ca3af;font-size:0.875rem;text-align:center;padding:16px 0;">No campuses yet. <button class="btn btn-primary btn-sm" onclick="openAddCampusModal('${city.id}')">Add Campus</button></p>` : ''}
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;">
        ${cityCampuses.map(cp => `
          <div class="campus-card" data-campus="${cp.name.toLowerCase()}" style="padding:16px;border:1px solid #e2e8f0;border-radius:12px;background:white;transition:box-shadow 0.2s;" onmouseover="this.style.boxShadow='0 4px 16px rgba(0,0,0,0.1)'" onmouseout="this.style.boxShadow=''">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:8px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <div style="width:36px;height:36px;background:#eff6ff;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  <i class="fas fa-university" style="color:#2563eb;font-size:0.85rem;"></i>
                </div>
                <div>
                  <div style="font-weight:600;font-size:0.875rem;line-height:1.3;">${cp.name}</div>
                  <div style="font-size:0.7rem;color:#9ca3af;font-family:monospace;">${cp.code}</div>
                </div>
              </div>
              <span class="chip ${cp.active?'chip-green':'chip-gray'}" style="flex-shrink:0;">${cp.active?'Active':'Off'}</span>
            </div>
            <div style="display:flex;gap:6px;margin-top:10px;">
              ${isSA||isCA ? `
                <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="openEditCampusModal('${cp.id}')"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-danger btn-sm" onclick="deleteCampus('${cp.id}','${cp.name.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i></button>
              ` : ''}
            </div>
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  });

  html += '</div>';
  document.getElementById('pageContainer').innerHTML = html;
}

function toggleAccordion(id, chevronId) {
  const el = document.getElementById(id);
  const chev = document.getElementById(chevronId);
  if (!el) return;
  const isOpen = el.style.display !== 'none';
  el.style.display = isOpen ? 'none' : 'block';
  if (chev) chev.style.transform = isOpen ? '' : 'rotate(180deg)';
}

function filterAccordion(q) {
  const term = q.toLowerCase().trim();
  document.querySelectorAll('.accordion-item').forEach(item => {
    const zoneName = item.dataset.zone || '';
    const campusNames = Array.from(item.querySelectorAll('.campus-card')).map(c => c.dataset.campus||'');
    const match = !term || zoneName.includes(term) || campusNames.some(c => c.includes(term));
    item.style.display = match ? '' : 'none';
    if (match && term) {
      // Auto-open matched accordions
      const body = item.querySelector('[id^="acc"]');
      const chev = item.querySelector('[id^="chevron"]');
      if (body) { body.style.display='block'; }
      if (chev) { chev.style.transform='rotate(180deg)'; }
    }
  });
}

// ── City CRUD ──────────────────────────────────────────────
function openAddCityModal() {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-map-marker-alt" style="color:#2563eb;margin-right:8px;"></i>Add New Zone / City</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Zone / City Name *</label><input id="czName" class="form-input" placeholder="e.g. Multan Zone"></div>
      <div><label class="form-label">Short Code *</label><input id="czCode" class="form-input" placeholder="e.g. MLT" maxlength="5" style="text-transform:uppercase;"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createCity()"><i class="fas fa-save"></i> Create Zone</button></div>
  </div>`);
}
async function createCity() {
  const name = document.getElementById('czName').value.trim();
  const code = document.getElementById('czCode').value.trim().toUpperCase();
  if (!name||!code) return showToast('Name and code are required','error');
  const res = await api('/api/cities',{method:'POST',body:JSON.stringify({name,code})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Zone created successfully!','success'); await renderCampuses();
}

function openEditCityModal(cityId) {
  const city = appData.cities.find(c => c.id === cityId);
  if (!city) return;
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;">Edit Zone: ${city.name}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Zone Name *</label><input id="ezName" class="form-input" value="${city.name}"></div>
      <div><label class="form-label">Short Code *</label><input id="ezCode" class="form-input" value="${city.code}" style="text-transform:uppercase;"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="updateCity('${cityId}')"><i class="fas fa-save"></i> Update</button></div>
  </div>`);
}
async function updateCity(cityId) {
  const name = document.getElementById('ezName').value.trim();
  const code = document.getElementById('ezCode').value.trim().toUpperCase();
  if (!name) return showToast('Name is required','error');
  const res = await api('/api/cities/'+cityId,{method:'PATCH',body:JSON.stringify({name,code})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Zone updated!','success'); await renderCampuses();
}
async function deleteCity(cityId, cityName) {
  if (!confirm(`Delete zone "${cityName}" and all its campuses?\nThis action cannot be undone.`)) return;
  await api('/api/cities/'+cityId,{method:'DELETE'});
  showToast('Zone deleted','warning'); await renderCampuses();
}

// ── Campus CRUD ────────────────────────────────────────────
function openAddCampusModal(prefillCityId = '') {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-university" style="color:#2563eb;margin-right:8px;"></i>Add New Campus</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Campus Name *</label><input id="cpName" class="form-input" placeholder="e.g. Superior College Gulberg"></div>
      <div><label class="form-label">Zone / City *</label><select id="cpCity" class="form-input">
        <option value="">Select Zone</option>
        ${appData.cities.map(c => `<option value="${c.id}" ${c.id===prefillCityId?'selected':''}>${c.name}</option>`).join('')}
      </select></div>
      <div><label class="form-label">Campus Code (auto-generated if blank)</label><input id="cpCode" class="form-input" placeholder="e.g. LHE-019"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createCampus()"><i class="fas fa-save"></i> Add Campus</button></div>
  </div>`);
}
async function createCampus() {
  const name = document.getElementById('cpName').value.trim();
  const cityId = document.getElementById('cpCity').value;
  const code = document.getElementById('cpCode').value.trim();
  if (!name||!cityId) return showToast('Name and zone are required','error');
  const res = await api('/api/campuses',{method:'POST',body:JSON.stringify({name,cityId,code})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Campus added!','success'); await renderCampuses();
}

function openEditCampusModal(campusId) {
  const cp = appData.campuses.find(c => c.id === campusId);
  if (!cp) return;
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;">Edit Campus</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Campus Name *</label><input id="ecpName" class="form-input" value="${cp.name}"></div>
      <div><label class="form-label">Campus Code</label><input id="ecpCode" class="form-input" value="${cp.code}"></div>
      <div><label class="form-label">Status</label><select id="ecpActive" class="form-input">
        <option value="true" ${cp.active?'selected':''}>Active</option>
        <option value="false" ${!cp.active?'selected':''}>Inactive</option>
      </select></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="updateCampus('${campusId}')"><i class="fas fa-save"></i> Update</button></div>
  </div>`);
}
async function updateCampus(campusId) {
  const name = document.getElementById('ecpName').value.trim();
  const code = document.getElementById('ecpCode').value.trim();
  const active = document.getElementById('ecpActive').value === 'true';
  if (!name) return showToast('Name is required','error');
  const res = await api('/api/campuses/'+campusId,{method:'PATCH',body:JSON.stringify({name,code,active})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Campus updated!','success'); await renderCampuses();
}
async function deleteCampus(campusId, campusName) {
  if (!confirm(`Delete campus "${campusName}"?\nThis action cannot be undone.`)) return;
  await api('/api/campuses/'+campusId,{method:'DELETE'});
  showToast('Campus deleted','warning'); await renderCampuses();
}

// ═══════════════════════════════════════════════════════════
//  CLASSES & SECTIONS — Full CRUD
// ═══════════════════════════════════════════════════════════
async function renderSections() {
  const [sections, campuses] = await Promise.all([api('/api/sections'), api('/api/campuses')]);
  appData.sections = sections||[]; appData.campuses = campuses||[];
  const isSA = currentUser.role === 'super_admin';
  const canEdit = ['super_admin','city_admin','campus_admin'].includes(currentUser.role);

  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div><h2 style="margin:0;font-size:1.1rem;font-weight:600;">Classes &amp; Sections</h2>
    <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">${appData.sections.length} section(s) total</p></div>
    ${canEdit ? `<button class="btn btn-primary" onclick="openAddSectionModal()"><i class="fas fa-plus"></i> Add Section</button>` : ''}
  </div>

  <div style="margin-bottom:16px;display:flex;gap:12px;flex-wrap:wrap;">
    <input class="form-input" style="max-width:280px;" placeholder="🔍 Search sections..." oninput="filterSections(this.value)">
    <select class="form-input" style="max-width:240px;" onchange="filterSectionsByCampus(this.value)" id="sectionCampusFilter">
      <option value="">All Campuses</option>
      ${appData.campuses.map(cp => `<option value="${cp.id}">${cp.name}</option>`).join('')}
    </select>
  </div>

  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px;" id="sectionsGrid">`;

  // Group by campus
  const campusGroups = {};
  appData.sections.forEach(s => {
    if (!campusGroups[s.campusId]) campusGroups[s.campusId] = [];
    campusGroups[s.campusId].push(s);
  });

  appData.sections.forEach(s => {
    const campus = appData.campuses.find(cp => cp.id === s.campusId);
    const city = appData.cities.find(c => c.id === s.cityId);
    html += `<div class="section-card card" data-name="${s.name.toLowerCase()}" data-campus="${s.campusId}" style="padding:16px;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:40px;height:40px;background:linear-gradient(135deg,#7c3aed,#a78bfa);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <i class="fas fa-users" style="color:white;font-size:0.9rem;"></i>
          </div>
          <div>
            <div style="font-weight:700;font-size:0.9rem;">${s.name}</div>
            <div style="font-size:0.7rem;color:#9ca3af;font-family:monospace;">${s.id}</div>
          </div>
        </div>
      </div>
      <div style="font-size:0.8rem;color:#6b7280;margin-bottom:4px;"><i class="fas fa-university" style="margin-right:4px;"></i>${campus?.name||'—'}</div>
      <div style="font-size:0.78rem;color:#9ca3af;margin-bottom:12px;"><i class="fas fa-map-marker-alt" style="margin-right:4px;"></i>${city?.name||'—'}</div>
      ${canEdit ? `<div style="display:flex;gap:6px;">
        <button class="btn btn-secondary btn-sm" style="flex:1;" onclick="openEditSectionModal('${s.id}')"><i class="fas fa-edit"></i> Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteSection('${s.id}','${s.name.replace(/'/g,"\\'")}')" ><i class="fas fa-trash"></i></button>
      </div>` : ''}
    </div>`;
  });

  if (!appData.sections.length) {
    html += '<div style="grid-column:1/-1;padding:60px;text-align:center;"><i class="fas fa-users fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;margin-top:12px;">No sections created yet.</p></div>';
  }

  html += '</div>';
  document.getElementById('pageContainer').innerHTML = html;
}
function filterSections(q) {
  document.querySelectorAll('.section-card').forEach(card => {
    card.style.display = card.dataset.name.includes(q.toLowerCase()) ? '' : 'none';
  });
}
function filterSectionsByCampus(campusId) {
  document.querySelectorAll('.section-card').forEach(card => {
    card.style.display = (!campusId || card.dataset.campus === campusId) ? '' : 'none';
  });
}

function openAddSectionModal() {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-users" style="color:#7c3aed;margin-right:8px;"></i>Add New Class / Section</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Section Name *</label><input id="snName" class="form-input" placeholder="e.g. FSc Pre-Medical Section A"></div>
      <div><label class="form-label">Campus *</label>
        <select id="snCampus" class="form-input">
          <option value="">Select Campus</option>
          ${appData.campuses.map(cp => `<option value="${cp.id}">${cp.name}</option>`).join('')}
        </select>
      </div>
      <div><label class="form-label">Grade / Program</label><input id="snGrade" class="form-input" placeholder="e.g. 11th Grade, FSc, ICS"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createSection()"><i class="fas fa-save"></i> Create Section</button></div>
  </div>`);
}
async function createSection() {
  const name = document.getElementById('snName').value.trim();
  const campusId = document.getElementById('snCampus').value;
  const grade = document.getElementById('snGrade').value.trim();
  if (!name||!campusId) return showToast('Name and campus are required','error');
  const res = await api('/api/sections',{method:'POST',body:JSON.stringify({name,campusId,grade})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Section created!','success'); await renderSections();
}

function openEditSectionModal(sectionId) {
  const s = appData.sections.find(x => x.id === sectionId);
  if (!s) return;
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;">Edit Section: ${s.name}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Section Name *</label><input id="esnName" class="form-input" value="${s.name}"></div>
      <div><label class="form-label">Campus *</label>
        <select id="esnCampus" class="form-input">
          ${appData.campuses.map(cp => `<option value="${cp.id}" ${cp.id===s.campusId?'selected':''}>${cp.name}</option>`).join('')}
        </select>
      </div>
      <div><label class="form-label">Grade / Program</label><input id="esnGrade" class="form-input" value="${s.grade||''}"></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="updateSection('${sectionId}')"><i class="fas fa-save"></i> Update</button></div>
  </div>`);
}
async function updateSection(sectionId) {
  const name = document.getElementById('esnName').value.trim();
  const campusId = document.getElementById('esnCampus').value;
  const grade = document.getElementById('esnGrade').value.trim();
  if (!name) return showToast('Name is required','error');
  const res = await api('/api/sections/'+sectionId,{method:'PATCH',body:JSON.stringify({name,campusId,grade})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Section updated!','success'); await renderSections();
}
async function deleteSection(sectionId, sectionName) {
  if (!confirm(`Delete section "${sectionName}"?`)) return;
  await api('/api/sections/'+sectionId,{method:'DELETE'});
  showToast('Section deleted','warning'); await renderSections();
}

// ── Courses ────────────────────────────────────────────────
async function renderCourses() {
  const courses = await api('/api/courses') || [];
  appData.courses = courses;
  const role = currentUser.role;
  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div><h2 style="margin:0;font-size:1.1rem;font-weight:600;">All Courses</h2>
    <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">${courses.length} course(s)</p></div>
    ${['super_admin','campus_admin','faculty'].includes(role) ? '<button class="btn btn-primary" onclick="openCreateCourseModal()"><i class="fas fa-plus"></i> New Course</button>' : ''}
  </div>`;
  if (!courses.length) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-book-open" style="font-size:3rem;color:#e2e8f0;"></i><p style="color:#9ca3af;">No courses found</p></div>';
  } else {
    html += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px;">';
    courses.forEach(course => {
      const campus = appData.campuses.find(cp => cp.id === course.campusId);
      const chipClass = course.status==='published'?'chip-green':course.status==='draft'?'chip-yellow':'chip-gray';
      html += `<div class="course-card" onclick="showPage('course_detail',{courseId:'${course.id}'})">
        <div class="course-thumb"><img src="${course.thumbnail||'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80'}" alt="${course.title}" onerror="this.src='https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&q=80'">
          <div style="position:absolute;top:10px;right:10px;"><span class="chip ${chipClass}">${course.status}</span></div></div>
        <div style="padding:16px;">
          <h3 style="margin:0 0 6px;font-size:0.95rem;font-weight:600;line-height:1.3;">${course.title}</h3>
          <p style="margin:0 0 12px;font-size:0.8rem;color:#6b7280;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${course.description}</p>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:0.75rem;color:#6b7280;"><i class="fas fa-university"></i> ${campus?.name||'Unknown'}</span>
            <span style="font-size:0.75rem;color:#6b7280;"><i class="fas fa-calendar"></i> ${new Date(course.createdAt).toLocaleDateString()}</span>
          </div>
        </div></div>`;
    });
    html += '</div>';
  }
  document.getElementById('pageContainer').innerHTML = html;
}

// ── Course Detail ──────────────────────────────────────────
async function renderCourseDetail(courseId) {
  const [coursesRes, lessonsRes, quizzesRes, assignmentsRes] = await Promise.all([
    api('/api/courses'), api('/api/courses/'+courseId+'/lessons'),
    api('/api/courses/'+courseId+'/quizzes'), api('/api/courses/'+courseId+'/assignments')
  ]);
  const course = (coursesRes||[]).find(c => c.id === courseId);
  if (!course) { document.getElementById('pageContainer').innerHTML = '<p>Course not found</p>'; return; }
  const lessons = (lessonsRes||[]).sort((a,b) => a.order-b.order);
  const quizzes = quizzesRes||[];
  const assignments = assignmentsRes||[];
  let vpData=[], qaData=[], subData=[];
  if (currentUser.role === 'student') {
    [vpData,subData] = await Promise.all([api('/api/progress/video/'+courseId), api('/api/submissions')]);
    vpData = vpData||[]; subData = (subData||[]).filter(s => s.courseId===courseId);
    for (const q of quizzes) { const attempts = await api('/api/quiz-attempts/'+q.id)||[]; qaData.push(...attempts); }
  }
  const campus = appData.campuses.find(cp => cp.id === course.campusId);
  const role = currentUser.role;
  document.getElementById('pageTitle').textContent = course.title;

  let html = `<button class="btn btn-secondary btn-sm" onclick="showPage('courses')" style="margin-bottom:16px;"><i class="fas fa-arrow-left"></i> Back to Courses</button>
  <div style="display:grid;grid-template-columns:1fr 320px;gap:20px;align-items:start;"><div>
    <div class="card" style="padding:24px;margin-bottom:20px;">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;">
        <div style="flex:1;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span class="chip ${course.status==='published'?'chip-green':'chip-yellow'}">${course.status}</span>
            <span class="chip chip-blue">${campus?.name||'N/A'}</span>
          </div>
          <h1 style="margin:0 0 8px;font-size:1.3rem;font-weight:700;">${course.title}</h1>
          <p style="margin:0;color:#6b7280;font-size:0.9rem;line-height:1.5;">${course.description}</p>
        </div>
        ${['faculty','campus_admin','super_admin'].includes(role) ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="openAddLessonModal('${courseId}')"><i class="fas fa-plus"></i> Add Lesson</button>
          <button class="btn btn-secondary btn-sm" onclick="openAddQuizModal('${courseId}','')"><i class="fas fa-question-circle"></i> Add Quiz</button>
          <button class="btn btn-primary btn-sm" onclick="openAddAssignmentModal('${courseId}')"><i class="fas fa-file-alt"></i> Add Assignment</button>
          <button class="btn btn-secondary btn-sm" onclick="toggleCourseStatus('${courseId}','${course.status}')">
            <i class="fas ${course.status==='published'?'fa-eye-slash':'fa-eye'}"></i> ${course.status==='published'?'Archive':'Publish'}
          </button>
        </div>` : ''}
      </div>
    </div>

    <div class="card" style="padding:20px;margin-bottom:20px;">
      <h3 style="margin:0 0 16px;font-size:1rem;font-weight:600;">📹 Course Lessons</h3>`;

  if (!lessons.length) {
    html += '<p style="color:#9ca3af;text-align:center;padding:20px;">No lessons yet.</p>';
  } else {
    lessons.forEach((lesson, idx) => {
      const vp = vpData.find(v => v.lessonId===lesson.id);
      const lessonQuiz = quizzes.find(q => q.lessonId===lesson.id);
      const quizPassed = lessonQuiz ? qaData.some(qa => qa.quizId===lessonQuiz.id && qa.passed) : false;
      let statusChip = '<span class="chip chip-gray">Not Started</span>';
      if (vp&&!vp.completed) statusChip = `<span class="chip chip-blue">In Progress ${Math.round((vp.watchedSeconds/vp.totalSeconds)*100)}%</span>`;
      if (vp&&vp.completed&&lessonQuiz&&!quizPassed) statusChip = '<span class="chip chip-yellow">Quiz Ready</span>';
      if (quizPassed) statusChip = '<span class="chip chip-green">Completed</span>';
      if (!lessonQuiz&&vp&&vp.completed) statusChip = '<span class="chip chip-green">Watched</span>';
      let canWatch = true;
      if (role==='student'&&idx>0) {
        const prevLesson = lessons[idx-1];
        const prevQuiz = quizzes.find(q => q.lessonId===prevLesson.id);
        canWatch = prevQuiz ? qaData.some(qa => qa.quizId===prevQuiz.id&&qa.passed) : !!(vpData.find(v => v.lessonId===prevLesson.id)?.completed);
      }
      html += `<div style="display:flex;align-items:center;gap:12px;padding:14px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:8px;${canWatch?'cursor:pointer;':'opacity:0.6;'}"
        ${canWatch ? `onclick="showPage('lesson',{lessonId:'${lesson.id}',courseId:'${courseId}'})" onmouseover="this.style.borderColor='#93c5fd'" onmouseout="this.style.borderColor='#e2e8f0'"` : ''}>
        <div style="width:40px;height:40px;border-radius:50%;background:${canWatch?'#eff6ff':'#f1f5f9'};display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:700;color:${canWatch?'#2563eb':'#9ca3af'};">${idx+1}</div>
        <div style="flex:1;">
          <div style="font-weight:600;font-size:0.875rem;">${lesson.title}</div>
          <div style="font-size:0.75rem;color:#6b7280;">${Math.floor(lesson.videoDuration/60)} min</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${role==='student' ? statusChip : ''}
          ${lessonQuiz ? '<span class="chip chip-purple" style="font-size:0.65rem;">Quiz</span>' : ''}
          ${['faculty','campus_admin','super_admin'].includes(role) ? `
            <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation();openEditLessonModal('${lesson.id}','${courseId}')" title="Edit lesson"><i class="fas fa-edit"></i></button>
            <button class="btn btn-danger btn-sm" onclick="event.stopPropagation();deleteLessonConfirm('${lesson.id}','${courseId}')" title="Delete lesson"><i class="fas fa-trash"></i></button>
          ` : ''}
          <i class="fas ${canWatch?'fa-play-circle':'fa-lock'}" style="color:${canWatch?'#2563eb':'#9ca3af'};"></i>
        </div>
      </div>`;
    });
  }
  html += '</div></div>';

  // Right sidebar
  html += `<div>
    <div class="card" style="padding:20px;margin-bottom:16px;">
      <img src="${course.thumbnail||''}" style="width:100%;border-radius:8px;margin-bottom:16px;" onerror="this.style.display='none'">
      <h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:600;">Course Info</h4>
      <div style="display:grid;gap:10px;font-size:0.825rem;">
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Campus</span><b>${campus?.name||'N/A'}</b></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Lessons</span><b>${lessons.length}</b></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Quizzes</span><b>${quizzes.length}</b></div>
        <div style="display:flex;justify-content:space-between;"><span style="color:#6b7280;">Assignments</span><b>${assignments.length}</b></div>
      </div>
    </div>`;

  // Quiz management panel (for admins/faculty)
  if (['faculty','campus_admin','super_admin'].includes(role) && quizzes.length > 0) {
    html += `<div class="card" style="padding:20px;margin-bottom:16px;">
      <h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:600;">🧩 Quizzes</h4>`;
    quizzes.forEach(q => {
      const linkedLesson = lessons.find(l => l.id === q.lessonId);
      html += `<div style="padding:10px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:600;font-size:0.8rem;">${q.title}</div>
            <div style="font-size:0.72rem;color:#6b7280;">Pass: ${q.passingScore}% | ${q.questions?.length||0} Qs | ${q.timeLimitMinutes||'∞'} min</div>
            ${linkedLesson ? `<div style="font-size:0.68rem;color:#9ca3af;margin-top:2px;"><i class="fas fa-link"></i> ${linkedLesson.title}</div>` : ''}
          </div>
          <button class="btn btn-danger btn-sm" onclick="deleteQuizConfirm('${q.id}','${courseId}','${q.title.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
    });
    html += '</div>';
  }

  if (assignments.length > 0) {
    html += '<div class="card" style="padding:20px;"><h4 style="margin:0 0 12px;font-size:0.9rem;font-weight:600;">📋 Assignments</h4>';
    // Cache assignments for PDF viewer lookups
    window._assignmentCache = window._assignmentCache || {};
    assignments.forEach(a => {
      window._assignmentCache[a.id] = a;
      const sub = subData.find(s => s.assignmentId===a.id);
      // Cache submissions too for student PDF viewer
      if (sub) { window._submissionCache = window._submissionCache||{}; window._submissionCache[sub.id] = sub; }
      const aQuiz = quizzes.find(q => q.id===a.quizId);
      const quizPassed = aQuiz ? qaData.some(qa => qa.quizId===aQuiz.id&&qa.passed) : true;
      html += `<div style="padding:12px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:8px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <div style="font-weight:600;font-size:0.8rem;">${a.title}</div>
          ${['faculty','campus_admin','super_admin'].includes(role) ? `<button class="btn btn-danger btn-sm" style="flex-shrink:0;" onclick="deleteAssignmentConfirm('${a.id}','${courseId}','${a.title.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i></button>` : ''}
        </div>
        <div style="font-size:0.73rem;color:#6b7280;margin-bottom:4px;">Due: ${new Date(a.dueDate).toLocaleDateString()} | Max: ${a.maxScore} pts</div>
        ${a.description ? `<div style="font-size:0.72rem;color:#374151;margin-bottom:6px;line-height:1.4;">${a.description}</div>` : ''}
        ${a.referencePdfName ? `<div style="margin-bottom:6px;">
          <button onclick="viewReferencePdfCached('${a.id}')" class="btn btn-secondary btn-sm" style="font-size:0.7rem;padding:4px 8px;">
            <i class="fas fa-file-pdf" style="color:#dc2626;"></i> Reference: ${a.referencePdfName}
          </button>
        </div>` : ''}
        ${sub
          ? `<span class="chip ${sub.status==='graded'?'chip-green':sub.status==='returned'?'chip-red':'chip-blue'}">${sub.status}${sub.score!==undefined?' ('+sub.score+'/'+a.maxScore+')':''}</span>
             ${sub.filePdfData ? `<button onclick="viewStudentPdfCached('${sub.id}')" class="btn btn-secondary btn-sm" style="font-size:0.7rem;padding:4px 8px;margin-left:6px;"><i class="fas fa-file-pdf" style="color:#2563eb;"></i> My PDF</button>` : ''}`
          : quizPassed&&role==='student'
            ? `<button class="btn btn-success btn-sm" onclick="openSubmitAssignmentModal('${a.id}','${courseId}')"><i class="fas fa-upload"></i> Submit</button>`
            : role==='student' ? '<span class="chip chip-gray">🔒 Pass quiz first</span>' : ''
        }
      </div>`;
    });
    html += '</div>';
  }
  // Faculty "Add Assignment" shortcut if no assignments yet
  if (assignments.length === 0 && ['faculty','campus_admin','super_admin'].includes(role)) {
    html += `<div class="card" style="padding:20px;"><button class="btn btn-primary" onclick="openAddAssignmentModal('${courseId}')"><i class="fas fa-plus"></i> Add First Assignment</button></div>`;
  }
  html += '</div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ── Lesson CRUD ────────────────────────────────────────────
function openEditLessonModal(lessonId, courseId) {
  // fetch fresh to get current data
  api('/api/courses/'+courseId+'/lessons').then(lessons => {
    const lesson = (lessons||[]).find(l => l.id === lessonId);
    if (!lesson) return;
    showModal(`<div class="modal">
      <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-video" style="color:#2563eb;margin-right:8px;"></i>Edit Lesson</h3>
        <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
      <div class="modal-body" style="display:grid;gap:14px;">
        <div><label class="form-label">Lesson Title *</label><input id="elt" class="form-input" value="${lesson.title.replace(/"/g,'&quot;')}"></div>
        <div><label class="form-label">Description</label><textarea id="eld" class="form-input" rows="2">${lesson.description||''}</textarea></div>
        <div><label class="form-label">YouTube Video URL *</label>
          <input id="elv" class="form-input" value="${lesson.videoUrl}" placeholder="https://www.youtube.com/embed/VIDEO_ID">
          <p style="margin:4px 0 0;font-size:0.75rem;color:#6b7280;">Enter YouTube embed URL (https://www.youtube.com/embed/VIDEO_ID)</p>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div><label class="form-label">Duration (seconds)</label><input id="eldur" class="form-input" type="number" value="${lesson.videoDuration}"></div>
          <div><label class="form-label">Order</label><input id="elord" class="form-input" type="number" value="${lesson.order}"></div>
        </div>
        <div style="background:#f0f9ff;border-radius:8px;padding:12px;font-size:0.8rem;color:#0369a1;"><i class="fas fa-info-circle"></i> Preview: <a href="${lesson.videoUrl}" target="_blank" style="color:#0369a1;">${lesson.videoUrl}</a></div>
      </div>
      <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="updateLesson('${lessonId}','${courseId}')"><i class="fas fa-save"></i> Update Lesson</button></div>
    </div>`);
  });
}
async function updateLesson(lessonId, courseId) {
  const title = document.getElementById('elt').value.trim();
  const description = document.getElementById('eld').value.trim();
  const videoUrl = document.getElementById('elv').value.trim();
  const videoDuration = parseInt(document.getElementById('eldur').value)||600;
  const order = parseInt(document.getElementById('elord').value)||1;
  if (!title||!videoUrl) return showToast('Title and video URL required','error');
  const res = await api('/api/lessons/'+lessonId,{method:'PATCH',body:JSON.stringify({title,description,videoUrl,videoDuration,order})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Lesson updated!','success'); await renderCourseDetail(courseId);
}
async function deleteLessonConfirm(lessonId, courseId) {
  if (!confirm('Delete this lesson? All student video progress for it will be removed.')) return;
  await api('/api/lessons/'+lessonId,{method:'DELETE'});
  showToast('Lesson deleted','warning'); await renderCourseDetail(courseId);
}

// ── Quiz DELETE ────────────────────────────────────────────
async function deleteQuizConfirm(quizId, courseId, quizTitle) {
  if (!confirm(`Delete quiz "${quizTitle}"?\nAll student attempts for this quiz will be unaffected but quiz will no longer be available.`)) return;
  await api('/api/quizzes/'+quizId,{method:'DELETE'});
  showToast('Quiz deleted','warning'); await renderCourseDetail(courseId);
}

// ── Lesson Player ──────────────────────────────────────────
async function renderLesson(lessonId, courseId) {
  const [lessonsRes, quizzesRes] = await Promise.all([
    api('/api/courses/'+courseId+'/lessons'),
    api('/api/courses/'+courseId+'/quizzes')
  ]);
  const lesson = (lessonsRes||[]).find(l => l.id===lessonId);
  if (!lesson) { document.getElementById('pageContainer').innerHTML = '<p>Lesson not found</p>'; return; }
  const lessonQuiz = (quizzesRes||[]).find(q => q.lessonId===lessonId);
  const allLessons = (lessonsRes||[]).sort((a,b) => a.order-b.order);
  const currentIdx = allLessons.findIndex(l => l.id===lessonId);
  const nextLesson = allLessons[currentIdx+1];

  let vpData=null, qaData=[];
  if (currentUser.role==='student') {
    const allVp = await api('/api/progress/video/'+courseId)||[];
    vpData = allVp.find(v => v.lessonId===lessonId);
    if (lessonQuiz) { qaData = await api('/api/quiz-attempts/'+lessonQuiz.id)||[]; }
  }
  const watchedPct = vpData ? Math.round((vpData.watchedSeconds/lesson.videoDuration)*100) : 0;
  const videoCompleted = vpData?.completed||false;
  const quizPassed = qaData.some(qa => qa.passed);
  const bestScore = qaData.length ? Math.max(...qaData.map(qa => qa.score)) : null;

  window.lesson_duration = lesson.videoDuration;
  window.current_lesson_id = lessonId;
  window.current_course_id = courseId;
  window.current_watched = vpData ? vpData.watchedSeconds : 0;
  document.getElementById('pageTitle').textContent = lesson.title;

  // Convert YouTube watch URL to embed URL if needed
  let embedUrl = lesson.videoUrl;
  if (embedUrl.includes('youtube.com/watch?v=')) {
    const vid = embedUrl.split('v=')[1]?.split('&')[0];
    if (vid) embedUrl = 'https://www.youtube.com/embed/' + vid;
  } else if (embedUrl.includes('youtu.be/')) {
    const vid = embedUrl.split('youtu.be/')[1]?.split('?')[0];
    if (vid) embedUrl = 'https://www.youtube.com/embed/' + vid;
  }

  let html = `<button class="btn btn-secondary btn-sm" onclick="showPage('course_detail',{courseId:'${courseId}'})" style="margin-bottom:16px;"><i class="fas fa-arrow-left"></i> Back to Course</button>
  <div style="display:grid;grid-template-columns:1fr 300px;gap:20px;align-items:start;"><div>
    <div class="card" style="padding:0;overflow:hidden;margin-bottom:20px;">
      <div style="position:relative;background:#000;border-radius:12px 12px 0 0;overflow:hidden;aspect-ratio:16/9;">
        <iframe src="${embedUrl}?rel=0&modestbranding=1" style="width:100%;height:100%;border:none;" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
        ${currentUser.role==='student' ? '<div id="videoSkipBlocker" style="position:absolute;inset:0;z-index:2;cursor:not-allowed;" title="Seeking is disabled — watch the full video"></div>' : ''}
      </div>
      ${currentUser.role==='student' ? `
      <div style="padding:16px 20px;border-top:1px solid #e2e8f0;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
          <span style="font-size:0.8rem;font-weight:600;">Watch Progress</span>
          <span id="watchPct" style="font-size:0.8rem;font-weight:700;color:#2563eb;">${watchedPct}%</span>
        </div>
        <div class="progress-bar" style="height:8px;"><div id="watchBar" class="progress-fill" style="width:${watchedPct}%;"></div></div>
        ${videoCompleted
          ? '<p style="margin:8px 0 0;font-size:0.75rem;color:#059669;"><i class="fas fa-check-circle"></i> 80% threshold reached – Quiz is now unlocked!</p>'
          : '<p style="margin:8px 0 0;font-size:0.75rem;color:#6b7280;">Watch at least 80% to unlock the quiz. Seeking is disabled.</p>'}
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" onclick="addWatchTime(30)"><i class="fas fa-clock"></i> +30 sec</button>
          <button class="btn btn-primary btn-sm" onclick="addWatchTime(window.lesson_duration)"><i class="fas fa-check"></i> Mark Watched (Demo)</button>
        </div>
      </div>` : ''}
    </div>

    <div class="card" style="padding:20px;margin-bottom:20px;">
      <h2 style="margin:0 0 8px;font-size:1.1rem;font-weight:700;">${lesson.title}</h2>
      <p style="margin:0 0 16px;color:#6b7280;font-size:0.875rem;">${lesson.description||''}</p>
      ${lesson.resources?.length ? `<div><h4 style="font-size:0.8rem;font-weight:600;margin:0 0 8px;">📎 Resources</h4>
        ${lesson.resources.map(r => `<a href="${r.url}" class="btn btn-secondary btn-sm" style="margin-right:8px;"><i class="fas fa-file-pdf"></i> ${r.name}</a>`).join('')}
      </div>` : ''}
    </div>`;

  // Quiz section
  if (lessonQuiz) {
    html += `<div class="card" style="padding:20px;">
      <h3 style="margin:0 0 4px;font-size:1rem;font-weight:600;">📝 ${lessonQuiz.title}</h3>
      <p style="margin:0 0 16px;font-size:0.8rem;color:#6b7280;">Passing: ${lessonQuiz.passingScore}% &middot; Attempts: ${lessonQuiz.attemptLimit} &middot; Time: ${lessonQuiz.timeLimitMinutes||'Unlimited'} min &middot; No negative marking</p>`;
    if (currentUser.role==='student') {
      if (!videoCompleted) {
        html += `<div style="text-align:center;padding:24px;background:#f8fafc;border-radius:10px;"><i class="fas fa-lock fa-2x" style="color:#9ca3af;margin-bottom:8px;display:block;"></i><p style="color:#6b7280;margin:0;font-size:0.875rem;">Watch 80% of the video to unlock this quiz</p></div>`;
      } else if (quizPassed) {
        html += `<div style="padding:16px;background:#dcfce7;border-radius:10px;display:flex;align-items:center;gap:12px;">
          <i class="fas fa-check-circle fa-2x" style="color:#16a34a;"></i>
          <div><div style="font-weight:600;color:#166534;">Quiz Passed! Best Score: ${bestScore}%</div>
          <div style="font-size:0.8rem;color:#15803d;">Assignment has been unlocked</div></div></div>`;
      } else if (qaData.length >= lessonQuiz.attemptLimit) {
        html += `<div style="padding:16px;background:#fee2e2;border-radius:10px;color:#991b1b;"><i class="fas fa-times-circle"></i> Attempt limit reached.</div>`;
      } else {
        html += `<button class="btn btn-primary" onclick="startQuiz('${lessonQuiz.id}','${courseId}')"><i class="fas fa-play"></i> Start Quiz (${lessonQuiz.attemptLimit-qaData.length} attempts left)</button>
        ${bestScore!==null ? `<span style="margin-left:12px;font-size:0.8rem;color:#6b7280;">Best score: ${bestScore}%</span>` : ''}`;
      }
    } else {
      html += `<div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-secondary btn-sm" onclick="openAddQuizModal('${courseId}','${lesson.id}')"><i class="fas fa-edit"></i> Edit/Manage Quiz</button>
        <button class="btn btn-danger btn-sm" onclick="deleteQuizConfirm('${lessonQuiz.id}','${courseId}','${lessonQuiz.title.replace(/'/g,"\\'")}')"><i class="fas fa-trash"></i> Delete Quiz</button>
      </div>`;
    }
    html += '</div>';
  } else if (currentUser.role!=='student') {
    html += `<div class="card" style="padding:20px;"><button class="btn btn-secondary" onclick="openAddQuizModal('${courseId}','${lesson.id}')"><i class="fas fa-plus"></i> Add Quiz to this Lesson</button></div>`;
  }
  html += '</div>';

  // Lesson list sidebar
  html += `<div class="card" style="padding:16px;"><h4 style="margin:0 0 12px;font-size:0.875rem;font-weight:600;">Course Content</h4>`;
  allLessons.forEach((l, i) => {
    const isActive = l.id===lessonId;
    html += `<div onclick="showPage('lesson',{lessonId:'${l.id}',courseId:'${courseId}'})"
      style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:8px;cursor:pointer;margin-bottom:4px;background:${isActive?'#eff6ff':''};border:1px solid ${isActive?'#bfdbfe':'transparent'};"
      onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='${isActive?'#eff6ff':''}'" >
      <div style="width:28px;height:28px;border-radius:50%;background:${isActive?'#2563eb':'#e2e8f0'};display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;color:${isActive?'white':'#6b7280'};flex-shrink:0;">${i+1}</div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:0.78rem;font-weight:${isActive?'600':'400'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.title}</div>
        <div style="font-size:0.68rem;color:#9ca3af;">${Math.floor(l.videoDuration/60)} min</div>
      </div>
    </div>`;
  });
  if (nextLesson) {
    html += `<button class="btn btn-primary" style="width:100%;justify-content:center;margin-top:12px;" onclick="showPage('lesson',{lessonId:'${nextLesson.id}',courseId:'${courseId}'})">Next Lesson <i class="fas fa-arrow-right"></i></button>`;
  }
  html += '</div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

async function addWatchTime(secs) {
  const newWatched = Math.min(window.lesson_duration, (window.current_watched||0)+secs);
  window.current_watched = newWatched;
  const res = await api('/api/progress/video', { method:'POST', body:JSON.stringify({ lessonId:window.current_lesson_id, courseId:window.current_course_id, watchedSeconds:newWatched, totalSeconds:window.lesson_duration }) });
  if (res) {
    const pct = Math.min(100,Math.round((newWatched/window.lesson_duration)*100));
    const el = document.getElementById('watchPct');
    const bar = document.getElementById('watchBar');
    if (el) el.textContent = pct+'%';
    if (bar) bar.style.width = pct+'%';
    if (res.completed) {
      showToast('🎉 80% threshold reached! Quiz is now unlocked.','success');
      setTimeout(() => showPage('lesson',{lessonId:window.current_lesson_id,courseId:window.current_course_id}), 1500);
    }
  }
}

// ── Quiz Engine ────────────────────────────────────────────
async function startQuiz(quizId, courseId) {
  const quizzes = await api('/api/courses/'+courseId+'/quizzes')||[];
  const quiz = quizzes.find(q => q.id===quizId);
  if (!quiz) return;
  window.quizState = { quiz, currentQ:0, answers:new Array(quiz.questions.length).fill(-1) };

  function renderQuizModal() {
    const { quiz, currentQ, answers } = window.quizState;
    const q = quiz.questions[currentQ];
    const pct = ((currentQ+1)/quiz.questions.length)*100;
    document.getElementById('modalContainer').innerHTML = `
    <div class="modal-backdrop">
      <div class="modal" style="max-width:680px;">
        <div class="modal-header">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <h3 style="margin:0;font-size:1rem;">${quiz.title}</h3>
              <span style="font-size:0.8rem;color:#6b7280;">Q ${currentQ+1}/${quiz.questions.length}</span>
            </div>
            <div class="progress-bar" style="height:4px;margin-top:10px;"><div class="progress-fill" style="width:${pct}%;"></div></div>
          </div>
        </div>
        <div class="modal-body">
          <h4 style="margin:0 0 20px;font-size:0.95rem;line-height:1.5;">${currentQ+1}. ${q.text}</h4>
          <div id="quizOpts">
            ${q.options.map((opt,i) => `<div class="quiz-option ${answers[currentQ]===i?'selected':''}" onclick="quizSelectAnswer(${i})">
              <span style="font-weight:600;margin-right:8px;">${String.fromCharCode(65+i)}.</span>${opt}
            </div>`).join('')}
          </div>
        </div>
        <div class="modal-footer">
          ${currentQ>0 ? `<button class="btn btn-secondary" onclick="quizPrev()"><i class="fas fa-arrow-left"></i> Prev</button>` : '<span></span>'}
          <span style="flex:1;"></span>
          ${currentQ<quiz.questions.length-1
            ? `<button class="btn btn-primary" onclick="quizNext()">Next <i class="fas fa-arrow-right"></i></button>`
            : `<button class="btn btn-success" onclick="submitQuiz('${quizId}','${courseId}')"><i class="fas fa-check"></i> Submit Quiz</button>`}
        </div>
      </div>
    </div>`;
  }
  window.quizSelectAnswer = (i) => { window.quizState.answers[window.quizState.currentQ]=i; renderQuizModal(); };
  window.quizNext = () => { window.quizState.currentQ++; renderQuizModal(); };
  window.quizPrev = () => { window.quizState.currentQ--; renderQuizModal(); };
  renderQuizModal();
}

async function submitQuiz(quizId, courseId) {
  const { answers } = window.quizState;
  const res = await api('/api/quiz-attempts',{method:'POST',body:JSON.stringify({quizId,courseId,answers})});
  if (!res) return;
  if (res.error) { showToast(res.error,'error'); return; }
  const quizzes = await api('/api/courses/'+courseId+'/quizzes')||[];
  const quiz = quizzes.find(q => q.id===quizId);
  document.getElementById('modalContainer').innerHTML = `
  <div class="modal-backdrop">
    <div class="modal" style="max-width:500px;text-align:center;">
      <div class="modal-body" style="padding:40px;">
        <div style="font-size:4rem;margin-bottom:16px;">${res.passed?'🎉':'😔'}</div>
        <h2 style="margin:0 0 8px;">${res.passed?'Quiz Passed!':'Quiz Failed'}</h2>
        <p style="color:#6b7280;margin:0 0 24px;">You scored ${res.score}% (Passing: ${quiz?.passingScore||60}%)</p>
        <div style="font-size:3.5rem;font-weight:800;color:${res.passed?'#059669':'#dc2626'};">${res.score}%</div>
        <div style="background:#f8fafc;border-radius:10px;padding:16px;margin-top:24px;text-align:left;">
          <div style="font-size:0.8rem;font-weight:600;margin-bottom:8px;">Answer Review</div>
          ${(quiz?.questions||[]).map((q,i) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid #e2e8f0;font-size:0.78rem;">
            <i class="fas ${answers[i]===q.correctIndex?'fa-check-circle':'fa-times-circle'}" style="color:${answers[i]===q.correctIndex?'#059669':'#dc2626'};flex-shrink:0;"></i>
            <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${q.text}</span>
            ${answers[i]!==q.correctIndex ? `<span style="font-size:0.7rem;color:#6b7280;">Ans: ${q.options[q.correctIndex]?.substring(0,20)}</span>` : ''}
          </div>`).join('')}
        </div>
        ${res.passed?'<p style="color:#059669;font-weight:600;margin-top:16px;"><i class="fas fa-unlock"></i> Assignment Unlocked!</p>':''}
      </div>
      <div class="modal-footer" style="justify-content:center;">
        <button class="btn btn-primary" onclick="closeModal();showPage('lesson',{lessonId:window.current_lesson_id,courseId:'${courseId}'})">Continue</button>
      </div>
    </div>
  </div>`;
}

// ── Users ──────────────────────────────────────────────────
async function renderUsers() {
  const users = await api('/api/users')||[];
  appData.users = users;
  const roleColors = { super_admin:'chip-red', city_admin:'chip-purple', campus_admin:'chip-blue', faculty:'chip-green', student:'chip-yellow' };
  const roleLabels = { super_admin:'Super Admin', city_admin:'City Admin', campus_admin:'Campus Admin', faculty:'Faculty', student:'Student' };
  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div><h2 style="margin:0;font-size:1.1rem;font-weight:600;">User Management</h2>
    <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">${users.length} user(s)</p></div>
    <button class="btn btn-primary" onclick="openCreateUserModal()"><i class="fas fa-user-plus"></i> Add User</button>
  </div>
  <div class="card" style="overflow:hidden;">
    <div style="padding:16px;border-bottom:1px solid #e2e8f0;display:flex;gap:12px;flex-wrap:wrap;">
      <input class="form-input" style="max-width:280px;" placeholder="🔍 Search by name..." oninput="filterUsers(this.value)">
      <select class="form-input" style="max-width:160px;" onchange="filterUsersByRole(this.value)">
        <option value="">All Roles</option><option value="student">Students</option><option value="faculty">Faculty</option>
        <option value="campus_admin">Campus Admin</option><option value="city_admin">City Admin</option><option value="super_admin">Super Admin</option>
      </select>
    </div>
    <div style="overflow-x:auto;"><table class="table" id="usersTable">
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Campus</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>`;
  users.forEach(u => {
    const campus = appData.campuses.find(cp => cp.id===u.campusId);
    html += `<tr data-name="${u.name.toLowerCase()}" data-role="${u.role}">
      <td><div style="display:flex;align-items:center;gap:10px;">
        <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;color:white;font-size:0.85rem;font-weight:600;flex-shrink:0;">${u.name.charAt(0)}</div>
        <div><div style="font-weight:600;">${u.name}</div><div style="font-size:0.72rem;color:#9ca3af;">${u.id}</div></div>
      </div></td>
      <td style="color:#6b7280;">${u.email}</td>
      <td><span class="chip ${roleColors[u.role]}">${roleLabels[u.role]}</span></td>
      <td style="font-size:0.825rem;">${campus?.name||'—'}</td>
      <td><span class="chip ${u.active?'chip-green':'chip-red'}">${u.active?'Active':'Inactive'}</span></td>
      <td>
        <button class="btn btn-secondary btn-sm" onclick="openEditUserModal('${u.id}')"><i class="fas fa-edit"></i></button>
        <button class="btn btn-secondary btn-sm" style="margin-left:4px;" onclick="toggleUserStatus('${u.id}',${!u.active})"><i class="fas fa-${u.active?'ban':'check'}"></i></button>
      </td></tr>`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}
function filterUsers(q) {
  document.querySelectorAll('#usersTable tbody tr').forEach(row => { row.style.display = row.dataset.name.includes(q.toLowerCase()) ? '' : 'none'; });
}
function filterUsersByRole(role) {
  document.querySelectorAll('#usersTable tbody tr').forEach(row => { row.style.display = (!role||row.dataset.role===role) ? '' : 'none'; });
}
async function toggleUserStatus(userId, active) {
  await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify({active})});
  showToast(active?'User activated!':'User deactivated!', active?'success':'warning');
  await renderUsers();
}

// ── Notifications ──────────────────────────────────────────
async function renderNotifications() {
  const notifs = await api('/api/notifications')||[];
  appData.notifications = notifs;
  document.getElementById('notifBadge').classList.add('hidden');
  const canSend = ['super_admin','city_admin','campus_admin','faculty'].includes(currentUser.role);
  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <h2 style="margin:0;font-size:1.1rem;font-weight:600;">Notifications</h2>
    ${canSend ? '<button class="btn btn-primary" onclick="openSendNotifModal()"><i class="fas fa-paper-plane"></i> Send Notification</button>' : ''}
  </div>`;
  if (!notifs.length) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-bell-slash fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;margin-top:12px;">No notifications</p></div>';
  } else {
    notifs.forEach(n => {
      const unread = !n.reads.includes(currentUser.id);
      const bgMap = {info:'#eff6ff',warning:'#fffbeb',urgent:'#fef2f2'};
      const colorMap = {info:'#1d4ed8',warning:'#b45309',urgent:'#b91c1c'};
      const borderMap = {info:'#3b82f6',warning:'#f59e0b',urgent:'#ef4444'};
      const iconMap = {info:'fa-info-circle',warning:'fa-exclamation-triangle',urgent:'fa-exclamation-circle'};
      html += `<div onclick="api('/api/notifications/${n.id}/read',{method:'POST'})" style="padding:16px 20px;border-radius:12px;background:${bgMap[n.type]};border-left:4px solid ${borderMap[n.type]};margin-bottom:12px;${unread?'box-shadow:0 2px 8px rgba(0,0,0,0.08);':'opacity:0.8;'}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
          <div style="flex:1;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
              <i class="fas ${iconMap[n.type]}" style="color:${colorMap[n.type]};"></i>
              <span style="font-weight:600;font-size:0.9rem;color:${colorMap[n.type]};">${n.title}</span>
              ${unread?'<span class="chip chip-blue" style="font-size:0.65rem;">UNREAD</span>':''}
              <span class="chip chip-gray" style="font-size:0.65rem;text-transform:none;">${n.scope}</span>
            </div>
            <p style="margin:0 0 8px;font-size:0.875rem;color:#374151;line-height:1.5;">${n.message}</p>
            <span style="font-size:0.72rem;color:#9ca3af;">${new Date(n.createdAt).toLocaleString()} &middot; ${n.reads.length} read(s)</span>
          </div>
        </div>
      </div>`;
    });
  }
  document.getElementById('pageContainer').innerHTML = html;
  notifs.forEach(n => { if (!n.reads.includes(currentUser.id)) api('/api/notifications/'+n.id+'/read',{method:'POST'}); });
}

// ── Enrollments ────────────────────────────────────────────
async function renderEnrollments() {
  const [enrollments, users, courses] = await Promise.all([api('/api/enrollments'), api('/api/users'), api('/api/courses')]);
  let html = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
    <div><h2 style="margin:0;font-size:1.1rem;font-weight:600;">Enrollments</h2>
    <p style="margin:4px 0 0;font-size:0.8rem;color:#6b7280;">${(enrollments||[]).length} enrollment(s)</p></div>
    <button class="btn btn-primary" onclick="openEnrollModal()"><i class="fas fa-user-plus"></i> Enroll Student</button>
  </div>
  <div class="card" style="overflow:hidden;"><div style="overflow-x:auto;"><table class="table">
    <thead><tr><th>Student</th><th>Course</th><th>Enrolled By</th><th>Date</th><th>Actions</th></tr></thead>
    <tbody>`;
  (enrollments||[]).forEach(e => {
    const student = (users||[]).find(u => u.id===e.studentId);
    const course = (courses||[]).find(c => c.id===e.courseId);
    const by = (users||[]).find(u => u.id===e.enrolledBy);
    html += `<tr>
      <td><div style="font-weight:600;">${student?.name||'Unknown'}</div><div style="font-size:0.72rem;color:#9ca3af;">${student?.email||''}</div></td>
      <td style="font-size:0.85rem;">${course?.title||'Unknown'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">${by?.name||'System'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">${new Date(e.enrolledAt).toLocaleDateString()}</td>
      <td><button class="btn btn-danger btn-sm" onclick="removeEnrollment('${e.id}')"><i class="fas fa-trash"></i></button></td>
    </tr>`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}
async function removeEnrollment(id) {
  if (!confirm('Remove this enrollment?')) return;
  await api('/api/enrollments/'+id,{method:'DELETE'});
  showToast('Enrollment removed','warning'); await renderEnrollments();
}

// ── Submissions ────────────────────────────────────────────
async function renderSubmissions() {
  const [submissions, users, courses] = await Promise.all([api('/api/submissions'), api('/api/users'), api('/api/courses')]);
  let html = `<div style="margin-bottom:20px;">
    <h2 style="margin:0 0 4px;font-size:1.1rem;font-weight:600;">Assignment Submissions</h2>
    <p style="margin:0;font-size:0.8rem;color:#6b7280;">${(submissions||[]).filter(s=>s.status==='submitted').length} pending review</p>
  </div>
  <div class="card" style="overflow:hidden;"><div style="overflow-x:auto;"><table class="table">
    <thead><tr><th>Student</th><th>Assignment ID</th><th>Course</th><th>Status</th><th>Score</th><th>Submitted</th><th>Actions</th></tr></thead>
    <tbody>`;
  (submissions||[]).sort((a,b) => new Date(b.submittedAt)-new Date(a.submittedAt)).forEach(s => {
    const student = (users||[]).find(u => u.id===s.studentId);
    const course = (courses||[]).find(c => c.id===s.courseId);
    html += `<tr>
      <td><div style="font-weight:600;">${student?.name||'Unknown'}</div></td>
      <td style="font-size:0.8rem;">${s.assignmentId}</td>
      <td style="font-size:0.8rem;color:#6b7280;">${course?.title||'N/A'}</td>
      <td><span class="chip ${s.status==='graded'?'chip-green':s.status==='returned'?'chip-red':'chip-blue'}">${s.status}</span></td>
      <td style="font-weight:600;">${s.score!==undefined?s.score:'—'}</td>
      <td style="font-size:0.8rem;color:#6b7280;">${new Date(s.submittedAt).toLocaleDateString()}</td>
      <td>${s.status==='submitted'
          ? `<button class="btn btn-success btn-sm" onclick="openGradeModal('${s.id}')"><i class="fas fa-check"></i> Grade</button>`
          : `<button class="btn btn-secondary btn-sm" onclick="openGradeModal('${s.id}')"><i class="fas fa-eye"></i> View</button>`}
      </td></tr>`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ── Reports ────────────────────────────────────────────────
async function renderReports() {
  const stats = await api('/api/stats')||{};
  const courses = await api('/api/courses')||[];
  let html = `<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Reports &amp; Analytics</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
    ${statCard('Total Enrollments', stats.totalEnrollments||0, 'fa-user-graduate', '#3b82f6', '#eff6ff')}
    ${statCard('Quiz Pass Rate', (stats.quizPassRate||0)+'%', 'fa-check-circle', '#059669', '#dcfce7')}
    ${statCard('Video Completion', (stats.videoCompletionRate||0)+'%', 'fa-play-circle', '#8b5cf6', '#f5f3ff')}
    ${statCard('Pending Reviews', stats.pendingSubmissions||0, 'fa-clock', '#f59e0b', '#fef9c3')}
  </div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;">
    <div class="card" style="padding:20px;"><h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Platform Overview</h3><canvas id="overviewChart"></canvas></div>
    <div class="card" style="padding:20px;"><h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Performance Metrics</h3><canvas id="perfChart"></canvas></div>
  </div>
  <div class="card" style="padding:20px;">
    <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Course Summary</h3>
    <table class="table"><thead><tr><th>Course</th><th>Campus</th><th>Status</th><th>Sections</th><th>Created</th></tr></thead>
    <tbody>${courses.map(c => {
      const campus = appData.campuses.find(cp => cp.id===c.campusId);
      return `<tr><td style="font-weight:600;">${c.title}</td><td style="font-size:0.825rem;">${campus?.name||'—'}</td>
        <td><span class="chip ${c.status==='published'?'chip-green':'chip-yellow'}">${c.status}</span></td>
        <td>${c.sectionIds?.length||0}</td>
        <td style="font-size:0.8rem;color:#9ca3af;">${new Date(c.createdAt).toLocaleDateString()}</td></tr>`;
    }).join('')}</tbody></table>
  </div>`;
  document.getElementById('pageContainer').innerHTML = html;
  setTimeout(() => {
    if (document.getElementById('overviewChart')) {
      new Chart(document.getElementById('overviewChart'), {
        type:'doughnut', data:{ labels:['Students','Faculty','Courses'], datasets:[{ data:[stats.totalStudents||0,stats.totalFaculty||0,stats.totalCourses||0], backgroundColor:['#3b82f6','#059669','#f59e0b'], borderWidth:0 }] },
        options:{ responsive:true, plugins:{ legend:{ position:'bottom' } }, cutout:'65%' }
      });
    }
    if (document.getElementById('perfChart')) {
      new Chart(document.getElementById('perfChart'), {
        type:'bar', data:{ labels:['Quiz Pass Rate','Video Completion','Enrollments/10'], datasets:[{ data:[stats.quizPassRate||0,stats.videoCompletionRate||0,(stats.totalEnrollments||0)*10], backgroundColor:['#3b82f6','#8b5cf6','#f59e0b'], borderRadius:6 }] },
        options:{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true, max:100 } } }
      });
    }
  }, 100);
}

// ── Audit Logs ─────────────────────────────────────────────
async function renderAudit() {
  const logs = await api('/api/audit-logs')||[];
  const actionColors = { CREATE:'chip-green', UPDATE:'chip-blue', DELETE:'chip-red', ENROLL:'chip-purple', SUBMIT:'chip-yellow', GRADE:'chip-orange' };
  let html = `<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">Audit Logs</h2>
  <div class="card" style="overflow:hidden;"><div style="overflow-x:auto;"><table class="table">
    <thead><tr><th>Action</th><th>Entity</th><th>Details</th><th>User</th><th>Timestamp</th></tr></thead>
    <tbody>`;
  logs.forEach(log => {
    const user = (appData.users||[]).find(u => u.id===log.userId);
    html += `<tr>
      <td><span class="chip ${actionColors[log.action]||'chip-gray'}">${log.action}</span></td>
      <td style="font-size:0.825rem;font-weight:500;">${log.entity}</td>
      <td style="font-size:0.8rem;">${log.details}</td>
      <td style="font-size:0.8rem;color:#6b7280;">${user?.name||log.userId}</td>
      <td style="font-size:0.75rem;color:#9ca3af;">${new Date(log.timestamp).toLocaleString()}</td>
    </tr>`;
  });
  html += '</tbody></table></div></div>';
  document.getElementById('pageContainer').innerHTML = html;
}

// ── Progress ───────────────────────────────────────────────
async function renderProgress() {
  const progress = await api('/api/my-progress')||[];
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">My Learning Progress</h2>';
  if (!progress.length) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-book-open fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;">Not enrolled in any courses yet</p></div>';
  } else {
    progress.forEach(p => {
      html += `<div class="card" style="padding:20px;margin-bottom:16px;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
          <div><h3 style="margin:0 0 4px;font-size:1rem;font-weight:600;">${p.course?.title||'Course'}</h3>
          <p style="margin:0;font-size:0.8rem;color:#6b7280;">${p.totalLessons} lessons</p></div>
          <div style="text-align:right;"><div style="font-size:1.5rem;font-weight:700;color:#2563eb;">${p.overallProgress}%</div><div style="font-size:0.75rem;color:#6b7280;">Overall</div></div>
        </div>
        <div class="progress-bar" style="height:10px;margin-bottom:16px;"><div class="progress-fill" style="width:${p.overallProgress}%;"></div></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:12px;">
          ${miniStat('Lessons Done', p.completedLessons+'/'+p.totalLessons, '#3b82f6')}
          ${miniStat('Quizzes Passed', p.quizzesPassed, '#059669')}
          ${miniStat('Submitted', p.assignmentsSubmitted, '#f59e0b')}
          ${miniStat('Graded', p.assignmentsGraded, '#8b5cf6')}
        </div>
        <button class="btn btn-primary btn-sm" style="margin-top:14px;" onclick="showPage('course_detail',{courseId:'${p.course?.id}'})"><i class="fas fa-play"></i> Continue Learning</button>
      </div>`;
    });
  }
  document.getElementById('pageContainer').innerHTML = html;
}
function miniStat(label, value, color) {
  return `<div style="text-align:center;padding:12px;background:#f8fafc;border-radius:8px;">
    <div style="font-size:1.4rem;font-weight:700;color:${color};">${value}</div>
    <div style="font-size:0.72rem;color:#6b7280;">${label}</div></div>`;
}

// ── Grades ─────────────────────────────────────────────────
async function renderGrades() {
  const submissions = await api('/api/submissions')||[];
  const graded = submissions.filter(s => s.status==='graded');
  let html = '<h2 style="margin:0 0 20px;font-size:1.1rem;font-weight:600;">My Grades</h2>';
  if (!graded.length) {
    html += '<div class="card" style="padding:60px;text-align:center;"><i class="fas fa-star fa-3x" style="color:#e2e8f0;"></i><p style="color:#9ca3af;">No graded assignments yet</p></div>';
  } else {
    html += '<div class="card" style="overflow:hidden;"><table class="table"><thead><tr><th>Assignment</th><th>Score</th><th>Status</th><th>Feedback</th><th>Graded On</th></tr></thead><tbody>';
    graded.forEach(s => {
      html += `<tr>
        <td style="font-weight:600;font-size:0.875rem;">${s.assignmentId}</td>
        <td><span style="font-size:1.1rem;font-weight:700;color:${s.score>=60?'#059669':'#dc2626'};">${s.score}</span><span style="color:#9ca3af;font-size:0.75rem;">/100</span></td>
        <td><span class="chip ${s.status==='graded'?'chip-green':'chip-red'}">${s.status}</span></td>
        <td style="font-size:0.8rem;color:#6b7280;max-width:200px;">${s.feedback||'—'}</td>
        <td style="font-size:0.75rem;color:#9ca3af;">${new Date(s.gradedAt||s.submittedAt).toLocaleDateString()}</td>
      </tr>`;
    });
    html += '</tbody></table></div>';
  }
  document.getElementById('pageContainer').innerHTML = html;
}

// ── Profile ────────────────────────────────────────────────
function renderProfile() {
  const campus = appData.campuses.find(cp => cp.id===currentUser.campusId);
  const city = appData.cities.find(c => c.id===currentUser.cityId);
  const html = `<div style="max-width:600px;">
    <div class="card" style="padding:32px;text-align:center;margin-bottom:20px;">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#1e3a5f,#2563eb);display:flex;align-items:center;justify-content:center;color:white;font-size:2rem;font-weight:700;margin:0 auto 16px;">${currentUser.name.charAt(0)}</div>
      <h2 style="margin:0 0 4px;font-size:1.25rem;font-weight:700;">${currentUser.name}</h2>
      <p style="margin:0 0 12px;color:#6b7280;">${formatRole(currentUser.role)}</p>
      <span class="chip chip-green">Active Account</span>
    </div>
    <div class="card" style="padding:24px;">
      <h3 style="margin:0 0 16px;font-size:0.95rem;font-weight:600;">Account Details</h3>
      <div style="display:grid;gap:12px;">
        ${profileRow('fa-envelope','Email',currentUser.email)}
        ${profileRow('fa-id-badge','User ID',currentUser.id)}
        ${profileRow('fa-shield-alt','Role',formatRole(currentUser.role))}
        ${campus ? profileRow('fa-university','Campus',campus.name) : ''}
        ${city ? profileRow('fa-city','City',city.name) : ''}
        ${profileRow('fa-calendar','Member Since',new Date(currentUser.createdAt).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'}))}
      </div>
    </div>
  </div>`;
  document.getElementById('pageContainer').innerHTML = html;
}
function profileRow(icon, label, value) {
  return `<div style="display:flex;align-items:center;gap:12px;padding:12px;background:#f8fafc;border-radius:8px;">
    <div style="width:36px;height:36px;background:#eff6ff;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="fas ${icon}" style="color:#2563eb;font-size:0.85rem;"></i></div>
    <div><div style="font-size:0.72rem;color:#9ca3af;">${label}</div><div style="font-weight:600;font-size:0.875rem;">${value}</div></div>
  </div>`;
}

// ═══════════════════════════════════════════════════════════
//  MODALS
// ═══════════════════════════════════════════════════════════
function closeModal() { document.getElementById('modalContainer').innerHTML=''; }
function showModal(content) {
  document.getElementById('modalContainer').innerHTML = `<div class="modal-backdrop" onclick="if(event.target===this)closeModal()">${content}</div>`;
}

// ── Create User ────────────────────────────────────────────
function openCreateUserModal() {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Add New User</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      <div><label class="form-label">Full Name *</label><input id="un" class="form-input" placeholder="Dr. John Smith"></div>
      <div><label class="form-label">Email *</label><input id="ue" class="form-input" type="email" placeholder="john@superior.edu.pk"></div>
      <div><label class="form-label">Password *</label><input id="up" class="form-input" type="password" placeholder="Password"></div>
      <div><label class="form-label">Role *</label><select id="ur" class="form-input">
        <option value="student">Student</option><option value="faculty">Faculty</option>
        <option value="campus_admin">Campus Admin</option><option value="city_admin">City Admin</option>
      </select></div>
      <div><label class="form-label">City</label><select id="ucity" class="form-input"><option value="">Select City</option>
        ${appData.cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
      </select></div>
      <div><label class="form-label">Campus</label><select id="ucampus" class="form-input"><option value="">Select Campus</option>
        ${appData.campuses.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
      </select></div>
    </div></div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createUser()"><i class="fas fa-save"></i> Create</button></div>
  </div>`);
}
async function createUser() {
  const data = { name:document.getElementById('un').value, email:document.getElementById('ue').value, password:document.getElementById('up').value, role:document.getElementById('ur').value, cityId:document.getElementById('ucity').value||undefined, campusId:document.getElementById('ucampus').value||undefined };
  if (!data.name||!data.email||!data.password) return showToast('Fill all required fields','error');
  const res = await api('/api/users',{method:'POST',body:JSON.stringify(data)});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('User created!','success'); await renderUsers();
}

// ── Edit User ──────────────────────────────────────────────
async function openEditUserModal(userId) {
  const user = (appData.users||[]).find(u => u.id===userId);
  if (!user) return;
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Edit: ${user.name}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body"><div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
      <div><label class="form-label">Full Name</label><input id="en" class="form-input" value="${user.name}"></div>
      <div><label class="form-label">Email</label><input id="ee" class="form-input" type="email" value="${user.email}"></div>
      <div><label class="form-label">City</label><select id="ecity" class="form-input"><option value="">Select City</option>
        ${appData.cities.map(c => `<option value="${c.id}" ${c.id===user.cityId?'selected':''}>${c.name}</option>`).join('')}
      </select></div>
      <div><label class="form-label">Campus</label><select id="ecampus" class="form-input"><option value="">Select Campus</option>
        ${appData.campuses.map(c => `<option value="${c.id}" ${c.id===user.campusId?'selected':''}>${c.name}</option>`).join('')}
      </select></div>
    </div></div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="updateUser('${userId}')"><i class="fas fa-save"></i> Update</button></div>
  </div>`);
}
async function updateUser(userId) {
  const data = { name:document.getElementById('en').value, email:document.getElementById('ee').value, cityId:document.getElementById('ecity').value||undefined, campusId:document.getElementById('ecampus').value||undefined };
  await api('/api/users/'+userId,{method:'PATCH',body:JSON.stringify(data)});
  closeModal(); showToast('User updated!','success'); await renderUsers();
}

// ── Create Course ──────────────────────────────────────────
function openCreateCourseModal() {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Create New Course</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Course Title *</label><input id="ct" class="form-input" placeholder="e.g. Biology XI - Cell Structure"></div>
      <div><label class="form-label">Description</label><textarea id="cd" class="form-input" rows="3" placeholder="Course description..."></textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">City</label><select id="cCity" class="form-input">
          ${appData.cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select></div>
        <div><label class="form-label">Campus</label><select id="cCampus" class="form-input">
          ${appData.campuses.map(cp => `<option value="${cp.id}">${cp.name}</option>`).join('')}
        </select></div>
      </div>
      <div><label class="form-label">Thumbnail URL</label><input id="cThumb" class="form-input" placeholder="https://images.unsplash.com/..."></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createCourse()"><i class="fas fa-save"></i> Create</button></div>
  </div>`);
}
async function createCourse() {
  const data = { title:document.getElementById('ct').value, description:document.getElementById('cd').value, cityId:document.getElementById('cCity').value, campusId:document.getElementById('cCampus').value, facultyId:currentUser.id, thumbnail:document.getElementById('cThumb').value, status:'draft', sectionIds:[] };
  if (!data.title) return showToast('Title is required','error');
  await api('/api/courses',{method:'POST',body:JSON.stringify(data)});
  closeModal(); showToast('Course created!','success'); await renderCourses();
}
async function toggleCourseStatus(courseId, currentStatus) {
  const newStatus = currentStatus==='published' ? 'archived' : 'published';
  await api('/api/courses/'+courseId,{method:'PATCH',body:JSON.stringify({status:newStatus})});
  showToast('Course status updated!','success'); await renderCourseDetail(courseId);
}

// ── Add Lesson (with YouTube embed helper) ─────────────────
function openAddLessonModal(courseId) {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-video" style="color:#2563eb;margin-right:8px;"></i>Add New Lesson</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Lesson Title *</label><input id="lt" class="form-input" placeholder="e.g. Introduction to Cell Theory"></div>
      <div><label class="form-label">Description</label><textarea id="ld" class="form-input" rows="2" placeholder="Brief description..."></textarea></div>
      <div>
        <label class="form-label">YouTube Video URL *</label>
        <input id="lv" class="form-input" placeholder="https://www.youtube.com/watch?v=... or embed URL" oninput="previewYouTube(this.value)">
        <p style="margin:4px 0 0;font-size:0.75rem;color:#6b7280;">Paste any YouTube URL – watch links or embed links are both accepted.</p>
      </div>
      <div id="ytPreview" style="display:none;background:#f8fafc;border-radius:8px;padding:12px;font-size:0.8rem;">
        <div style="font-weight:600;color:#1e3a5f;margin-bottom:4px;"><i class="fas fa-check-circle" style="color:#059669;"></i> YouTube URL detected:</div>
        <div id="ytEmbedPreview" style="font-family:monospace;color:#2563eb;word-break:break-all;font-size:0.75rem;"></div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Duration (seconds)</label><input id="ldur" class="form-input" type="number" value="600"></div>
        <div><label class="form-label">Order</label><input id="lord" class="form-input" type="number" value="1"></div>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="addLesson('${courseId}')"><i class="fas fa-save"></i> Add Lesson</button></div>
  </div>`);
}

function previewYouTube(url) {
  const embed = convertYouTubeToEmbed(url);
  const prev = document.getElementById('ytPreview');
  const prevText = document.getElementById('ytEmbedPreview');
  if (embed && prev && prevText) {
    prev.style.display = 'block';
    prevText.textContent = embed;
  } else if (prev) {
    prev.style.display = 'none';
  }
}

function convertYouTubeToEmbed(url) {
  if (!url) return '';
  url = url.trim();
  // Already an embed URL
  if (url.includes('youtube.com/embed/')) return url;
  // Standard watch URL
  const watchMatch = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) return 'https://www.youtube.com/embed/' + watchMatch[1];
  // Short URL
  const shortMatch = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) return 'https://www.youtube.com/embed/' + shortMatch[1];
  // If it's just a video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(url)) return 'https://www.youtube.com/embed/' + url;
  return url; // Return as-is if can't convert
}

async function addLesson(courseId) {
  const rawUrl = document.getElementById('lv').value.trim();
  const embedUrl = convertYouTubeToEmbed(rawUrl);
  const data = { title:document.getElementById('lt').value, description:document.getElementById('ld').value, videoUrl:embedUrl, videoDuration:parseInt(document.getElementById('ldur').value)||600, order:parseInt(document.getElementById('lord').value)||1 };
  if (!data.title||!data.videoUrl) return showToast('Title and Video URL required','error');
  await api('/api/courses/'+courseId+'/lessons',{method:'POST',body:JSON.stringify(data)});
  closeModal(); showToast('Lesson added!','success'); await renderCourseDetail(courseId);
}

// ── Add Quiz (with question builder) ──────────────────────
function openAddQuizModal(courseId, lessonId) {
  window._questions = [];
  showModal(`<div class="modal" style="max-width:700px;">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-question-circle" style="color:#7c3aed;margin-right:8px;"></i>Add Quiz</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Quiz Title *</label><input id="qt" class="form-input" placeholder="Quiz: Introduction"></div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
        <div><label class="form-label">Passing Score (%)</label><input id="qps" class="form-input" type="number" value="60"></div>
        <div><label class="form-label">Attempt Limit</label><input id="qal" class="form-input" type="number" value="3"></div>
        <div><label class="form-label">Time Limit (min)</label><input id="qtl" class="form-input" type="number" value="15"></div>
      </div>
      <div style="background:#eff6ff;border-radius:8px;padding:10px;font-size:0.78rem;color:#1e40af;">
        <i class="fas fa-info-circle"></i> <b>No negative marking</b> — all questions are auto-graded. Select the correct answer for each option.
      </div>
      <div><label class="form-label">Questions</label><div id="questionsList"></div>
        <button class="btn btn-secondary btn-sm" onclick="addQuizQuestion()"><i class="fas fa-plus"></i> Add Question</button>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveQuiz('${courseId}','${lessonId}')"><i class="fas fa-save"></i> Save Quiz</button></div>
  </div>`);
  addQuizQuestion();
}
function addQuizQuestion() {
  const idx = window._questions.length;
  window._questions.push({text:'', options:['','','',''], correctIndex:0});
  const div = document.createElement('div');
  div.id = 'q_'+idx;
  div.style = 'padding:14px;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:10px;background:#fafafa;';
  div.innerHTML = `<div style="display:flex;justify-content:space-between;margin-bottom:10px;align-items:center;">
    <span style="font-weight:600;font-size:0.825rem;color:#1e3a5f;">Question ${idx+1}</span>
    <button onclick="removeQuizQ(${idx})" class="btn btn-danger btn-sm"><i class="fas fa-trash"></i> Remove</button></div>
    <input class="form-input" style="margin-bottom:8px;" placeholder="Enter question text here..." oninput="window._questions[${idx}].text=this.value">
    <div style="font-size:0.75rem;color:#6b7280;margin-bottom:6px;font-weight:600;">Options (select correct answer on the left):</div>
    ${[0,1,2,3].map(i => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
      <input type="radio" name="correct${idx}" value="${i}" ${i===0?'checked':''} onchange="window._questions[${idx}].correctIndex=${i}" style="cursor:pointer;">
      <input class="form-input" style="flex:1;" placeholder="Option ${String.fromCharCode(65+i)}" oninput="window._questions[${idx}].options[${i}]=this.value">
    </div>`).join('')}`;
  document.getElementById('questionsList').appendChild(div);
}
function removeQuizQ(idx) {
  window._questions.splice(idx, 1);
  document.getElementById('q_'+idx)?.remove();
}
async function saveQuiz(courseId, lessonId) {
  const data = { lessonId, title:document.getElementById('qt').value, passingScore:parseInt(document.getElementById('qps').value)||60, attemptLimit:parseInt(document.getElementById('qal').value)||3, timeLimitMinutes:parseInt(document.getElementById('qtl').value)||15, questions:(window._questions||[]).map((q,i) => ({id:'qq'+Date.now()+i,...q})) };
  if (!data.title) return showToast('Title required','error');
  if (!data.questions.length) return showToast('Add at least one question','error');
  const emptyQ = data.questions.find(q => !q.text.trim());
  if (emptyQ) return showToast('Fill in all question texts','error');
  await api('/api/courses/'+courseId+'/quizzes',{method:'POST',body:JSON.stringify(data)});
  closeModal(); showToast('Quiz saved!','success'); await renderCourseDetail(courseId);
}

// ── Add Assignment (Teacher) ───────────────────────────────
function openAddAssignmentModal(courseId) {
  api('/api/courses/'+courseId+'/quizzes').then(quizzes => {
    const quizOptions = (quizzes||[]).map(q => `<option value="${q.id}">${q.title}</option>`).join('');
    showModal(`<div class="modal" style="max-width:620px;">
      <div class="modal-header" style="background:linear-gradient(135deg,#1e3a5f,#2563eb);color:white;border-radius:10px 10px 0 0;padding:16px 20px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <i class="fas fa-file-alt" style="font-size:1.1rem;"></i>
          <h3 style="margin:0;font-size:1rem;font-weight:700;">Add New Assignment</h3>
        </div>
        <button onclick="closeModal()" style="background:rgba(255,255,255,0.2);border:none;cursor:pointer;font-size:1.2rem;color:white;border-radius:6px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;line-height:1;">&times;</button>
      </div>
      <div class="modal-body" style="display:grid;gap:14px;">
        <div><label class="form-label">Assignment Title *</label>
          <input id="at" class="form-input" placeholder="e.g. Cell Theory Research Assignment">
        </div>
        <div><label class="form-label">Description / Instructions *</label>
          <textarea id="ad" class="form-input" rows="3" placeholder="Describe what students need to do..."></textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div><label class="form-label">Due Date *</label>
            <input id="add" class="form-input" type="datetime-local">
          </div>
          <div><label class="form-label">Max Score</label>
            <input id="ams" class="form-input" type="number" value="100" min="1">
          </div>
        </div>
        <div><label class="form-label">Linked Quiz (students must pass to unlock)</label>
          <select id="aqid" class="form-input">
            <option value="">— No quiz required —</option>
            ${quizOptions}
          </select>
        </div>
        <div>
          <label class="form-label" style="display:flex;align-items:center;gap:6px;">
            <i class="fas fa-file-pdf" style="color:#dc2626;"></i> Reference Screenshot / PDF
            <span style="font-size:0.7rem;color:#6b7280;font-weight:400;">(optional – for student guidance)</span>
          </label>
          <div id="refFileDropZone" style="border:2px dashed #d1d5db;border-radius:10px;padding:20px;text-align:center;cursor:pointer;transition:all 0.2s;background:#fafafa;"
            onclick="document.getElementById('refFileInput').click()"
            ondragover="event.preventDefault();this.style.borderColor='#2563eb';this.style.background='#eff6ff';"
            ondragleave="this.style.borderColor='#d1d5db';this.style.background='#fafafa';"
            ondrop="handleRefFileDrop(event)">
            <i class="fas fa-cloud-upload-alt" style="font-size:2rem;color:#9ca3af;margin-bottom:8px;display:block;"></i>
            <div style="font-size:0.825rem;color:#6b7280;">Click to browse or drag & drop reference file</div>
            <div style="font-size:0.72rem;color:#9ca3af;margin-top:4px;">Upload a screenshot, PDF, or image to guide students</div>
          </div>
          <input type="file" id="refFileInput" accept=".pdf,.jpg,.jpeg,.png,.webp" style="display:none;" onchange="handleRefFileSelect(this)">
          <div id="refFilePreview" style="display:none;margin-top:10px;">
            <div style="padding:10px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;margin-bottom:8px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <i class="fas fa-file-check" style="color:#2563eb;font-size:1.1rem;"></i>
                <div style="flex:1;">
                  <div id="refFileName" style="font-weight:600;font-size:0.8rem;color:#1e40af;"></div>
                  <div id="refFileSize" style="font-size:0.7rem;color:#6b7280;"></div>
                </div>
                <button onclick="clearRefFile()" class="btn btn-danger btn-sm" style="font-size:0.7rem;padding:3px 8px;"><i class="fas fa-times"></i></button>
              </div>
            </div>
            <div id="refImgPreview"></div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveAssignment('${courseId}')"><i class="fas fa-save"></i> Save Assignment</button>
      </div>
    </div>`);
  });
}
function handleRefFileSelect(input) {
  if (input.files && input.files[0]) readRefFile(input.files[0]);
}
function handleRefFileDrop(e) {
  e.preventDefault();
  document.getElementById('refFileDropZone').style.borderColor='#d1d5db';
  document.getElementById('refFileDropZone').style.background='#fafafa';
  const file = e.dataTransfer.files[0];
  if (file) readRefFile(file);
}
function readRefFile(file) {
  if (file.size > 10 * 1024 * 1024) { showToast('File too large. Max 10MB allowed.','error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    window._refPdfData = e.target.result;
    window._refPdfName = file.name;
    window._refPdfType = file.type;
    document.getElementById('refFileName').textContent = file.name;
    document.getElementById('refFileSize').textContent = (file.size/1024).toFixed(1)+' KB';
    document.getElementById('refFilePreview').style.display = 'block';
    document.getElementById('refFileDropZone').style.display = 'none';
    const prev = document.getElementById('refImgPreview');
    if (file.type.startsWith('image/')) {
      prev.innerHTML = `<img src="${e.target.result}" style="width:100%;max-height:200px;object-fit:contain;border-radius:8px;border:1px solid #e2e8f0;">`;
    } else {
      prev.innerHTML = `<div style="padding:8px;background:#f8fafc;border-radius:6px;font-size:0.75rem;color:#6b7280;text-align:center;"><i class="fas fa-file-pdf" style="color:#dc2626;margin-right:4px;"></i>PDF ready to attach</div>`;
    }
  };
  reader.readAsDataURL(file);
}
function clearRefFile() {
  window._refPdfData = null; window._refPdfName = null; window._refPdfType = null;
  document.getElementById('refFilePreview').style.display = 'none';
  document.getElementById('refFileDropZone').style.display = 'block';
  document.getElementById('refFileInput').value = '';
  document.getElementById('refImgPreview').innerHTML = '';
}
async function saveAssignment(courseId) {
  const title = document.getElementById('at').value.trim();
  const description = document.getElementById('ad').value.trim();
  const dueDate = document.getElementById('add').value;
  const maxScore = parseInt(document.getElementById('ams').value)||100;
  const quizId = document.getElementById('aqid').value;
  if (!title) return showToast('Assignment title is required','error');
  if (!description) return showToast('Description/instructions are required','error');
  if (!dueDate) return showToast('Due date is required','error');
  const data = {
    title, description, dueDate: new Date(dueDate).toISOString(), maxScore,
    quizId: quizId||'',
    referencePdfData: window._refPdfData||null,
    referencePdfName: window._refPdfName||null,
    referencePdfType: window._refPdfType||null
  };
  const res = await api('/api/courses/'+courseId+'/assignments',{method:'POST',body:JSON.stringify(data)});
  if (res?.error) return showToast(res.error,'error');
  window._refPdfData = null; window._refPdfName = null; window._refPdfType = null;
  closeModal(); showToast('Assignment created!','success'); await renderCourseDetail(courseId);
}
function deleteAssignmentConfirm(assignmentId, courseId, title) {
  showModal(`<div class="modal" style="max-width:420px;">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;color:#dc2626;"><i class="fas fa-exclamation-triangle"></i> Delete Assignment</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;">&times;</button></div>
    <div class="modal-body">
      <p style="margin:0;font-size:0.875rem;color:#374151;">Are you sure you want to delete <strong>"${title}"</strong>? This cannot be undone.</p>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" onclick="deleteAssignment('${assignmentId}','${courseId}')"><i class="fas fa-trash"></i> Delete</button>
    </div>
  </div>`);
}
async function deleteAssignment(assignmentId, courseId) {
  const res = await api('/api/courses/'+courseId+'/assignments/'+assignmentId,{method:'DELETE'});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Assignment deleted','success'); await renderCourseDetail(courseId);
}
async function openEnrollModal() {
  const allUsers = appData.users.length ? appData.users : await api('/api/users')||[];
  const allCourses = appData.courses.length ? appData.courses : await api('/api/courses')||[];
  const students = allUsers.filter(u => u.role==='student');
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Enroll Student</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:16px;">
      <div><label class="form-label">Student *</label><select id="esStudent" class="form-input"><option value="">Select Student</option>
        ${students.map(s => `<option value="${s.id}">${s.name} (${s.email})</option>`).join('')}
      </select></div>
      <div><label class="form-label">Course *</label><select id="esCourse" class="form-input"><option value="">Select Course</option>
        ${allCourses.map(c => `<option value="${c.id}">${c.title}</option>`).join('')}
      </select></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="enrollStudent()"><i class="fas fa-user-plus"></i> Enroll</button></div>
  </div>`);
}
async function enrollStudent() {
  const studentId = document.getElementById('esStudent').value;
  const courseId = document.getElementById('esCourse').value;
  if (!studentId||!courseId) return showToast('Select student and course','error');
  const res = await api('/api/enrollments',{method:'POST',body:JSON.stringify({studentId,courseId})});
  if (res?.error) return showToast(res.error,'error');
  closeModal(); showToast('Student enrolled!','success'); await renderEnrollments();
}

// ── Submit Assignment ──────────────────────────────────────
function openSubmitAssignmentModal(assignmentId, courseId) {
  // Fetch assignment details to show reference PDF if available
  api('/api/courses/'+courseId+'/assignments').then(assignments => {
    const a = (assignments||[]).find(x => x.id === assignmentId);
    // Cache assignment for PDF viewer
    if (a) { window._assignmentCache = window._assignmentCache||{}; window._assignmentCache[a.id] = a; }
    const refHtml = a?.referencePdfName ? `
      <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:10px;display:flex;align-items:center;gap:10px;">
        <i class="fas fa-file-pdf" style="color:#dc2626;font-size:1.2rem;"></i>
        <div style="flex:1;">
          <div style="font-size:0.75rem;font-weight:600;color:#92400e;">Teacher Reference File</div>
          <div style="font-size:0.7rem;color:#78350f;">${a.referencePdfName}</div>
        </div>
        <button onclick="viewReferencePdfCached('${a.id}')" class="btn btn-secondary btn-sm" style="font-size:0.7rem;padding:4px 10px;"><i class="fas fa-eye"></i> View</button>
      </div>` : '';
    showModal(`<div class="modal" style="max-width:580px;">
      <div class="modal-header" style="background:linear-gradient(135deg,#059669,#10b981);color:white;border-radius:10px 10px 0 0;padding:16px 20px;">
        <div style="display:flex;align-items:center;gap:10px;">
          <i class="fas fa-upload" style="font-size:1.1rem;"></i>
          <h3 style="margin:0;font-size:1rem;font-weight:700;">Submit Assignment</h3>
        </div>
        <button onclick="closeModal()" style="background:rgba(255,255,255,0.2);border:none;cursor:pointer;font-size:1.2rem;color:white;border-radius:6px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;line-height:1;">&times;</button>
      </div>
      <div class="modal-body" style="display:grid;gap:14px;">
        ${refHtml}
        <div><label class="form-label">Your Response *</label>
          <textarea id="subText" class="form-input" rows="4" placeholder="Write your response, notes, or comments here..."></textarea>
        </div>
        <div>
          <label class="form-label" style="display:flex;align-items:center;gap:6px;">
            <i class="fas fa-file-pdf" style="color:#dc2626;"></i> Upload PDF / Image File
            <span style="font-size:0.7rem;color:#6b7280;font-weight:400;">(optional – PDF, JPG, PNG up to 10MB)</span>
          </label>
          <div id="subFileDropZone" style="border:2px dashed #d1d5db;border-radius:10px;padding:20px;text-align:center;cursor:pointer;transition:all 0.2s;background:#fafafa;"
            onclick="document.getElementById('subFileInput').click()"
            ondragover="event.preventDefault();this.style.borderColor='#059669';this.style.background='#ecfdf5';"
            ondragleave="this.style.borderColor='#d1d5db';this.style.background='#fafafa';"
            ondrop="handleSubFileDrop(event)">
            <i class="fas fa-cloud-upload-alt" style="font-size:2rem;color:#9ca3af;margin-bottom:8px;display:block;"></i>
            <div style="font-size:0.825rem;color:#6b7280;">Click to browse or drag & drop your file here</div>
            <div style="font-size:0.72rem;color:#9ca3af;margin-top:4px;">Supports PDF, JPG, PNG, DOC</div>
          </div>
          <input type="file" id="subFileInput" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" style="display:none;" onchange="handleSubFileSelect(this)">
          <div id="subFilePreview" style="display:none;margin-top:10px;padding:10px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <i class="fas fa-file-check" style="color:#16a34a;font-size:1.1rem;"></i>
              <div style="flex:1;">
                <div id="subFileName" style="font-weight:600;font-size:0.8rem;color:#15803d;"></div>
                <div id="subFileSize" style="font-size:0.7rem;color:#6b7280;"></div>
              </div>
              <button onclick="clearSubFile()" class="btn btn-danger btn-sm" style="font-size:0.7rem;padding:3px 8px;"><i class="fas fa-times"></i></button>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-success" onclick="submitAssignment('${assignmentId}','${courseId}')"><i class="fas fa-paper-plane"></i> Submit Assignment</button>
      </div>
    </div>`);
  });
}
function handleSubFileSelect(input) {
  if (input.files && input.files[0]) readSubFile(input.files[0]);
}
function handleSubFileDrop(e) {
  e.preventDefault();
  document.getElementById('subFileDropZone').style.borderColor='#d1d5db';
  document.getElementById('subFileDropZone').style.background='#fafafa';
  const file = e.dataTransfer.files[0];
  if (file) readSubFile(file);
}
function readSubFile(file) {
  if (file.size > 10 * 1024 * 1024) { showToast('File too large. Max 10MB allowed.','error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    window._subPdfData = e.target.result;
    window._subPdfName = file.name;
    window._subPdfType = file.type;
    document.getElementById('subFileName').textContent = file.name;
    document.getElementById('subFileSize').textContent = (file.size/1024).toFixed(1)+' KB';
    document.getElementById('subFilePreview').style.display='block';
    document.getElementById('subFileDropZone').style.display='none';
  };
  reader.readAsDataURL(file);
}
function clearSubFile() {
  window._subPdfData = null; window._subPdfName = null; window._subPdfType = null;
  document.getElementById('subFilePreview').style.display='none';
  document.getElementById('subFileDropZone').style.display='block';
  document.getElementById('subFileInput').value='';
}
async function viewAssignmentRefById(assignmentId, courseId) {
  const assignments = await api('/api/courses/'+courseId+'/assignments')||[];
  const a = assignments.find(x => x.id===assignmentId);
  if (a) viewReferencePdf(a);
}
function viewReferencePdfCached(assignmentId) {
  const a = (window._assignmentCache||{})[assignmentId];
  if (a) viewReferencePdf(a);
  else showToast('Reference data not available','error');
}
function viewReferencePdf(assignmentObj) {
  if (!assignmentObj || !assignmentObj.referencePdfData) {
    showToast('Reference file not available','error'); return;
  }
  const isImage = assignmentObj.referencePdfType && assignmentObj.referencePdfType.startsWith('image/');
  showModal(`<div class="modal" style="max-width:780px;">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-file-pdf" style="color:#dc2626;margin-right:8px;"></i>Reference: ${assignmentObj.referencePdfName}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="padding:0;">
      ${isImage
        ? `<img src="${assignmentObj.referencePdfData}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:0 0 10px 10px;">`
        : `<iframe src="${assignmentObj.referencePdfData}" style="width:100%;height:70vh;border:none;border-radius:0 0 10px 10px;"></iframe>`}
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
      <a href="${assignmentObj.referencePdfData}" download="${assignmentObj.referencePdfName}" class="btn btn-primary"><i class="fas fa-download"></i> Download</a>
    </div>
  </div>`);
}
function viewStudentPdfCached(submissionId) {
  const sub = (window._submissionCache||{})[submissionId];
  if (sub) viewStudentPdfData(sub);
  else viewStudentPdf(submissionId);
}
function viewStudentPdf(submissionId) {
  api('/api/submissions').then(subs => {
    const sub = (subs||[]).find(s => s.id===submissionId);
    if (sub) viewStudentPdfData(sub);
    else showToast('File not available','error');
  });
}
function viewStudentPdfData(sub) {
  if (!sub.filePdfData) { showToast('File not available','error'); return; }
  const isImage = sub.filePdfType && sub.filePdfType.startsWith('image/');
  showModal(`<div class="modal" style="max-width:780px;">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;font-weight:700;"><i class="fas fa-file" style="color:#2563eb;margin-right:8px;"></i>Student File: ${sub.fileOriginalName||'submission'}</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="padding:0;">
      ${isImage
        ? `<img src="${sub.filePdfData}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:0 0 10px 10px;">`
        : `<iframe src="${sub.filePdfData}" style="width:100%;height:70vh;border:none;border-radius:0 0 10px 10px;"></iframe>`}
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
      <a href="${sub.filePdfData}" download="${sub.fileOriginalName||'submission'}" class="btn btn-primary"><i class="fas fa-download"></i> Download</a>
    </div>
  </div>`);
}
async function submitAssignment(assignmentId, courseId) {
  const text = document.getElementById('subText')?.value || '';
  const filePdfData = window._subPdfData || null;
  const fileOriginalName = window._subPdfName || null;
  const filePdfType = window._subPdfType || null;
  if (!text && !filePdfData) return showToast('Write a response or upload a file','error');
  const res = await api('/api/submissions',{method:'POST',body:JSON.stringify({assignmentId,courseId,text,fileOriginalName,filePdfData,filePdfType})});
  if (res?.error) return showToast(res.error,'error');
  window._subPdfData = null; window._subPdfName = null; window._subPdfType = null;
  closeModal(); showToast('Assignment submitted successfully!','success'); await renderCourseDetail(courseId);
}

// ── Grade Submission ───────────────────────────────────────
async function openGradeModal(submissionId) {
  const submissions = await api('/api/submissions')||[];
  const sub = submissions.find(s => s.id===submissionId);
  if (!sub) return;
  const isImage = sub.filePdfType && sub.filePdfType.startsWith('image/');
  showModal(`<div class="modal" style="max-width:640px;">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Grade Submission</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div style="padding:14px;background:#f8fafc;border-radius:8px;">
        <div style="font-size:0.8rem;font-weight:600;margin-bottom:6px;">Student Response:</div>
        <p style="margin:0;font-size:0.875rem;color:#374151;line-height:1.5;">${sub.text||'<em style="color:#9ca3af;">No text response provided</em>'}</p>
        ${sub.fileOriginalName ? `<div style="margin-top:10px;padding:8px 12px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;display:flex;align-items:center;gap:8px;">
          <i class="fas fa-file-pdf" style="color:#2563eb;"></i>
          <span style="font-size:0.78rem;font-weight:600;color:#1e40af;flex:1;">${sub.fileOriginalName}</span>
          ${sub.filePdfData ? `<button onclick="openStudentFileViewer_${submissionId}()" class="btn btn-secondary btn-sm" style="font-size:0.7rem;padding:3px 8px;" id="viewFileBtn_${submissionId}"><i class="fas fa-eye"></i> View File</button>
          <a href="${sub.filePdfData}" download="${sub.fileOriginalName}" class="btn btn-primary btn-sm" style="font-size:0.7rem;padding:3px 8px;"><i class="fas fa-download"></i></a>` : ''}
        </div>` : ''}
      </div>
      ${sub.filePdfData ? `<div id="inlineFileViewer_${submissionId}" style="display:none;">
        ${isImage
          ? `<img src="${sub.filePdfData}" style="width:100%;max-height:400px;object-fit:contain;border-radius:8px;border:1px solid #e2e8f0;">`
          : `<iframe src="${sub.filePdfData}" style="width:100%;height:350px;border:1px solid #e2e8f0;border-radius:8px;"></iframe>`}
      </div>` : ''}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Score (0-100) *</label><input id="gScore" class="form-input" type="number" min="0" max="100" value="${sub.score||''}" placeholder="85"></div>
        <div><label class="form-label">Status</label><select id="gStatus" class="form-input">
          <option value="graded" ${sub.status==='graded'?'selected':''}>Graded</option>
          <option value="returned" ${sub.status==='returned'?'selected':''}>Returned (Rework)</option>
        </select></div>
      </div>
      <div><label class="form-label">Feedback</label><textarea id="gFeedback" class="form-input" rows="3" placeholder="Write feedback...">${sub.feedback||''}</textarea></div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-success" onclick="gradeSubmission('${submissionId}')"><i class="fas fa-check"></i> Save Grade</button></div>
  </div>`);
  // Attach toggle function after modal renders
  window['openStudentFileViewer_'+submissionId] = function() {
    const el = document.getElementById('inlineFileViewer_'+submissionId);
    const btn = document.getElementById('viewFileBtn_'+submissionId);
    if (el.style.display==='none') { el.style.display='block'; if(btn) btn.innerHTML='<i class="fas fa-eye-slash"></i> Hide'; }
    else { el.style.display='none'; if(btn) btn.innerHTML='<i class="fas fa-eye"></i> View File'; }
  };
}
async function gradeSubmission(submissionId) {
  const score = parseInt(document.getElementById('gScore').value);
  const status = document.getElementById('gStatus').value;
  const feedback = document.getElementById('gFeedback').value;
  if (isNaN(score)) return showToast('Enter a valid score','error');
  await api('/api/submissions/'+submissionId+'/grade',{method:'PATCH',body:JSON.stringify({score,status,feedback})});
  closeModal(); showToast('Submission graded!','success'); await renderSubmissions();
}

// ── Send Notification ──────────────────────────────────────
function openSendNotifModal() {
  showModal(`<div class="modal">
    <div class="modal-header"><h3 style="margin:0;font-size:1rem;">Send Notification</h3>
      <button onclick="closeModal()" style="background:none;border:none;cursor:pointer;font-size:1.4rem;color:#9ca3af;line-height:1;">&times;</button></div>
    <div class="modal-body" style="display:grid;gap:14px;">
      <div><label class="form-label">Title *</label><input id="nTitle" class="form-input" placeholder="Notification title..."></div>
      <div><label class="form-label">Message *</label><textarea id="nMsg" class="form-input" rows="3" placeholder="Notification message..."></textarea></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div><label class="form-label">Type</label><select id="nType" class="form-input">
          <option value="info">Info</option><option value="warning">Warning</option><option value="urgent">Urgent</option>
        </select></div>
        <div><label class="form-label">Scope</label><select id="nScope" class="form-input" onchange="updateNotifScopeId(this.value)">
          <option value="global">Global (All Users)</option><option value="city">City</option>
          <option value="campus">Campus</option><option value="course">Course</option>
        </select></div>
      </div>
      <div id="notifScopeIdBlock"><label class="form-label">Scope Target</label>
        <select id="nScopeId" class="form-input"><option value="">— Select (blank = all) —</option>
          ${appData.cities.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
        </select>
      </div>
    </div>
    <div class="modal-footer"><button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="sendNotification()"><i class="fas fa-paper-plane"></i> Send</button></div>
  </div>`);
}
function updateNotifScopeId(scope) {
  const sel = document.getElementById('nScopeId');
  if (!sel) return;
  sel.innerHTML = '<option value="">— Select (blank = all) —</option>';
  if (scope === 'city') appData.cities.forEach(c => sel.innerHTML += `<option value="${c.id}">${c.name}</option>`);
  else if (scope === 'campus') appData.campuses.forEach(cp => sel.innerHTML += `<option value="${cp.id}">${cp.name}</option>`);
  else if (scope === 'course') appData.courses.forEach(cr => sel.innerHTML += `<option value="${cr.id}">${cr.title}</option>`);
}
async function sendNotification() {
  const data = { title:document.getElementById('nTitle').value, message:document.getElementById('nMsg').value, type:document.getElementById('nType').value, scope:document.getElementById('nScope').value, scopeId:document.getElementById('nScopeId').value||undefined };
  if (!data.title||!data.message) return showToast('Title and message required','error');
  await api('/api/notifications',{method:'POST',body:JSON.stringify(data)});
  closeModal(); showToast('Notification sent!','success'); await renderNotifications();
}

// ═══════════════════════════════════════════════════════════
//  TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════════
function showToast(message, type='info') {
  const colors = {success:'#059669',error:'#dc2626',info:'#2563eb',warning:'#f59e0b'};
  const icons = {success:'fa-check-circle',error:'fa-times-circle',info:'fa-info-circle',warning:'fa-exclamation-circle'};
  const toast = document.createElement('div');
  toast.style.cssText = `position:fixed;bottom:24px;right:24px;background:${colors[type]};color:white;padding:12px 20px;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.2);font-size:0.875rem;font-weight:500;z-index:9999;display:flex;align-items:center;gap:8px;max-width:360px;animation:slideIn 0.3s ease;`;
  toast.innerHTML = `<i class="fas ${icons[type]}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity='0'; toast.style.transition='opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ═══════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', async () => {
  if (sessionId) {
    try { await initApp(); } catch(e) { console.error('Init error:', e); }
  }
});
