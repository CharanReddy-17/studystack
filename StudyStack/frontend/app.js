/* ═══════════════════════════════════════════════════════════
   StudyStack — Frontend App Logic
═══════════════════════════════════════════════════════════ */

const API = '/api';

// ═══════════════ STATE ═══════════════
const state = {
  token: localStorage.getItem('ss_token') || null,
  user:  JSON.parse(localStorage.getItem('ss_user') || 'null'),
  currentView: 'home',
  courses: [],
  enrollments: [],
  currentPage: 1,
  totalPages: 1,
  activeFilter: '',
  searchQuery: ''
};

// ═══════════════ UTILS ═══════════════
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html='') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

function toast(msg, type = 'default') {
  const t = $('toast');
  t.textContent = msg;
  t.className = `toast show${type !== 'default' ? ' ' + type : ''}`;
  setTimeout(() => { t.className = 'toast'; }, 3200);
}

async function api(method, path, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (state.token) opts.headers['Authorization'] = `Bearer ${state.token}`;
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${API}${path}`, opts);
  const data = await res.json();
  if (!res.ok) throw Object.assign(new Error(data.error || data.errors?.[0] || 'Request failed'), { status: res.status, data });
  return data;
}

function setLoading(btnId, loading, text = '') {
  const btn = $(btnId);
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = loading ? '...' : text;
}

// ═══════════════ CATEGORY → EMOJI + GRADIENT ═══════════════
const catMeta = {
  'Web Development':    { emoji: '🌐', gradient: 'linear-gradient(135deg,#6c63ff,#8b85ff)' },
  'Data Science':       { emoji: '📊', gradient: 'linear-gradient(135deg,#00d4ff,#0076ff)' },
  'Mobile Development': { emoji: '📱', gradient: 'linear-gradient(135deg,#ff6b6b,#ee5a24)' },
  'DevOps':             { emoji: '⚙️',  gradient: 'linear-gradient(135deg,#f59e0b,#d97706)' },
  'AI/ML':              { emoji: '🤖', gradient: 'linear-gradient(135deg,#a855f7,#9333ea)' },
  'Cybersecurity':      { emoji: '🔒', gradient: 'linear-gradient(135deg,#22c55e,#16a34a)' },
  'Database':           { emoji: '🗄️', gradient: 'linear-gradient(135deg,#64748b,#475569)' },
  'Other':              { emoji: '✨', gradient: 'linear-gradient(135deg,#ec4899,#db2777)' }
};

function getCatMeta(cat) {
  return catMeta[cat] || { emoji: '📖', gradient: 'linear-gradient(135deg,#6c63ff,#8b85ff)' };
}

// ═══════════════ AUTH ═══════════════
function saveAuth(token, user) {
  state.token = token;
  state.user  = user;
  localStorage.setItem('ss_token', token);
  localStorage.setItem('ss_user', JSON.stringify(user));
}

function clearAuth() {
  state.token = null;
  state.user  = null;
  localStorage.removeItem('ss_token');
  localStorage.removeItem('ss_user');
}

function updateNavForAuth() {
  const authed = !!state.user;
  $('navAuth').style.display  = authed ? 'none' : 'flex';
  $('navUser').style.display  = authed ? 'flex' : 'none';
  $('navDashboard').style.display = authed ? '' : 'none';

  if (state.user) {
    $('userGreeting').textContent = `Hi, ${state.user.name.split(' ')[0]}`;
    const badge = $('userBadge');
    badge.textContent = state.user.role;
    badge.className = `user-badge ${state.user.role}`;
  }
}

// ═══════════════ VIEWS ═══════════════
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  $(`view${name.charAt(0).toUpperCase() + name.slice(1)}`).classList.add('active');
  const navEl = $(`nav${name.charAt(0).toUpperCase() + name.slice(1)}`);
  if (navEl) navEl.classList.add('active');
  state.currentView = name;
  window.scrollTo(0, 0);
}

// ═══════════════ COURSE CARD BUILDER ═══════════════
function buildCourseCard(course, opts = {}) {
  const { emoji, gradient } = getCatMeta(course.category);
  const priceLabel = course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`;
  const isFree = course.price === 0;

  const card = el('div', `course-card${opts.enrolled ? ' enrolled' : ''}`);
  card.dataset.id = course._id;

  let progressHTML = '';
  if (opts.enrolled && opts.progress !== undefined) {
    progressHTML = `
      <div class="progress-wrap">
        <div class="progress-label">
          <span>Progress</span><span>${opts.progress}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${opts.progress}%"></div>
        </div>
      </div>`;
  }

  let actionHTML = '';
  if (opts.enrolled) {
    actionHTML = `
      <button class="btn btn-danger btn-sm" data-action="unenroll" data-id="${course._id}" style="font-size:0.75rem;padding:0.35rem 0.8rem">Unenroll</button>`;
  } else if (state.user) {
    actionHTML = `<button class="btn btn-primary" data-action="enroll" data-id="${course._id}" style="font-size:0.8rem;padding:0.4rem 1rem">Enroll</button>`;
  } else {
    actionHTML = `<button class="btn btn-ghost" data-action="login-enroll" style="font-size:0.8rem;padding:0.4rem 1rem">Login to Enroll</button>`;
  }

  card.innerHTML = `
    <div class="card-thumb" style="background:${gradient}">
      ${opts.enrolled ? '<span class="enrolled-badge">✓ Enrolled</span>' : ''}
      ${emoji}
    </div>
    <div class="card-body">
      <span class="card-category">${course.category}</span>
      <div class="card-title">${course.title}</div>
      <div class="card-instructor">by ${course.instructor}</div>
      <div class="card-meta">
        <span>📅 ${course.duration || 'Self-paced'}</span>
        <span>·</span>
        <span><span class="card-level level-${course.level}">${course.level}</span></span>
      </div>
      ${progressHTML}
      <div class="card-footer">
        <div class="card-price ${isFree ? 'free' : ''}">${priceLabel}</div>
        <div style="display:flex;gap:0.5rem;align-items:center">
          ${actionHTML}
        </div>
      </div>
    </div>`;

  // click on card → detail modal
  card.addEventListener('click', (e) => {
    if (e.target.closest('[data-action]')) return;
    openCourseDetail(course, opts.enrolled);
  });

  // action buttons
  card.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.dataset.action;
      if (action === 'enroll') handleEnroll(course._id);
      if (action === 'unenroll') handleUnenroll(course._id);
      if (action === 'login-enroll') openModal('authModal');
    });
  });

  return card;
}

// ═══════════════ COURSE DETAIL MODAL ═══════════════
function openCourseDetail(course, enrolled = false) {
  const { emoji, gradient } = getCatMeta(course.category);
  const priceLabel = course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`;

  let actionHTML = '';
  if (enrolled) {
    actionHTML = `<button class="btn btn-danger" id="detailUnenroll" data-id="${course._id}">Unenroll</button>`;
  } else if (state.user) {
    actionHTML = `<button class="btn btn-success" id="detailEnroll" data-id="${course._id}">Enroll Now — ${priceLabel}</button>`;
  } else {
    actionHTML = `<button class="btn btn-primary" id="detailLogin">Login to Enroll</button>`;
  }

  $('courseDetailContent').innerHTML = `
    <div class="detail-thumb" style="background:${gradient}">${emoji}</div>
    <div class="card-category">${course.category}</div>
    <h2 class="detail-title">${course.title}</h2>
    <p class="detail-desc">${course.description || 'No description provided.'}</p>
    <div class="detail-meta">
      <span class="meta-pill">👨‍🏫 ${course.instructor}</span>
      <span class="meta-pill">📅 ${course.duration || 'Self-paced'}</span>
      <span class="meta-pill">🎯 ${course.level}</span>
      <span class="meta-pill">📂 ${course.category}</span>
    </div>
    <div class="detail-price">${priceLabel}</div>
    <div style="display:flex;gap:1rem;flex-wrap:wrap">
      ${actionHTML}
      <button class="btn btn-ghost" id="detailClose">Close</button>
    </div>`;

  openModal('courseModal');

  const enroll = $('detailEnroll');
  if (enroll) enroll.addEventListener('click', () => { handleEnroll(course._id); closeModal('courseModal'); });
  const unenr = $('detailUnenroll');
  if (unenr) unenr.addEventListener('click', () => { handleUnenroll(course._id); closeModal('courseModal'); });
  const login = $('detailLogin');
  if (login) login.addEventListener('click', () => { closeModal('courseModal'); openModal('authModal'); });
  $('detailClose').addEventListener('click', () => closeModal('courseModal'));
}

// ═══════════════ COURSES FETCH ═══════════════
async function fetchCourses(page = 1) {
  const grid = $('coursesGrid');
  grid.innerHTML = '<div class="skeleton-card"></div>'.repeat(6);

  const params = new URLSearchParams({ page, limit: 9 });
  if (state.activeFilter) params.set('category', state.activeFilter);
  if (state.searchQuery)  params.set('search', state.searchQuery);

  try {
    const data = await api('GET', `/courses?${params}`);
    state.courses = data.courses;
    state.currentPage = data.pagination.page;
    state.totalPages  = data.pagination.totalPages;

    renderCourses(grid, data.courses);
    renderPagination();
    $('statCourses').textContent = data.pagination.total + '+';
  } catch (err) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-secondary);padding:3rem">
      Failed to load courses. Please check your connection.
    </div>`;
  }
}

function renderCourses(grid, courses) {
  grid.innerHTML = '';
  if (!courses.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--text-secondary)">
      <div style="font-size:3rem;margin-bottom:1rem">🔍</div>
      <h3>No courses found</h3>
      <p>Try a different search or category</p>
    </div>`;
    return;
  }
  const enrolledIds = state.enrollments.map(e => e.course?._id || e.course);
  courses.forEach(c => {
    const isEnrolled = enrolledIds.includes(c._id);
    grid.appendChild(buildCourseCard(c, { enrolled: isEnrolled }));
  });
}

async function fetchFeatured() {
  try {
    const data = await api('GET', '/courses?limit=3');
    const grid = $('featuredGrid');
    grid.innerHTML = '';
    const enrolledIds = state.enrollments.map(e => e.course?._id || e.course);
    (data.courses || []).forEach(c => {
      const isEnrolled = enrolledIds.includes(c._id);
      grid.appendChild(buildCourseCard(c, { enrolled: isEnrolled }));
    });
    $('statCourses').textContent = (data.pagination?.total || 0) + '+';
  } catch {
    $('featuredGrid').innerHTML = '<p style="color:var(--text-secondary);grid-column:1/-1;text-align:center">Could not load courses.</p>';
  }
}

function renderPagination() {
  const wrap = $('pagination');
  wrap.innerHTML = '';
  if (state.totalPages <= 1) return;
  for (let i = 1; i <= state.totalPages; i++) {
    const btn = el('button', `page-btn${i === state.currentPage ? ' active' : ''}`, String(i));
    btn.addEventListener('click', () => fetchCourses(i));
    wrap.appendChild(btn);
  }
}

// ═══════════════ ENROLLMENT ═══════════════
async function loadMyEnrollments() {
  if (!state.user) return;
  try {
    const data = await api('GET', '/enrollments/my');
    state.enrollments = data.enrollments || [];
  } catch { state.enrollments = []; }
}

async function handleEnroll(courseId) {
  if (!state.user) { openModal('authModal'); return; }
  try {
    await api('POST', '/enrollments', { courseId });
    toast('🎉 Enrolled successfully!', 'success');
    await loadMyEnrollments();
    refreshCurrentView();
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function handleUnenroll(courseId) {
  if (!confirm('Are you sure you want to unenroll from this course?')) return;
  try {
    await api('DELETE', `/enrollments/${courseId}`);
    toast('Unenrolled successfully', 'default');
    await loadMyEnrollments();
    refreshCurrentView();
  } catch (err) {
    toast(err.message, 'error');
  }
}

function refreshCurrentView() {
  if (state.currentView === 'home')      fetchFeatured();
  if (state.currentView === 'courses')   fetchCourses(state.currentPage);
  if (state.currentView === 'dashboard') renderDashboard();
}

// ═══════════════ DASHBOARD ═══════════════
async function renderDashboard() {
  await loadMyEnrollments();
  const isInstructor = state.user?.role === 'instructor';

  $('studentDash').style.display    = isInstructor ? 'none' : '';
  $('instructorDash').style.display = isInstructor ? '' : 'none';
  $('dashTitle').textContent    = isInstructor ? 'Instructor Dashboard' : 'My Learning';
  $('dashSubtitle').textContent = isInstructor ? 'Manage your courses and track student enrollments' : 'Track your progress and continue learning';

  if (isInstructor) {
    renderInstructorDash();
  } else {
    renderStudentDash();
  }
}

async function renderStudentDash() {
  const enrolls = state.enrollments;
  const completed = enrolls.filter(e => e.progress === 100).length;
  const avgProgress = enrolls.length
    ? Math.round(enrolls.reduce((a, e) => a + e.progress, 0) / enrolls.length)
    : 0;

  $('dashStats').innerHTML = `
    <div class="dash-card"><div class="icon">📚</div><div class="number">${enrolls.length}</div><div class="label">Enrolled Courses</div></div>
    <div class="dash-card"><div class="icon">✅</div><div class="number">${completed}</div><div class="label">Completed</div></div>
    <div class="dash-card"><div class="icon">📈</div><div class="number">${avgProgress}%</div><div class="label">Avg. Progress</div></div>
  `;

  const grid = $('enrolledGrid');
  const empty = $('emptyEnroll');

  if (!enrolls.length) {
    grid.style.display = 'none';
    empty.style.display = '';
    return;
  }

  grid.style.display = '';
  empty.style.display = 'none';
  grid.innerHTML = '';

  enrolls.forEach(enroll => {
    const course = enroll.course;
    if (!course) return;
    const card = buildCourseCard(course, { enrolled: true, progress: enroll.progress });

    // Add progress update button
    const body = card.querySelector('.card-body');
    const updateBtn = el('button', 'btn btn-ghost', '⬆ Update Progress');
    updateBtn.style.cssText = 'font-size:0.78rem;padding:0.3rem 0.8rem;margin-top:0.5rem;width:100%';
    updateBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pct = prompt(`Set progress for "${course.title}" (0-100):`, enroll.progress);
      if (pct === null) return;
      const val = Number(pct);
      if (isNaN(val) || val < 0 || val > 100) { toast('Enter a valid number 0-100', 'error'); return; }
      api('PATCH', `/enrollments/${course._id}/progress`, { progress: val })
        .then(() => { toast('Progress updated!', 'success'); renderDashboard(); })
        .catch(err => toast(err.message, 'error'));
    });
    body.appendChild(updateBtn);
    grid.appendChild(card);
  });
}

async function renderInstructorDash() {
  try {
    const data = await api('GET', '/courses?limit=50');
    const myCourses = data.courses;
    const totalCourses = myCourses.length;

    $('instructorStats').innerHTML = `
      <div class="dash-card"><div class="icon">📖</div><div class="number">${totalCourses}</div><div class="label">Courses Created</div></div>
      <div class="dash-card"><div class="icon">🎓</div><div class="number">—</div><div class="label">Total Students</div></div>
      <div class="dash-card"><div class="icon">⭐</div><div class="number">4.8</div><div class="label">Avg. Rating</div></div>
    `;

    const list = $('instructorCoursesList');
    list.innerHTML = '';

    if (!myCourses.length) {
      list.innerHTML = `<div class="empty-state">
        <div class="empty-icon">📝</div>
        <h3>No courses yet</h3>
        <p>You haven't published any courses.</p>
      </div>`;
      return;
    }

    myCourses.forEach(course => {
      const { emoji } = getCatMeta(course.category);
      const row = el('div', 'instructor-course');
      row.innerHTML = `
        <span style="font-size:2rem">${emoji}</span>
        <div class="ic-info">
          <div class="ic-title">${course.title}</div>
          <div class="ic-meta">${course.category} · ${course.level} · ₹${course.price}</div>
        </div>
        <span class="ic-badge">View Students</span>`;

      row.querySelector('.ic-badge').addEventListener('click', () => viewCourseStudents(course));
      list.appendChild(row);
    });
  } catch {
    $('instructorCoursesList').innerHTML = `<p style="color:var(--text-secondary)">Failed to load courses.</p>`;
  }
}

async function viewCourseStudents(course) {
  try {
    const data = await api('GET', `/enrollments/course/${course._id}`);
    const enrolls = data.enrollments || [];
    const lines = enrolls.length
      ? enrolls.map(e => `• ${e.student?.name || 'Unknown'} (${e.student?.email || ''})`).join('\n')
      : 'No students enrolled yet.';
    alert(`Students enrolled in "${course.title}" (${enrolls.length}):\n\n${lines}`);
  } catch (err) {
    toast(err.message, 'error');
  }
}

// ═══════════════ MODALS ═══════════════
function openModal(id)  { $(id).classList.add('open'); document.body.style.overflow = 'hidden'; }
function closeModal(id) { $(id).classList.remove('open'); document.body.style.overflow = ''; }

function showLoginForm() {
  $('loginForm').style.display = '';
  $('registerForm').style.display = 'none';
}
function showRegisterForm() {
  $('loginForm').style.display = 'none';
  $('registerForm').style.display = '';
}

// ═══════════════ FORM HANDLERS ═══════════════
$('formLogin').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = $('loginError');
  errEl.classList.remove('show');
  setLoading('loginSubmit', true, 'Sign In');

  try {
    const data = await api('POST', '/auth/login', {
      email:    $('loginEmail').value.trim(),
      password: $('loginPassword').value
    });
    saveAuth(data.token, data.user);
    updateNavForAuth();
    await loadMyEnrollments();
    closeModal('authModal');
    toast(`Welcome back, ${data.user.name.split(' ')[0]}! 👋`, 'success');
    refreshCurrentView();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.classList.add('show');
  } finally {
    setLoading('loginSubmit', false, 'Sign In');
  }
});

$('formRegister').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = $('registerError');
  errEl.classList.remove('show');
  setLoading('registerSubmit', true, 'Create Account');

  try {
    const data = await api('POST', '/auth/register', {
      name:     $('regName').value.trim(),
      email:    $('regEmail').value.trim(),
      password: $('regPassword').value,
      role:     $('regRole').value
    });
    saveAuth(data.token, data.user);
    updateNavForAuth();
    await loadMyEnrollments();
    closeModal('authModal');
    toast(`Welcome to StudyStack, ${data.user.name.split(' ')[0]}! 🎉`, 'success');
    showView('home');
  } catch (err) {
    const msg = err.data?.errors ? err.data.errors.join(' · ') : err.message;
    errEl.textContent = msg;
    errEl.classList.add('show');
  } finally {
    setLoading('registerSubmit', false, 'Create Account');
  }
});

// ═══════════════ EVENT BINDINGS ═══════════════
// Navbar
$('navHome').addEventListener('click',      (e) => { e.preventDefault(); showView('home'); });
$('navCourses').addEventListener('click',   (e) => { e.preventDefault(); showView('courses'); fetchCourses(); });
$('navDashboard').addEventListener('click', (e) => { e.preventDefault(); showView('dashboard'); renderDashboard(); });
$('nav-brand')?.addEventListener('click',  () => showView('home'));
document.querySelector('.nav-brand').addEventListener('click', () => showView('home'));

// Auth buttons
$('btnLogin').addEventListener('click',    () => { showLoginForm(); openModal('authModal'); });
$('btnRegister').addEventListener('click', () => { showRegisterForm(); openModal('authModal'); });
$('btnLogout').addEventListener('click',   () => {
  clearAuth();
  state.enrollments = [];
  updateNavForAuth();
  showView('home');
  fetchFeatured();
  toast('Signed out successfully');
});

// Modal toggles
$('modalClose').addEventListener('click',       () => closeModal('authModal'));
$('courseModalClose').addEventListener('click', () => closeModal('courseModal'));
$('switchToRegister').addEventListener('click', (e) => { e.preventDefault(); showRegisterForm(); });
$('switchToLogin').addEventListener('click',    (e) => { e.preventDefault(); showLoginForm(); });

// Close on overlay click
$('authModal').addEventListener('click',   (e) => { if (e.target === $('authModal'))   closeModal('authModal'); });
$('courseModal').addEventListener('click', (e) => { if (e.target === $('courseModal')) closeModal('courseModal'); });

// Hero buttons
$('heroBrowse').addEventListener('click', () => { showView('courses'); fetchCourses(); });
$('heroStart').addEventListener('click',  () => {
  if (state.user) { showView('courses'); fetchCourses(); }
  else { showRegisterForm(); openModal('authModal'); }
});
$('viewAllBtn').addEventListener('click', () => { showView('courses'); fetchCourses(); });
$('browseCourseBtn')?.addEventListener('click', () => { showView('courses'); fetchCourses(); });

// Category cards (home)
document.querySelectorAll('.category-card').forEach(card => {
  card.addEventListener('click', () => {
    state.activeFilter = card.dataset.cat || '';
    state.searchQuery  = '';
    showView('courses');
    fetchCourses(1);
  });
});

// Filter chips (courses view)
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.activeFilter = chip.dataset.filter || '';
    fetchCourses(1);
  });
});

// Search
$('searchBtn').addEventListener('click', () => {
  state.searchQuery = $('searchInput').value.trim();
  fetchCourses(1);
});
$('searchInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { state.searchQuery = e.target.value.trim(); fetchCourses(1); }
});

// Dashboard empty state button (may not be in DOM yet)
document.addEventListener('click', (e) => {
  if (e.target && e.target.id === 'browseCourseBtn') {
    showView('courses');
    fetchCourses();
  }
});

// ═══════════════ INIT ═══════════════
async function init() {
  updateNavForAuth();
  if (state.user) await loadMyEnrollments();
  fetchFeatured();
  showView('home');
}

init();
