// NGO Dashboard JavaScript
let currentNGO = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
    loadNGODashboard();
});

// Load NGO dashboard data
async function loadNGODashboard() {
    try {
        // Load NGO profile
        const response = await fetch('/api/ngos/current');
        if (response.ok) {
            currentNGO = await response.json();
            document.getElementById('ngo-name').textContent = currentNGO.name;
            
            // Load all dashboard data
            await Promise.all([
                loadStats(),
                loadEvents(),
                loadAdoptedIssues(),
                loadVolunteers()
            ]);
        } else {
            window.location.href = '/login';
        }
    } catch (error) {
        console.error('Error loading NGO dashboard:', error);
        showNotification('Error loading dashboard data', 'error');
    }
}

// Load dashboard statistics
async function loadStats() {
    try {
        const response = await fetch('/api/ngos/stats');
        if (response.ok) {
            const stats = await response.json();
            
            document.getElementById('total-events').textContent = stats.total_events || 0;
            document.getElementById('total-volunteers').textContent = stats.total_volunteers || 0;
            document.getElementById('adopted-issues').textContent = stats.adopted_issues || 0;
            document.getElementById('resolved-issues').textContent = stats.resolved_issues || 0;
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load events
async function loadEvents() {
    try {
        const response = await fetch('/api/ngos/events');
        if (response.ok) {
            const events = await response.json();
            renderEvents(events);
        }
    } catch (error) {
        console.error('Error loading events:', error);
        document.getElementById('events-list').innerHTML = '<div class="error">Error loading events</div>';
    }
}

// Render events
function renderEvents(events) {
    const eventsList = document.getElementById('events-list');
    
    if (events.length === 0) {
        eventsList.innerHTML = '<div class="empty-state">No events created yet</div>';
        return;
    }
    
    eventsList.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-header">
                <h4>${event.title}</h4>
                <span class="event-date">${formatDate(event.date)}</span>
            </div>
            <p class="event-description">${event.description}</p>
            <div class="event-details">
                <span><i class="fas fa-map-marker-alt"></i> ${event.location}</span>
                <span><i class="fas fa-users"></i> ${event.registered_volunteers || 0}/${event.max_volunteers} volunteers</span>
            </div>
            <div class="event-actions">
                <button class="btn btn-sm btn-primary" onclick="editEvent(${event.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-sm btn-secondary" onclick="viewEventRegistrations(${event.id})">
                    <i class="fas fa-users"></i> View Registrations
                </button>
            </div>
        </div>
    `).join('');
}

// Load adopted issues
async function loadAdoptedIssues() {
    try {
        const response = await fetch('/api/ngos/adopted-issues');
        if (response.ok) {
            const issues = await response.json();
            renderAdoptedIssues(issues);
        }
    } catch (error) {
        console.error('Error loading adopted issues:', error);
        document.getElementById('adopted-issues-list').innerHTML = '<div class="error">Error loading adopted issues</div>';
    }
}

// Render adopted issues
function renderAdoptedIssues(issues) {
    const issuesList = document.getElementById('adopted-issues-list');
    
    if (issues.length === 0) {
        issuesList.innerHTML = '<div class="empty-state">No adopted issues yet</div>';
        return;
    }
    
    issuesList.innerHTML = issues.map(issue => `
        <div class="issue-card">
            <div class="issue-header">
                <h4>${issue.title}</h4>
                <span class="issue-status ${issue.status.toLowerCase()}">${issue.status}</span>
            </div>
            <p class="issue-description">${issue.description}</p>
            <div class="issue-details">
                <span><i class="fas fa-map-marker-alt"></i> ${issue.location}</span>
                <span><i class="fas fa-calendar"></i> ${formatDate(issue.reported_date)}</span>
            </div>
            <div class="issue-actions">
                <button class="btn btn-sm btn-primary" onclick="createEventForIssue(${issue.id})">
                    <i class="fas fa-calendar-plus"></i> Create Event
                </button>
                <button class="btn btn-sm btn-success" onclick="markIssueResolved(${issue.id})">
                    <i class="fas fa-check"></i> Mark Resolved
                </button>
            </div>
        </div>
    `).join('');
}

// Load volunteers
async function loadVolunteers() {
    try {
        const response = await fetch('/api/ngos/volunteers');
        if (response.ok) {
            const volunteers = await response.json();
            renderVolunteers(volunteers);
        }
    } catch (error) {
        console.error('Error loading volunteers:', error);
        document.getElementById('volunteers-list').innerHTML = '<div class="error">Error loading volunteers</div>';
    }
}

// Render volunteers
function renderVolunteers(volunteers) {
    const volunteersList = document.getElementById('volunteers-list');
    
    if (volunteers.length === 0) {
        volunteersList.innerHTML = '<div class="empty-state">No volunteers yet</div>';
        return;
    }
    
    volunteersList.innerHTML = volunteers.map(volunteer => `
        <div class="volunteer-card">
            <div class="volunteer-avatar">
                <i class="fas fa-user"></i>
            </div>
            <div class="volunteer-info">
                <h4>${volunteer.first_name} ${volunteer.last_name}</h4>
                <p>${volunteer.email}</p>
                <span class="volunteer-stats">
                    <i class="fas fa-calendar-check"></i> ${volunteer.events_attended || 0} events
                </span>
            </div>
        </div>
    `).join('');
}

// Modal functions
function showCreateEventModal() {
    document.getElementById('createEventModal').style.display = 'block';
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('eventDate').min = today;
}

function showAdoptIssueModal() {
    document.getElementById('adoptIssueModal').style.display = 'block';
    loadAvailableIssues();
}

function showUpdateProfileModal() {
    document.getElementById('updateProfileModal').style.display = 'block';
    loadNGOProfile();
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Load available issues for adoption
async function loadAvailableIssues() {
    try {
        const response = await fetch('/api/issues?status=open');
        if (response.ok) {
            const issues = await response.json();
            renderAvailableIssues(issues);
        }
    } catch (error) {
        console.error('Error loading available issues:', error);
        document.getElementById('available-issues').innerHTML = '<div class="error">Error loading issues</div>';
    }
}

// Render available issues
function renderAvailableIssues(issues) {
    const issuesGrid = document.getElementById('available-issues');
    
    if (issues.length === 0) {
        issuesGrid.innerHTML = '<div class="empty-state">No open issues available</div>';
        return;
    }
    
    issuesGrid.innerHTML = issues.map(issue => `
        <div class="issue-card">
            <div class="issue-header">
                <h4>${issue.title}</h4>
                <span class="issue-priority ${issue.priority.toLowerCase()}">${issue.priority}</span>
            </div>
            <p class="issue-description">${issue.description}</p>
            <div class="issue-details">
                <span><i class="fas fa-map-marker-alt"></i> ${issue.location}</span>
                <span><i class="fas fa-calendar"></i> ${formatDate(issue.reported_date)}</span>
            </div>
            <button class="btn btn-primary" onclick="adoptIssue(${issue.id})">
                <i class="fas fa-handshake"></i> Adopt Issue
            </button>
        </div>
    `).join('');
}

// Load NGO profile for editing
async function loadNGOProfile() {
    if (!currentNGO) return;
    
    document.getElementById('ngoName').value = currentNGO.name || '';
    document.getElementById('ngoDescription').value = currentNGO.description || '';
    document.getElementById('ngoContact').value = currentNGO.contact_email || '';
    document.getElementById('ngoPhone').value = currentNGO.phone || '';
    document.getElementById('ngoAddress').value = currentNGO.address || '';
}

// Event handlers
document.getElementById('createEventForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const eventData = {
        title: formData.get('title'),
        description: formData.get('description'),
        date: formData.get('date'),
        time: formData.get('time'),
        location: formData.get('location'),
        max_volunteers: parseInt(formData.get('max_volunteers'))
    };
    
    try {
        const response = await fetch('/api/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(eventData)
        });
        
        if (response.ok) {
            showNotification('Event created successfully!', 'success');
            closeModal('createEventModal');
            this.reset();
            loadEvents();
            loadStats();
        } else {
            const error = await response.json();
            showNotification(error.message || 'Error creating event', 'error');
        }
    } catch (error) {
        console.error('Error creating event:', error);
        showNotification('Error creating event', 'error');
    }
});

document.getElementById('updateProfileForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const profileData = {
        name: formData.get('name'),
        description: formData.get('description'),
        contact_email: formData.get('contact_email'),
        phone: formData.get('phone'),
        address: formData.get('address')
    };
    
    try {
        const response = await fetch('/api/ngos/profile', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(profileData)
        });
        
        if (response.ok) {
            showNotification('Profile updated successfully!', 'success');
            closeModal('updateProfileModal');
            loadNGODashboard();
        } else {
            const error = await response.json();
            showNotification(error.message || 'Error updating profile', 'error');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Error updating profile', 'error');
    }
});

// Action functions
async function adoptIssue(issueId) {
    try {
        const response = await fetch(`/api/issues/${issueId}/adopt`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showNotification('Issue adopted successfully!', 'success');
            closeModal('adoptIssueModal');
            loadAdoptedIssues();
            loadStats();
        } else {
            const error = await response.json();
            showNotification(error.message || 'Error adopting issue', 'error');
        }
    } catch (error) {
        console.error('Error adopting issue:', error);
        showNotification('Error adopting issue', 'error');
    }
}

async function markIssueResolved(issueId) {
    try {
        const response = await fetch(`/api/issues/${issueId}/resolve`, {
            method: 'POST'
        });
        
        if (response.ok) {
            showNotification('Issue marked as resolved!', 'success');
            loadAdoptedIssues();
            loadStats();
        } else {
            const error = await response.json();
            showNotification(error.message || 'Error resolving issue', 'error');
        }
    } catch (error) {
        console.error('Error resolving issue:', error);
        showNotification('Error resolving issue', 'error');
    }
}

async function createEventForIssue(issueId) {
    // Redirect to create event modal with issue pre-filled
    showCreateEventModal();
    // You could pre-fill the event form with issue details here
}

// Utility functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

