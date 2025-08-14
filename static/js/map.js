// Map functionality for SCID Civic Engagement Hub

let map;
let markers = [];

// Global variable to store issues
let issues = [];

// Load issues from backend
async function loadIssues() {
    try {
        const response = await fetch('/api/issues');
        if (response.ok) {
            issues = await response.json();
            addIssueMarkers();
        } else {
            console.error('Failed to load issues');
            // Fallback to sample data
            issues = [
                {
                    id: 1,
                    type: 'garbage',
                    title: 'Garbage Pile',
                    description: 'Large garbage pile near Marina Beach entrance',
                    location: 'Marina Beach, Chennai',
                    lat: 13.0827,
                    lng: 80.2707,
                    priority: 'high',
                    status: 'open',
                    reportedDate: '2024-08-15'
                },
                {
                    id: 2,
                    type: 'pothole',
                    title: 'Deep Pothole',
                    description: 'Deep pothole on Anna Salai near T Nagar',
                    location: 'Anna Salai, T Nagar, Chennai',
                    lat: 13.0478,
                    lng: 80.2425,
                    priority: 'medium',
                    status: 'adopted',
                    adoptedBy: 'Road Safety Foundation',
                    reportedDate: '2024-08-12'
                },
                {
                    id: 3,
                    type: 'streetlight',
                    title: 'Broken Street Light',
                    description: 'Street light not working in Besant Nagar',
                    location: 'Besant Nagar, Chennai',
                    lat: 13.0067,
                    lng: 80.2544,
                    priority: 'low',
                    status: 'open',
                    reportedDate: '2024-08-10'
                },
                {
                    id: 4,
                    type: 'water',
                    title: 'Water Logging',
                    description: 'Severe water logging after rain in Mylapore',
                    location: 'Mylapore, Chennai',
                    lat: 13.0340,
                    lng: 80.2707,
                    priority: 'high',
                    status: 'resolved',
                    resolvedBy: 'Water Warriors',
                    reportedDate: '2024-08-08',
                    resolvedDate: '2024-08-14'
                },
                {
                    id: 5,
                    type: 'garbage',
                    title: 'Waste Dumping',
                    description: 'Illegal waste dumping in Adyar River',
                    location: 'Adyar River, Chennai',
                    lat: 13.0067,
                    lng: 80.2544,
                    priority: 'high',
                    status: 'open',
                    reportedDate: '2024-08-16'
                }
            ];
            addIssueMarkers();
        }
    } catch (error) {
        console.error('Error loading issues:', error);
        // Fallback to sample data
        issues = [
            {
                id: 1,
                type: 'garbage',
                title: 'Garbage Pile',
                description: 'Large garbage pile near Marina Beach entrance',
                location: 'Marina Beach, Chennai',
                lat: 13.0827,
                lng: 80.2707,
                priority: 'high',
                status: 'open',
                reportedDate: '2024-08-15'
            },
            {
                id: 2,
                type: 'pothole',
                title: 'Deep Pothole',
                description: 'Deep pothole on Anna Salai near T Nagar',
                location: 'Anna Salai, T Nagar, Chennai',
                lat: 13.0478,
                lng: 80.2425,
                priority: 'medium',
                status: 'adopted',
                adoptedBy: 'Road Safety Foundation',
                reportedDate: '2024-08-12'
            },
            {
                id: 3,
                type: 'streetlight',
                title: 'Broken Street Light',
                description: 'Street light not working in Besant Nagar',
                location: 'Besant Nagar, Chennai',
                lat: 13.0067,
                lng: 80.2544,
                priority: 'low',
                status: 'open',
                reportedDate: '2024-08-10'
            },
            {
                id: 4,
                type: 'water',
                title: 'Water Logging',
                description: 'Severe water logging after rain in Mylapore',
                location: 'Mylapore, Chennai',
                lat: 13.0340,
                lng: 80.2707,
                priority: 'high',
                status: 'resolved',
                resolvedBy: 'Water Warriors',
                reportedDate: '2024-08-08',
                resolvedDate: '2024-08-14'
            },
            {
                id: 5,
                type: 'garbage',
                title: 'Waste Dumping',
                description: 'Illegal waste dumping in Adyar River',
                location: 'Adyar River, Chennai',
                lat: 13.0067,
                lng: 80.2544,
                priority: 'high',
                status: 'open',
                reportedDate: '2024-08-16'
            }
        ];
        addIssueMarkers();
    }
}

// Initialize map when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    loadIssues();
});

function initializeMap() {
    // Initialize the map centered on Chennai
    map = L.map('issueMap').setView([13.0827, 80.2707], 12);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add custom CSS for map markers
    addCustomMarkerStyles();
}

function addCustomMarkerStyles() {
    // Add custom CSS for different issue types
    const style = document.createElement('style');
    style.textContent = `
        .issue-marker {
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        .issue-marker.garbage { background-color: #ef4444; }
        .issue-marker.pothole { background-color: #f59e0b; }
        .issue-marker.streetlight { background-color: #8b5cf6; }
        .issue-marker.water { background-color: #06b6d4; }
        .issue-marker.resolved { opacity: 0.5; }
    `;
    document.head.appendChild(style);
}

function addIssueMarkers() {
    // Clear existing markers
    markers.forEach(marker => marker.remove());
    markers = [];
    
    issues.forEach(issue => {
        const marker = createIssueMarker(issue);
        markers.push(marker);
        marker.addTo(map);
    });
}

function createIssueMarker(issue) {
    // Create custom icon for the issue type
    const icon = L.divIcon({
        className: `issue-marker ${issue.type} ${issue.status === 'resolved' ? 'resolved' : ''}`,
        html: getPriorityIcon(issue.priority),
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    // Create marker
    const marker = L.marker([issue.lat, issue.lng], { icon: icon });

    // Create popup content
    const popupContent = createPopupContent(issue);
    marker.bindPopup(popupContent, {
        maxWidth: 300,
        className: 'issue-popup'
    });

    return marker;
}

function getPriorityIcon(priority) {
    const icons = {
        high: '🔴',
        medium: '🟡',
        low: '🟢'
    };
    return icons[priority] || '🔵';
}

function createPopupContent(issue) {
    const statusClass = issue.status === 'resolved' ? 'resolved' : 
                       issue.status === 'adopted' ? 'adopted' : 'open';
    
    let statusText = issue.status.charAt(0).toUpperCase() + issue.status.slice(1);
    if (issue.status === 'adopted') {
        statusText += ` by ${issue.adoptedBy}`;
    } else if (issue.status === 'resolved') {
        statusText += ` by ${issue.resolvedBy}`;
    }

    return `
        <div class="issue-popup-content">
            <div class="issue-header">
                <h3>${issue.title}</h3>
                <span class="status-badge ${statusClass}">${statusText}</span>
            </div>
            <p><strong>Location:</strong> ${issue.location}</p>
            <p><strong>Description:</strong> ${issue.description}</p>
            <p><strong>Priority:</strong> ${issue.priority.charAt(0).toUpperCase() + issue.priority.slice(1)}</p>
            <p><strong>Reported:</strong> ${formatDate(issue.reportedDate)}</p>
            ${issue.status === 'resolved' ? `<p><strong>Resolved:</strong> ${formatDate(issue.resolvedDate)}</p>` : ''}
            <div class="popup-actions">
                <button onclick="viewIssueDetails(${issue.id})" class="btn btn-primary btn-sm">View Details</button>
                ${issue.status === 'open' ? `<button onclick="notifyNGOs('${issue.type}')" class="btn btn-secondary btn-sm">Notify NGOs</button>` : ''}
            </div>
        </div>
    `;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function viewIssueDetails(issueId) {
    // This would typically navigate to a detailed issue page
    const issue = issues.find(i => i.id === issueId);
    if (issue) {
        alert(`Viewing details for: ${issue.title}\n\nThis would open a detailed issue page with more information, photos, and action options.`);
    }
}

function notifyNGOs(issueType) {
    // This would typically send notifications to relevant NGOs
    const ngoSuggestions = {
        'garbage': ['Chennai Green Initiative', 'Clean Chennai Collective'],
        'pothole': ['Road Safety Foundation'],
        'streetlight': ['Road Safety Foundation'],
        'water': ['Water Warriors']
    };

    const relevantNGOs = ngoSuggestions[issueType] || ['General NGOs'];
    alert(`Notifying relevant NGOs: ${relevantNGOs.join(', ')}\n\nThis would send notifications to these organizations about the issue.`);
}

// Filter markers by type
function filterMarkers(issueType) {
    markers.forEach(marker => {
        const issue = issues.find(i => 
            i.lat === marker.getLatLng().lat && i.lng === marker.getLatLng().lng
        );
        
        if (issueType === 'all' || issue.type === issueType) {
            marker.addTo(map);
        } else {
            marker.remove();
        }
    });
}

// Search functionality
function searchIssues(query) {
    const filteredIssues = issues.filter(issue => 
        issue.title.toLowerCase().includes(query.toLowerCase()) ||
        issue.location.toLowerCase().includes(query.toLowerCase()) ||
        issue.description.toLowerCase().includes(query.toLowerCase())
    );

    // Clear existing markers
    markers.forEach(marker => marker.remove());
    markers = [];

    // Add filtered markers
    filteredIssues.forEach(issue => {
        const marker = createIssueMarker(issue);
        markers.push(marker);
        marker.addTo(map);
    });

    // Fit map to show all filtered markers
    if (filteredIssues.length > 0) {
        const group = new L.featureGroup(markers);
        map.fitBounds(group.getBounds());
    }
}

// Add new issue marker
function addNewIssue(issueData) {
    const newIssue = {
        id: issues.length + 1,
        type: issueData.type,
        title: issueData.title || `${issueData.type} Issue`,
        description: issueData.description,
        location: issueData.location,
        lat: issueData.lat || 13.0827,
        lng: issueData.lng || 80.2707,
        priority: 'medium',
        status: 'open',
        reportedDate: new Date().toISOString().split('T')[0]
    };

    issues.push(newIssue);
    
    const marker = createIssueMarker(newIssue);
    markers.push(marker);
    marker.addTo(map);

    // Center map on new issue
    map.setView([newIssue.lat, newIssue.lng], 15);
    marker.openPopup();

    return newIssue;
}

// Export functions for use in other scripts
window.viewIssueDetails = viewIssueDetails;
window.notifyNGOs = notifyNGOs;
window.filterMarkers = filterMarkers;
window.searchIssues = searchIssues;
window.addNewIssue = addNewIssue;
