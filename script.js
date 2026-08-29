
const dashboardState = {
    currentView: 'dashboard',
    userProfile: {
        name: 'Nawsin Tabassum'
    },
    
    kpiStats: {
        successRuns: 129,
        failedRuns: 6,
        avgTime: '3.8s',
        taskProgress: 72
    },

    chartData: [
        { day: 'Mon', success: 35, failed: 2 },
        { day: 'Tue', success: 42, failed: 1 },
        { day: 'Wed', success: 28, failed: 4 },
        { day: 'Thu', success: 50, failed: 0 },
        { day: 'Fri', success: 38, failed: 3 },
        { day: 'Sat', success: 15, failed: 1 },
        { day: 'Sun', success: 20, failed: 0 }
    ],

    tableList: [
        { id: 1, action: 'Backup Files', when: 'Yesterday', status: 'Failed' },
        { id: 2, action: 'Send Invoice Reminder', when: 'Yesterday', status: 'Failed' },
        { id: 3, action: 'Send Welcome Email', when: 'Today', status: 'Success' },
        { id: 4, action: 'Archive Old Logs', when: 'Today', status: 'Success' }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
});

function initDashboard() {
    renderDashboardView();
    attachGlobalEventListeners();
}

function renderDashboardView() {
    recalculateKPIs();
    renderKPIs();
    renderBarChart();
    renderTable();
}

function recalculateKPIs() {
    const successCount = dashboardState.tableList.filter(item => item.status === 'Success').length;
    const failedCount = dashboardState.tableList.filter(item => item.status === 'Failed').length;
    const total = dashboardState.tableList.length;

    dashboardState.kpiStats.successRuns = 125 + successCount;
    dashboardState.kpiStats.failedRuns = failedCount;
    dashboardState.kpiStats.taskProgress = total > 0 ? Math.round((successCount / total) * 100) : 0;
}

function renderKPIs() {
    const container = document.getElementById('kpiContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="kpi-card">
            <span class="kpi-title">Success Runs</span>
            <span class="kpi-value">${dashboardState.kpiStats.successRuns}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-title">Failed Runs</span>
            <span class="kpi-value">${dashboardState.kpiStats.failedRuns}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-title">Avg. Time</span>
            <span class="kpi-value">${dashboardState.kpiStats.avgTime}</span>
        </div>
        <div class="kpi-card">
            <span class="kpi-title">Task Progress</span>
            <span class="kpi-value">${dashboardState.kpiStats.taskProgress}%</span>
        </div>
    `;
}

function renderBarChart() {
    const chartContainer = document.getElementById('barChart');
    if (!chartContainer) return;

    const maxVal = 60;
    chartContainer.innerHTML = dashboardState.chartData.map(data => {
        const successHeight = (data.success / maxVal) * 100;
        const failedHeight = (data.failed / maxVal) * 100;

        return `
            <div class="chart-col">
                <div class="bars-group">
                    <div class="bar success" style="height: ${successHeight}%;"></div>
                    <div class="bar failed" style="height: ${failedHeight}%;"></div>
                </div>
                <span style="font-size:12px; margin-top:5px;">${data.day}</span>
            </div>
        `;
    }).join('');
}

function renderTable(filterText = '') {
    const tbody = document.getElementById('tableBody');
    if (!tbody) return;

    const filtered = dashboardState.tableList.filter(item => 
        item.action.toLowerCase().includes(filterText.toLowerCase()) ||
        item.status.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:20px;">No items found</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(row => `
        <tr>
            <td><strong>${row.action}</strong></td>
            <td>${row.when}</td>
            <td><span class="status-badge ${row.status.toLowerCase()}">${row.status}</span></td>
            <td>
                <button onclick="deleteTask(${row.id})" style="background:#ef4444; color:#fff; border:none; padding:4px 8px; border-radius:4px; cursor:pointer;">Delete</button>
            </td>
        </tr>
    `).join('');
}

window.deleteTask = function(id) {
    const index = dashboardState.tableList.findIndex(item => item.id === id);
    if (index !== -1) {
        dashboardState.tableList.splice(index, 1);
        renderDashboardView();
        showAlertModal('Task Removed', 'Task deleted successfully.');
    }
};

function updateProfileName(newName) {
    dashboardState.userProfile.name = newName;
    const nameText = document.getElementById('profileNameText');
    if (nameText) {
        nameText.innerText = newName;
    }
}

function switchPageView(pageName) {
    dashboardState.currentView = pageName;
    const pageTitle = document.getElementById('pageTitle');
    const viewContainer = document.getElementById('viewContainer');

    if (pageTitle) {
        pageTitle.innerText = pageName.charAt(0).toUpperCase() + pageName.slice(1);
    }

    if (pageName === 'dashboard') {
        viewContainer.innerHTML = `
            <div class="dashboard-grid">
                <div class="kpi-container" id="kpiContainer"></div>
                <div class="card chart-card">
                    <h3>Weekly Performance</h3>
                    <div class="bar-chart" id="barChart"></div>
                </div>
                <div class="card table-card">
                    <h3>Automation Tasks</h3>
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Action Name</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="tableBody"></tbody>
                    </table>
                </div>
            </div>
        `;
        renderDashboardView();
    } else if (pageName === 'schedule') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>Upcoming Schedule</h3>
                <p style="margin-top:10px; color:var(--text-muted);">Manage your upcoming dynamic tasks.</p>
            </div>
        `;
    } else if (pageName === 'project') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>Active Projects</h3>
                <p style="margin-top:10px; color:var(--text-muted);">TaskFlow Admin Panel (Progress: 85%)</p>
            </div>
        `;
    } else if (pageName === 'documents') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>Documents</h3>
                <p style="margin-top:10px; color:var(--text-muted);">📄 API_Integration_Guide.pdf</p>
            </div>
        `;
    } else if (pageName === 'mytask') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>My Assigned Tasks</h3>
                <p style="margin-top:10px; color:var(--text-muted);">No pending tasks assigned.</p>
            </div>
        `;
    } else if (pageName === 'settings') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>Settings</h3>
                <div style="margin-top:15px;">
                    <label style="display:block; margin-bottom:5px;">Change Display Name:</label>
                    <input type="text" id="settingsNameInput" value="${dashboardState.userProfile.name}" style="padding:8px; border:1px solid #ccc; border-radius:6px; width:250px;">
                    <button id="btnSaveSettings" class="btn-primary" style="margin-left:8px;">Save</button>
                </div>
            </div>
        `;
        document.getElementById('btnSaveSettings').addEventListener('click', () => {
            const val = document.getElementById('settingsNameInput').value;
            if (val) {
                updateProfileName(val);
                showAlertModal('Settings Updated', 'Name saved successfully.');
            }
        });
    } else if (pageName === 'helpcenter') {
        viewContainer.innerHTML = `
            <div class="card">
                <h3>Help Center</h3>
                <p style="margin-top:10px;">Email Support: support@taskflow.com</p>
            </div>
        `;
    }
}
function attachGlobalEventListeners() {
    // 1. Sidebar Nav Switching
    document.querySelectorAll('.nav-item[data-view]').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            
            const targetView = item.getAttribute('data-view');
            switchPageView(targetView);
        });
    });

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to log out?')) {
                alert('Logged out!');
            }
        });
    }

    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            if (dashboardState.currentView === 'dashboard') {
                renderTable(e.target.value);
            }
        });
    }

    const profileBtn = document.getElementById('profileDropdownBtn');
    const modalEditProfile = document.getElementById('modalEditProfile');

    if (profileBtn && modalEditProfile) {
        profileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('profileNameInput').value = dashboardState.userProfile.name;
            modalEditProfile.classList.add('active');
        });
    }


    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const updatedName = document.getElementById('profileNameInput').value.trim();
            if (updatedName) {
                updateProfileName(updatedName);
                modalEditProfile.classList.remove('active');
                showAlertModal('Profile Updated', `Name changed to "${updatedName}"`);
            }
        });
    }

    const btnNewAutomation = document.getElementById('btnNewAutomation');
    const modalNewAutomation = document.getElementById('modalNewAutomation');
    
    if (btnNewAutomation && modalNewAutomation) {
        btnNewAutomation.addEventListener('click', (e) => {
            e.preventDefault();
            modalNewAutomation.classList.add('active');
        });
    }

    const automationForm = document.getElementById('automationForm');
    if (automationForm) {
        automationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = document.getElementById('autoName');
            const taskName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : 'New Task';

            dashboardState.tableList.unshift({
                id: Date.now(),
                action: taskName,
                when: 'Just now',
                status: 'Success'
            });

            if (dashboardState.currentView === 'dashboard') {
                renderDashboardView();
            }

            automationForm.reset();
            if (modalNewAutomation) modalNewAutomation.classList.remove('active');
            showAlertModal('Task Added', `Successfully added: "${taskName}"`);
        });
    }

    document.querySelectorAll('.modal-close, .modal-cancel, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.remove('active'));
        });
    });
}

function showAlertModal(title, message) {
    const alertTitle = document.getElementById('alertTitle');
    const alertMessage = document.getElementById('alertMessage');
    const modalAlert = document.getElementById('modalAlert');

    if (alertTitle && alertMessage && modalAlert) {
        alertTitle.innerText = title;
        alertMessage.innerText = message;
        modalAlert.classList.add('active');
    }
}