const SUPABASE_URL = 'https://zvgocvikuydtrsorztkv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_xDigo1pgVAh3ZAcNgKieMA_slgiCWkb';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let trafficChartInstance = null;

// ==================== AUTH & SESSION BOOTSTRAP ====================
document.addEventListener('DOMContentLoaded', async () => {
    const { data: { session } } = await sb.auth.getSession();
    if (session) {
        showDashboard(session.user);
    }

    // Login Form
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('adminEmail').value.trim();
            const password = document.getElementById('adminPassword').value;
            const errBox = document.getElementById('loginError');
            const btn = document.getElementById('loginBtn');

            errBox.style.display = 'none';
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in...';

            const { data, error } = await sb.auth.signInWithPassword({ email, password });

            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-lock"></i> Sign In to Dashboard';

            if (error) {
                errBox.textContent = error.message;
                errBox.style.display = 'block';
                return;
            }

            showDashboard(data.user);
        });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await sb.auth.signOut();
            document.getElementById('adminShell').style.display = 'none';
            document.getElementById('loginScreen').style.display = 'flex';
        });
    }

    // Sidebar Navigation
    document.querySelectorAll('.nav-item[data-section]').forEach(btn => {
        btn.addEventListener('click', () => {
            switchSection(btn.getAttribute('data-section'));
            document.getElementById('sidebar')?.classList.remove('open');
        });
    });

    // Mobile Sidebar Toggle
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });
    }

    bindCrudForms();
});

function switchSection(sectionName) {
    document.querySelectorAll('.nav-item[data-section]').forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector(`.nav-item[data-section="${sectionName}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    const target = document.getElementById(`sec-${sectionName}`);
    if (target) target.classList.add('active');
}

async function showDashboard(user) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminShell').style.display = 'flex';
    const emailEl = document.getElementById('loggedAdminEmail');
    if (emailEl) emailEl.textContent = user.email;
    await loadAllDashboardData();
}

function setTextIfExists(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

// ==================== LOAD ALL DATA ====================
async function loadAllDashboardData() {
    try {
        const [enqRes, projRes, srvRes, cliRes, viewsRes, profRes] = await Promise.all([
            sb.from('enquiries').select('*').order('created_at', { ascending: false }),
            sb.from('projects').select('*').order('sort_order', { ascending: true }),
            sb.from('services').select('*').order('sort_order', { ascending: true }),
            sb.from('clients').select('*').order('created_at', { ascending: false }),
            sb.from('page_views').select('*').order('created_at', { ascending: false }),
            sb.from('profile_settings').select('*').eq('id', 1).maybeSingle()
        ]);

        if (viewsRes.error) {
            console.error('Error loading page_views:', viewsRes.error);
        }

        const enquiries = enqRes.data || [];
        const projects = projRes.data || [];
        const services = srvRes.data || [];
        const clients = cliRes.data || [];
        const views = viewsRes.data || [];
        const profile = profRes.data;

        // KPIs
        const activeClients = clients.filter(c => String(c.status || '').toLowerCase() === 'active').length;
        setTextIfExists('kpiVisitors', views.length);
        setTextIfExists('kpiEnquiries', enquiries.length);
        setTextIfExists('kpiProjects', projects.length);
        setTextIfExists('kpiClients', activeClients);

        setTextIfExists('heroVisits', views.length);
        setTextIfExists('heroEnquiries', enquiries.length);
        setTextIfExists('heroProjects', projects.length);
        setTextIfExists('heroClients', activeClients);

        const unreadCount = enquiries.filter(e => e.status === 'new').length;
        const badge = document.getElementById('unreadBadge');
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount;
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }

        renderEnquiries(enquiries);
        renderProjects(projects);
        renderServices(services);
        renderClients(clients);
        renderAnalytics(views);
        if (profile) fillProfileForm(profile);
    } catch (err) {
        console.error('Dashboard load failed:', err);
    }
}

// ==================== RENDERERS ====================
function renderEnquiries(list) {
    const recentBody = document.getElementById('recentEnquiriesBody');
    const allBody = document.getElementById('allEnquiriesBody');

    if (list.length === 0) {
        if (recentBody) recentBody.innerHTML = '<tr><td colspan="5" class="muted-center">No enquiries yet.</td></tr>';
        if (allBody) allBody.innerHTML = '<tr><td colspan="6" class="muted-center">No enquiries yet.</td></tr>';
        return;
    }

    if (recentBody) {
        recentBody.innerHTML = list.slice(0, 5).map(item => `
            <tr>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td>${escapeHtml(item.email)}</td>
                <td>${escapeHtml(item.subject)}</td>
                <td><span class="status-pill status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td>
                <td>${new Date(item.created_at).toLocaleDateString()}</td>
            </tr>
        `).join('');
    }

    if (allBody) {
        allBody.innerHTML = list.map(item => `
            <tr>
                <td><strong>${escapeHtml(item.name)}</strong><br><small>${new Date(item.created_at).toLocaleString()}</small></td>
                <td>${escapeHtml(item.email)}<br><small>${escapeHtml(item.phone || '')}</small></td>
                <td><strong>${escapeHtml(item.subject)}</strong><br><small>${escapeHtml(item.budget || '')} ${escapeHtml(item.timeline || '')}</small></td>
                <td>${escapeHtml(item.message)}</td>
                <td>
                    <select onchange="updateEnquiryStatus('${item.id}', this.value)">
                        <option value="new" ${item.status === 'new' ? 'selected' : ''}>New</option>
                        <option value="read" ${item.status === 'read' ? 'selected' : ''}>Read</option>
                        <option value="replied" ${item.status === 'replied' ? 'selected' : ''}>Replied</option>
                        <option value="archived" ${item.status === 'archived' ? 'selected' : ''}>Archived</option>
                    </select>
                </td>
                <td><button class="btn-danger-sm" onclick="deleteRow('enquiries', '${item.id}')">Delete</button></td>
            </tr>
        `).join('');
    }
}

function renderProjects(list) {
    const grid = document.getElementById('projectsAdminGrid');
    if (!grid) return;
    grid.innerHTML = list.map(p => `
        <div class="item-card">
            <div>
                <span class="status-pill status-active">${escapeHtml(p.category)}</span>
                <h4 style="margin:10px 0 6px;">${escapeHtml(p.title)}</h4>
                <p style="font-size:13px;color:#64748b;">${escapeHtml(p.description)}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
                ${p.live_url ? `<a href="${escapeHtml(p.live_url)}" target="_blank" class="btn-outline-sm">Visit</a>` : '<span></span>'}
                <button class="btn-danger-sm" onclick="deleteRow('projects', '${p.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

function renderServices(list) {
    const grid = document.getElementById('servicesAdminGrid');
    if (!grid) return;
    grid.innerHTML = list.map(s => `
        <div class="item-card">
            <div>
                <h4><i class="${escapeHtml(s.icon_class || 'fas fa-code')}"></i> ${escapeHtml(s.title)}</h4>
                <p style="font-weight:700;color:#4f46e5;margin:6px 0;">${escapeHtml(s.starting_price || '')}</p>
                <p style="font-size:13px;color:#64748b;">${escapeHtml(s.description)}</p>
            </div>
            <button class="btn-danger-sm" onclick="deleteRow('services', '${s.id}')">Remove</button>
        </div>
    `).join('');
}

function renderClients(list) {
    const body = document.getElementById('clientsBody');
    if (!body) return;
    if (list.length === 0) {
        body.innerHTML = '<tr><td colspan="5" class="muted-center">No client records added yet.</td></tr>';
        return;
    }
    body.innerHTML = list.map(c => `
        <tr>
            <td><strong>${escapeHtml(c.name)}</strong></td>
            <td>${escapeHtml(c.email || '')}<br><small>${escapeHtml(c.phone || '')}</small></td>
            <td>${escapeHtml(c.project_name || '')}</td>
            <td><span class="status-pill status-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span></td>
            <td><button class="btn-danger-sm" onclick="deleteRow('clients', '${c.id}')">Delete</button></td>
        </tr>
    `).join('');
}

function toLocalDateKey(dateInput) {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function renderAnalytics(views) {
    const days = [];
    const counts = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const key = toLocalDateKey(d);
        days.push(d.toLocaleDateString(undefined, { weekday: 'short' }));
        counts.push(views.filter(v => v.created_at && toLocalDateKey(v.created_at) === key).length);
    }

    const ctx = document.getElementById('trafficChart');
    if (ctx && window.Chart) {
        if (trafficChartInstance) trafficChartInstance.destroy();
        trafficChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: days,
                datasets: [{
                    label: 'Page Views',
                    data: counts,
                    backgroundColor: '#6366f1',
                    borderRadius: 6
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }

    const pathCounts = {};
    views.forEach(v => {
        const path = v.page_path || '/';
        pathCounts[path] = (pathCounts[path] || 0) + 1;
    });
    const topList = document.getElementById('topPagesList');
    if (topList) {
        const entries = Object.entries(pathCounts).sort((a, b) => b[1] - a[1]);
        topList.innerHTML = entries.length
            ? entries.map(([path, cnt]) => `<p style="padding:8px 0;border-bottom:1px solid #e2e8f0;"><strong>${escapeHtml(path)}</strong> — ${cnt} views</p>`).join('')
            : '<p class="muted-center">No page views recorded yet.</p>';
    }
}

function fillProfileForm(p) {
    document.getElementById('profName').value = p.full_name || '';
    document.getElementById('profEmail').value = p.email || '';
    document.getElementById('profHeadline').value = p.headline || '';
    document.getElementById('profBio').value = p.bio || '';
    document.getElementById('statProjects').value = p.stat_projects || '';
    document.getElementById('statSatisfaction').value = p.stat_satisfaction || '';
    document.getElementById('statExperience').value = p.stat_experience || '';
    document.getElementById('statCgpa').value = p.stat_cgpa || '';
    document.getElementById('setAdminTitle').value = p.admin_title || 'AYOMIDE ADMIN';
    setTextIfExists('sidebarBrandName', p.admin_title || 'AYOMIDE ADMIN');
}

// ==================== CRUD ACTIONS ====================
function bindCrudForms() {
    document.getElementById('projectForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const tech = document.getElementById('projTech').value.split(',').map(s => s.trim()).filter(Boolean);
        const { error } = await sb.from('projects').insert({
            title: document.getElementById('projTitle').value.trim(),
            category: document.getElementById('projCategory').value,
            tech_stack: tech,
            live_url: document.getElementById('projUrl').value.trim(),
            description: document.getElementById('projDesc').value.trim()
        });
        if (!error) { e.target.reset(); showToast('Project added!'); loadAllDashboardData(); }
    });

    document.getElementById('serviceForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const { error } = await sb.from('services').insert({
            title: document.getElementById('srvTitle').value.trim(),
            starting_price: document.getElementById('srvPrice').value.trim(),
            icon_class: document.getElementById('srvIcon').value.trim(),
            description: document.getElementById('srvDesc').value.trim()
        });
        if (!error) { e.target.reset(); showToast('Service added!'); loadAllDashboardData(); }
    });

    document.getElementById('clientForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const { error } = await sb.from('clients').insert({
            name: document.getElementById('cliName').value.trim(),
            email: document.getElementById('cliEmail').value.trim(),
            phone: document.getElementById('cliPhone').value.trim(),
            project_name: document.getElementById('cliProject').value.trim(),
            status: document.getElementById('cliStatus').value
        });
        if (!error) { e.target.reset(); showToast('Client saved!'); loadAllDashboardData(); }
    });

    document.getElementById('profileForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const { error } = await sb.from('profile_settings').update({
            full_name: document.getElementById('profName').value.trim(),
            email: document.getElementById('profEmail').value.trim(),
            headline: document.getElementById('profHeadline').value.trim(),
            bio: document.getElementById('profBio').value.trim(),
            stat_projects: document.getElementById('statProjects').value.trim(),
            stat_satisfaction: document.getElementById('statSatisfaction').value.trim(),
            stat_experience: document.getElementById('statExperience').value.trim(),
            stat_cgpa: document.getElementById('statCgpa').value.trim(),
            updated_at: new Date().toISOString()
        }).eq('id', 1);
        if (!error) showToast('Profile updated!');
    });

    document.getElementById('settingsForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('setAdminTitle').value.trim() || 'AYOMIDE ADMIN';
        const { error } = await sb.from('profile_settings').update({ admin_title: title }).eq('id', 1);
        if (!error) {
            setTextIfExists('sidebarBrandName', title);
            showToast('Settings saved!');
        }
    });
}

async function updateEnquiryStatus(id, status) {
    await sb.from('enquiries').update({ status }).eq('id', id);
    showToast('Status updated');
    loadAllDashboardData();
}

async function deleteRow(table, id) {
    if (!confirm('Delete this record?')) return;
    await sb.from(table).delete().eq('id', id);
    showToast('Deleted');
    loadAllDashboardData();
}

function showToast(msg) {
    const t = document.getElementById('adminToast');
    if (!t) return;
    t.textContent = msg;
    t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 2800);
}

function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
