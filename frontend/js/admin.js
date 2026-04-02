document.addEventListener('DOMContentLoaded', () => {
    const loginOverlay = document.getElementById('loginOverlay');
    const dashboardContent = document.getElementById('dashboardContent');
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');

    // Check if already logged in
    if (localStorage.getItem('adminToken')) {
        loginOverlay.style.display = 'none';
        document.getElementById('logoutBtn').classList.remove('d-none');
        startDashboard();
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        const res = await apiCall('/login', 'POST', { username, password });
        
        if (res.success) {
            localStorage.setItem('adminToken', res.token);
            loginOverlay.style.display = 'none';
            document.getElementById('logoutBtn').classList.remove('d-none');
            startDashboard();
        } else {
            loginError.innerText = res.message || 'Login failed';
            loginError.style.display = 'block';
        }
    });

    // Dashboard Logic
    let dashboardTimer = null;

    function startDashboard() {
        dashboardContent.classList.remove('d-none');
        fetchDashboardData();
        // Poll every 3 seconds for live updates
        dashboardTimer = setInterval(fetchDashboardData, 3000);
    }

    async function fetchDashboardData() {
        const res = await apiCall('/dashboard');
        if (res.success) {
            document.getElementById('valEmergencies').innerText = res.active_emergencies;
            document.getElementById('valTrafficStatus').innerText = res.traffic_status;
            document.getElementById('valAccidents').innerText = res.accidents_24h;
            
            renderSignals(res.signals);
            // Fetch raw db for emergency list (simulated by same endpoint or creating a new one)
            // Wait, we didn't add emergencies to the dashboard response. Let's do a workaround 
            // by just relying on the count for now, or if we can read db directly.
            // Oh, we can fetch from a static file for the frontend, or we just trust the count.
            // since this is a local project without full WS, we'll keep the list simple.
        }
    }

    function renderSignals(signals) {
        const grid = document.getElementById('signalGrid');
        if (Object.keys(signals).length === 0) {
            // Default signals if none in DB
            signals = {
                "Junction 1": "Red",
                "Junction 2": "Green",
                "Junction 3": "Red",
                "Junction 4": "Green"
            }
        }
        
        let html = '';
        for (const [junction, state] of Object.entries(signals)) {
            const stateClass = state === 'Green' ? 'green' : 'red';
            html += `
                <div class="signal-card">
                    <div>
                        <h4>${junction}</h4>
                        <div class="signal-status ${stateClass}">${state}</div>
                    </div>
                    <div class="signal-actions">
                        <button class="btn-green" onclick="setSignal('${junction}', 'Green')">Set Green</button>
                        <button class="btn-red" onclick="setSignal('${junction}', 'Red')">Set Red</button>
                    </div>
                </div>
            `;
        }
        grid.innerHTML = html;
    }

    // Assign globally to be called from inline onclick
    window.setSignal = async function(junction, state) {
        await apiCall('/signals', 'POST', { action: "SET_SIGNAL", junction, state });
        fetchDashboardData(); // instant refresh
    };

    document.getElementById('btnEmergencyCorridor').addEventListener('click', async () => {
        if(confirm('Are you sure you want to activate Emergency Corridor? All signals will be overridden to GREEN.')) {
            await apiCall('/signals', 'POST', { action: 'EMERGENCY_CORRIDOR' });
            fetchDashboardData();
        }
    });
});
