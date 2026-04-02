// Shared API Base URL
const API_BASE = 'https://traffic-system-backend.onrender.com/api';

// Helper function for API requests
async function apiCall(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${API_BASE}${endpoint}`, options);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error:', error);
    let errorMsg = error.message;
    if (errorMsg === "Failed to fetch") {
        errorMsg = "Cannot connect to server. Is the Flask backend running on port 5000?";
    }
    return { success: false, message: errorMsg };
  }
}

// Show/Hide Elements
function showElement(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('d-none');
}

function hideElement(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('d-none');
}

// Ensure active nav link is highlighted
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-links a');
    
    navLinks.forEach(link => {
        if (currentPath.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        }
    });

    // Logout logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('adminToken');
        window.location.href = 'admin.html';
      });
    }
});
