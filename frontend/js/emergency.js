document.addEventListener('DOMContentLoaded', () => {
    const emergencyForm = document.getElementById('emergencyForm');
    const statusMessage = document.getElementById('statusMessage');

    emergencyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const location = document.getElementById('location').value;
        const type = document.getElementById('type').value;

        // Submit to API
        const res = await apiCall('/emergency', 'POST', { location, type });
        
        if (res.success) {
            statusMessage.classList.remove('d-none');
            emergencyForm.reset();
            
            // Hide message after 5 seconds
            setTimeout(() => {
                statusMessage.classList.add('d-none');
            }, 5000);
        } else {
            alert('Failed to submit emergency: ' + res.message);
        }
    });
});
