let mapInstance = null;

document.addEventListener('DOMContentLoaded', () => {
    const routeForm = document.getElementById('routeForm');
    const predictionResult = document.getElementById('predictionResult');
    const bestRouteText = document.getElementById('bestRouteText');

    routeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const origin = document.getElementById('origin').value;
        const destination = document.getElementById('destination').value;
        const distance = document.getElementById('distance').value;
        const density = document.getElementById('density').value;
        
        // Estimate time roughly: distance * 2 + density / 10
        const time = (distance * 2) + (density / 10);

        // Fetch ML prediction
        const res = await apiCall('/predict_route', 'POST', {
            traffic_density: density,
            distance: distance,
            time: time
        });

        if (res.success) {
            // Show prediction visually
            bestRouteText.innerText = res.best_route;
            predictionResult.classList.remove('d-none');
            routeForm.classList.add('d-none');

            // Initialize or update map
            if (!mapInstance) {
                mapInstance = L.map('map').setView([40.7128, -74.0060], 13);
                
                L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                    attribution: '&copy; OpenStreetMap &copy; CARTO',
                    subdomains: 'abcd',
                    maxZoom: 20
                }).addTo(mapInstance);
            }
            
            // Re-render map after container becomes visible
            setTimeout(() => { mapInstance.invalidateSize(); }, 100);

            // Clear previous routes
            mapInstance.eachLayer((layer) => {
                if (layer instanceof L.Polyline) {
                    mapInstance.removeLayer(layer);
                }
            });

            // Simulate drawing a path for the recommended route
            const latLngs = [
                [40.7128, -74.0060],
                [40.7128 + (Math.random() * 0.03), -74.0060 + (Math.random() * 0.03)],
                [40.7128 + (Math.random() * 0.06), -74.0060 + (Math.random() * 0.01)]
            ];
            
            // Color based on ML output
            let routeColor = '#10b981'; // Green default
            if (res.best_route === 'Route B') routeColor = '#3b82f6';
            if (res.best_route === 'Route C') routeColor = '#06b6d4';

            const polyline = L.polyline(latLngs, {color: routeColor, weight: 6, opacity: 0.9}).addTo(mapInstance);
            mapInstance.fitBounds(polyline.getBounds(), {padding: [30, 30]});

        } else {
            alert('Failed to get ML prediction: ' + res.message);
        }
    });
});

window.resetForm = function() {
    const predictionResult = document.getElementById('predictionResult');
    const routeForm = document.getElementById('routeForm');
    
    predictionResult.classList.add('d-none');
    routeForm.classList.remove('d-none');
    routeForm.reset();
};
