import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import auth from './routes/auth'
import api from './routes/api'

const app = new Hono()

app.use('*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './' }))

// Mount API routes
app.route('/auth', auth)
app.route('/api', api)

// Main HTML shell — JS is loaded from /static/app.js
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
    :root { --primary:#1e3a5f; --primary-light:#2563eb; --secondary:#059669; --accent:#f59e0b; --danger:#dc2626; --surface:#f8fafc; }
    * { box-sizing:border-box; }
    body { font-family:'Inter',system-ui,sans-serif; background:var(--surface); margin:0; }
    .sidebar { width:260px; min-height:100vh; background:var(--primary); position:fixed; left:0; top:0; z-index:100; transition:transform 0.3s; overflow-y:auto; }
    .sidebar-logo { padding:24px 20px; border-bottom:1px solid rgba(255,255,255,0.1); }
    .sidebar-logo h1 { color:white; font-size:1.1rem; font-weight:700; margin:0; }
    .sidebar-logo p { color:rgba(255,255,255,0.6); font-size:0.75rem; margin:4px 0 0; }
    .nav-section { padding:16px 12px 4px; color:rgba(255,255,255,0.4); font-size:0.65rem; font-weight:600; text-transform:uppercase; letter-spacing:1px; }
    .nav-item { display:flex; align-items:center; gap:12px; padding:10px 16px; color:rgba(255,255,255,0.75); text-decoration:none; border-radius:8px; margin:2px 8px; cursor:pointer; transition:all 0.2s; font-size:0.875rem; }
    .nav-item:hover,.nav-item.active { background:rgba(255,255,255,0.12); color:white; }
    .nav-item i { width:18px; text-align:center; }
    .main { margin-left:260px; min-height:100vh; }
    .topbar { background:white; border-bottom:1px solid #e2e8f0; padding:0 24px; height:64px; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; z-index:50; }
    .page-content { padding:24px; }
    .card { background:white; border-radius:12px; box-shadow:0 1px 3px rgba(0,0,0,0.08); border:1px solid #e2e8f0; }
    .stat-card { padding:20px; display:flex; align-items:center; gap:16px; }
    .stat-icon { width:52px; height:52px; border-radius:12px; display:flex; align-items:center; justify-content:center; font-size:1.25rem; }
    .chip { display:inline-flex; align-items:center; padding:3px 10px; border-radius:20px; font-size:0.72rem; font-weight:600; text-transform:uppercase; letter-spacing:0.5px; }
    .chip-green { background:#dcfce7; color:#166534; }
    .chip-blue { background:#dbeafe; color:#1e40af; }
    .chip-yellow { background:#fef9c3; color:#854d0e; }
    .chip-red { background:#fee2e2; color:#991b1b; }
    .chip-gray { background:#f1f5f9; color:#475569; }
    .chip-purple { background:#ede9fe; color:#6d28d9; }
    .chip-orange { background:#ffedd5; color:#9a3412; }
    .btn { display:inline-flex; align-items:center; gap:8px; padding:8px 16px; border-radius:8px; font-size:0.875rem; font-weight:500; cursor:pointer; border:none; transition:all 0.2s; text-decoration:none; }
    .btn-primary { background:var(--primary-light); color:white; }
    .btn-primary:hover { background:#1d4ed8; }
    .btn-secondary { background:white; color:#374151; border:1px solid #d1d5db; }
    .btn-secondary:hover { background:#f9fafb; }
    .btn-success { background:#059669; color:white; }
    .btn-danger { background:#dc2626; color:white; }
    .btn-sm { padding:5px 12px; font-size:0.8rem; }
    .form-label { display:block; font-size:0.8rem; font-weight:600; color:#374151; margin-bottom:4px; }
    .form-input { width:100%; padding:9px 12px; border:1px solid #d1d5db; border-radius:8px; font-size:0.875rem; outline:none; transition:border 0.2s; }
    .form-input:focus { border-color:var(--primary-light); box-shadow:0 0 0 3px rgba(37,99,235,0.1); }
    .table { width:100%; border-collapse:collapse; }
    .table th { background:#f8fafc; padding:10px 16px; font-size:0.75rem; font-weight:600; color:#6b7280; text-transform:uppercase; letter-spacing:0.5px; text-align:left; border-bottom:1px solid #e2e8f0; }
    .table td { padding:12px 16px; font-size:0.875rem; border-bottom:1px solid #f1f5f9; color:#374151; }
    .table tr:hover td { background:#f8fafc; }
    .progress-bar { background:#e2e8f0; border-radius:100px; overflow:hidden; }
    .progress-fill { height:100%; border-radius:100px; background:var(--primary-light); transition:width 0.5s; }
    .modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.5); z-index:200; display:flex; align-items:center; justify-content:center; padding:20px; }
    .modal { background:white; border-radius:16px; max-width:600px; width:100%; max-height:90vh; overflow-y:auto; box-shadow:0 20px 60px rgba(0,0,0,0.3); }
    .modal-header { padding:20px 24px; border-bottom:1px solid #e2e8f0; display:flex; align-items:center; justify-content:space-between; position:sticky; top:0; background:white; z-index:1; border-radius:16px 16px 0 0; }
    .modal-body { padding:24px; }
    .modal-footer { padding:16px 24px; border-top:1px solid #e2e8f0; display:flex; justify-content:flex-end; gap:12px; }
    .login-screen { min-height:100vh; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg,#1e3a5f 0%,#2563eb 100%); }
    .notif-dot { width:8px; height:8px; background:#ef4444; border-radius:50%; position:absolute; top:2px; right:2px; }
    .course-card { border-radius:12px; overflow:hidden; border:1px solid #e2e8f0; background:white; transition:box-shadow 0.2s,transform 0.2s; cursor:pointer; }
    .course-card:hover { box-shadow:0 8px 24px rgba(0,0,0,0.12); transform:translateY(-2px); }
    .course-thumb { height:160px; background:linear-gradient(135deg,#1e3a5f,#2563eb); position:relative; overflow:hidden; }
    .course-thumb img { width:100%; height:100%; object-fit:cover; }
    .tabs { display:flex; border-bottom:2px solid #e2e8f0; gap:0; }
    .tab { padding:10px 20px; font-size:0.875rem; font-weight:500; color:#6b7280; cursor:pointer; border-bottom:2px solid transparent; margin-bottom:-2px; transition:all 0.2s; }
    .tab.active { color:var(--primary-light); border-bottom-color:var(--primary-light); }
    .quiz-option { padding:12px 16px; border:2px solid #e2e8f0; border-radius:8px; cursor:pointer; transition:all 0.2s; margin-bottom:8px; }
    .quiz-option:hover { border-color:#93c5fd; background:#eff6ff; }
    .quiz-option.selected { border-color:var(--primary-light); background:#eff6ff; }
    .quiz-option.correct { border-color:#16a34a; background:#dcfce7; }
    .quiz-option.wrong { border-color:#dc2626; background:#fee2e2; }
    .loader { border:3px solid #f3f4f6; border-top-color:var(--primary-light); border-radius:50%; width:32px; height:32px; animation:spin 0.8s linear infinite; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @keyframes slideIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
    .hidden { display:none !important; }
    ::-webkit-scrollbar { width:6px; height:6px; }
    ::-webkit-scrollbar-track { background:#f1f5f9; }
    ::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:10px; }
    @media(max-width:768px){.sidebar{transform:translateX(-100%)}.sidebar.open{transform:translateX(0)}.main{margin-left:0}}
  </style>
</head>
<body>

<!-- LOGIN PAGE -->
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
        <input id="loginPassword" class="form-input" type="password" placeholder="Password" value="admin123">
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:11px;" onclick="doLogin()">
        <i class="fas fa-sign-in-alt"></i> Sign In
      </button>
      <div style="margin-top:20px;padding:16px;background:#f8fafc;border-radius:8px;font-size:0.78rem;color:#64748b;">
        <p style="margin:0 0 8px;font-weight:600;color:#334155;">Demo Credentials (click to fill):</p>
        <div style="display:grid;gap:4px;">
          <div onclick="fillCreds('admin@superior.edu.pk','admin123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background=''"><span style="font-weight:600;">Super Admin:</span> admin@superior.edu.pk</div>
          <div onclick="fillCreds('karachi@superior.edu.pk','city123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background=''"><span style="font-weight:600;">City Admin:</span> karachi@superior.edu.pk</div>
          <div onclick="fillCreds('campus@superior.edu.pk','campus123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background=''"><span style="font-weight:600;">Campus Admin:</span> campus@superior.edu.pk</div>
          <div onclick="fillCreds('faculty@superior.edu.pk','faculty123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background=''"><span style="font-weight:600;">Faculty:</span> faculty@superior.edu.pk</div>
          <div onclick="fillCreds('student@superior.edu.pk','student123')" style="cursor:pointer;padding:4px 8px;border-radius:4px;" onmouseover="this.style.background='#e2e8f0'" onmouseout="this.style.background=''"><span style="font-weight:600;">Student:</span> student@superior.edu.pk</div>
        </div>
      </div>
    </div>
  </div>
</div>

<!-- MAIN APP -->
<div id="app" class="hidden">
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

  <div class="main">
    <header class="topbar">
      <div style="display:flex;align-items:center;gap:16px;">
        <button onclick="toggleSidebar()" style="background:none;border:none;cursor:pointer;padding:6px;border-radius:8px;color:#6b7280;">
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
        <button onclick="doLogout()" class="btn btn-secondary btn-sm"><i class="fas fa-sign-out-alt"></i></button>
      </div>
    </header>
    <div class="page-content">
      <div id="pageContainer"></div>
    </div>
  </div>
</div>

<div id="modalContainer"></div>

<script src="/static/app.js"></script>
</body>
</html>`)
})

export default app
