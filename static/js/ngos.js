// NGO Directory JavaScript

// Global variable to store NGOs
let ngos = [];

// Load NGOs from backend
async function loadNGOs() {
    try {
        const response = await fetch('/api/ngos');
        if (response.ok) {
            const backendNGOs = await response.json();
            // Transform backend data to match frontend format
            ngos = backendNGOs.map(ngo => ({
                id: ngo.id.toString(),
                name: ngo.name,
                cause: ngo.cause.toLowerCase().replace(' ', '-'),
                causeDisplay: ngo.cause,
                location: ngo.location,
                description: ngo.description,
                volunteers: ngo.volunteers_count,
                events: 0, // This would need to be fetched separately
                impact: 'Making a difference',
                icon: getIconForCause(ngo.cause),
                email: ngo.contact_email || 'info@example.org',
                phone: ngo.contact_phone || '+91 44 0000 0000',
                website: ngo.website || 'www.example.org'
            }));
            filteredNGOs = [...ngos];
            renderNGOs();
        } else {
            console.error('Failed to load NGOs');
            // Fallback to sample data
            ngos = [
                {
                    id: 'cgi',
                    name: 'Chennai Green Initiative',
                    cause: 'cleanliness',
                    causeDisplay: 'Cleanliness',
                    location: 'Central Chennai',
                    description: 'Dedicated to creating a greener, cleaner Chennai through community action and environmental awareness programs.',
                    volunteers: 450,
                    events: 23,
                    impact: '15,000+ trees planted',
                    icon: 'fas fa-leaf',
                    email: 'info@chennaigreen.org',
                    phone: '+91 44 2345 6789',
                    website: 'www.chennaigreen.org'
                },
                {
                    id: 'rsf',
                    name: 'Road Safety Foundation',
                    cause: 'road-safety',
                    causeDisplay: 'Road Safety',
                    location: 'Central Chennai',
                    description: 'Working towards safer roads and better infrastructure in Chennai through advocacy and community engagement.',
                    volunteers: 320,
                    events: 18,
                    impact: '50+ potholes repaired',
                    icon: 'fas fa-road',
                    email: 'contact@roadsafetychennai.org',
                    phone: '+91 44 3456 7890',
                    website: 'www.roadsafetychennai.org'
                },
                {
                    id: 'ww',
                    name: 'Water Warriors',
                    cause: 'water',
                    causeDisplay: 'Water Issues',
                    location: 'South Chennai',
                    description: 'Addressing water-related issues and promoting water conservation through innovative solutions and community programs.',
                    volunteers: 280,
                    events: 15,
                    impact: '100+ water bodies cleaned',
                    icon: 'fas fa-tint',
                    email: 'hello@waterwarriors.org',
                    phone: '+91 44 4567 8901',
                    website: 'www.waterwarriors.org'
                },
                {
                    id: 'ccc',
                    name: 'Clean Chennai Collective',
                    cause: 'cleanliness',
                    causeDisplay: 'Cleanliness',
                    location: 'North Chennai',
                    description: 'Organizing cleanup drives and waste management initiatives to keep Chennai clean and beautiful.',
                    volunteers: 520,
                    events: 31,
                    impact: '200+ cleanup drives',
                    icon: 'fas fa-recycle',
                    email: 'info@cleanchennai.org',
                    phone: '+91 44 5678 9012',
                    website: 'www.cleanchennai.org'
                },
                {
                    id: 'ugc',
                    name: 'Urban Greening Collective',
                    cause: 'greening',
                    causeDisplay: 'Urban Greening',
                    location: 'West Chennai',
                    description: 'Transforming urban spaces into green havens through tree planting and garden development projects.',
                    volunteers: 380,
                    events: 27,
                    impact: '25+ gardens created',
                    icon: 'fas fa-seedling',
                    email: 'contact@urbangreening.org',
                    phone: '+91 44 6789 0123',
                    website: 'www.urbangreening.org'
                },
                {
                    id: 'cef',
                    name: 'Chennai Education Foundation',
                    cause: 'education',
                    causeDisplay: 'Education',
                    location: 'Central Chennai',
                    description: 'Providing quality education and skill development programs to underprivileged children in Chennai.',
                    volunteers: 650,
                    events: 42,
                    impact: '1000+ children educated',
                    icon: 'fas fa-graduation-cap',
                    email: 'info@chennaieducation.org',
                    phone: '+91 44 7890 1234',
                    website: 'www.chennaieducation.org'
                },
                {
                    id: 'chf',
                    name: 'Chennai Health Foundation',
                    cause: 'health',
                    causeDisplay: 'Health',
                    location: 'South Chennai',
                    description: 'Improving community health through awareness programs, medical camps, and healthcare initiatives.',
                    volunteers: 420,
                    events: 19,
                    impact: '5000+ people served',
                    icon: 'fas fa-heartbeat',
                    email: 'hello@chennaihealth.org',
                    phone: '+91 44 8901 2345',
                    website: 'www.chennaihealth.org'
                },
                {
                    id: 'aac',
                    name: 'Animal Aid Chennai',
                    cause: 'animal-welfare',
                    causeDisplay: 'Animal Welfare',
                    location: 'West Chennai',
                    description: 'Caring for stray animals and promoting animal welfare through rescue operations and awareness campaigns.',
                    volunteers: 290,
                    events: 12,
                    impact: '500+ animals rescued',
                    icon: 'fas fa-paw',
                    email: 'help@animalaidchennai.org',
                    phone: '+91 44 9012 3456',
                    website: 'www.animalaidchennai.org'
                }
            ];
            filteredNGOs = [...ngos];
            renderNGOs();
        }
    } catch (error) {
        console.error('Error loading NGOs:', error);
        // Fallback to sample data
        ngos = [
    {
        id: 'cgi',
        name: 'Chennai Green Initiative',
        cause: 'cleanliness',
        causeDisplay: 'Cleanliness',
        location: 'Central Chennai',
        description: 'Dedicated to creating a greener, cleaner Chennai through community action and environmental awareness programs.',
        volunteers: 450,
        events: 23,
        impact: '15,000+ trees planted',
        icon: 'fas fa-leaf',
        email: 'info@chennaigreen.org',
        phone: '+91 44 2345 6789',
        website: 'www.chennaigreen.org'
    },
    {
        id: 'rsf',
        name: 'Road Safety Foundation',
        cause: 'road-safety',
        causeDisplay: 'Road Safety',
        location: 'Central Chennai',
        description: 'Working towards safer roads and better infrastructure in Chennai through advocacy and community engagement.',
        volunteers: 320,
        events: 18,
        impact: '50+ potholes repaired',
        icon: 'fas fa-road',
        email: 'contact@roadsafetychennai.org',
        phone: '+91 44 3456 7890',
        website: 'www.roadsafetychennai.org'
    },
    {
        id: 'ww',
        name: 'Water Warriors',
        cause: 'water',
        causeDisplay: 'Water Issues',
        location: 'South Chennai',
        description: 'Addressing water-related issues and promoting water conservation through innovative solutions and community programs.',
        volunteers: 280,
        events: 15,
        impact: '100+ water bodies cleaned',
        icon: 'fas fa-tint',
        email: 'hello@waterwarriors.org',
        phone: '+91 44 4567 8901',
        website: 'www.waterwarriors.org'
    },
    {
        id: 'ccc',
        name: 'Clean Chennai Collective',
        cause: 'cleanliness',
        causeDisplay: 'Cleanliness',
        location: 'North Chennai',
        description: 'Organizing cleanup drives and waste management initiatives to keep Chennai clean and beautiful.',
        volunteers: 520,
        events: 31,
        impact: '200+ cleanup drives',
        icon: 'fas fa-recycle',
        email: 'info@cleanchennai.org',
        phone: '+91 44 5678 9012',
        website: 'www.cleanchennai.org'
    },
    {
        id: 'ugc',
        name: 'Urban Greening Collective',
        cause: 'greening',
        causeDisplay: 'Urban Greening',
        location: 'West Chennai',
        description: 'Transforming urban spaces into green havens through tree planting and garden development projects.',
        volunteers: 380,
        events: 27,
        impact: '25+ gardens created',
        icon: 'fas fa-seedling',
        email: 'contact@urbangreening.org',
        phone: '+91 44 6789 0123',
        website: 'www.urbangreening.org'
    },
    {
        id: 'cef',
        name: 'Chennai Education Foundation',
        cause: 'education',
        causeDisplay: 'Education',
        location: 'Central Chennai',
        description: 'Providing quality education and skill development programs to underprivileged children in Chennai.',
        volunteers: 650,
        events: 42,
        impact: '1000+ children educated',
        icon: 'fas fa-graduation-cap',
        email: 'info@chennaieducation.org',
        phone: '+91 44 7890 1234',
        website: 'www.chennaieducation.org'
    },
    {
        id: 'chf',
        name: 'Chennai Health Foundation',
        cause: 'health',
        causeDisplay: 'Health',
        location: 'South Chennai',
        description: 'Improving community health through awareness programs, medical camps, and healthcare initiatives.',
        volunteers: 420,
        events: 19,
        impact: '5000+ people served',
        icon: 'fas fa-heartbeat',
        email: 'hello@chennaihealth.org',
        phone: '+91 44 8901 2345',
        website: 'www.chennaihealth.org'
    },
    {
        id: 'aac',
        name: 'Animal Aid Chennai',
        cause: 'animal-welfare',
        causeDisplay: 'Animal Welfare',
        location: 'West Chennai',
        description: 'Caring for stray animals and promoting animal welfare through rescue operations and awareness campaigns.',
        volunteers: 290,
        events: 12,
        impact: '500+ animals rescued',
        icon: 'fas fa-paw',
        email: 'help@animalaidchennai.org',
        phone: '+91 44 9012 3456',
        website: 'www.animalaidchennai.org'
    }
];
        filteredNGOs = [...ngos];
        renderNGOs();
    }
}

// Helper function to get icon for cause
function getIconForCause(cause) {
    const iconMap = {
        'Cleanliness': 'fas fa-leaf',
        'Road Safety': 'fas fa-road',
        'Water Issues': 'fas fa-tint',
        'Urban Greening': 'fas fa-seedling',
        'Education': 'fas fa-graduation-cap',
        'Health': 'fas fa-heartbeat',
        'Animal Welfare': 'fas fa-paw'
    };
    return iconMap[cause] || 'fas fa-hands-helping';
}

let filteredNGOs = [...ngos];
let currentView = 'grid';

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    loadNGOs();
    setupEventListeners();
});

function setupEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(filterNGOs, 300));
    }

    // Filter functionality
    const causeFilter = document.getElementById('causeFilter');
    const locationFilter = document.getElementById('locationFilter');
    
    if (causeFilter) {
        causeFilter.addEventListener('change', filterNGOs);
    }
    
    if (locationFilter) {
        locationFilter.addEventListener('change', filterNGOs);
    }

    // View toggle
    const viewButtons = document.querySelectorAll('.view-btn');
    viewButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            setView(view);
        });
    });
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function filterNGOs() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const causeFilter = document.getElementById('causeFilter').value;
    const locationFilter = document.getElementById('locationFilter').value;

    filteredNGOs = ngos.filter(ngo => {
        const matchesSearch = ngo.name.toLowerCase().includes(searchTerm) ||
                            ngo.description.toLowerCase().includes(searchTerm) ||
                            ngo.causeDisplay.toLowerCase().includes(searchTerm);
        
        const matchesCause = !causeFilter || ngo.cause === causeFilter;
        const matchesLocation = !locationFilter || ngo.location.toLowerCase().includes(locationFilter.toLowerCase());

        return matchesSearch && matchesCause && matchesLocation;
    });

    renderNGOs();
}

function renderNGOs() {
    const ngoGrid = document.getElementById('ngoGrid');
    const resultsCount = document.getElementById('resultsCount');
    
    if (!ngoGrid) return;

    // Update results count
    if (resultsCount) {
        const count = filteredNGOs.length;
        resultsCount.textContent = `Showing ${count} NGO${count !== 1 ? 's' : ''}`;
    }

    // Clear existing content
    ngoGrid.innerHTML = '';

    // Add NGO cards
    filteredNGOs.forEach(ngo => {
        const card = createNGOCard(ngo);
        ngoGrid.appendChild(card);
    });

    // Apply current view
    setView(currentView);
}

function createNGOCard(ngo) {
    const card = document.createElement('div');
    card.className = 'ngo-card';
    card.setAttribute('data-ngo-id', ngo.id);

    card.innerHTML = `
        <div class="ngo-image">
            <i class="${ngo.icon}"></i>
        </div>
        <div class="ngo-content">
            <div class="ngo-header">
                <div>
                    <h3 class="ngo-name">${ngo.name}</h3>
                    <span class="ngo-cause">${ngo.causeDisplay}</span>
                </div>
            </div>
            <p class="ngo-location">
                <i class="fas fa-map-marker-alt"></i> ${ngo.location}
            </p>
            <p class="ngo-description">${ngo.description}</p>
            <div class="ngo-stats">
                <div class="stat">
                    <i class="fas fa-users"></i>
                    <span>${ngo.volunteers} volunteers</span>
                </div>
                <div class="stat">
                    <i class="fas fa-calendar"></i>
                    <span>${ngo.events} events</span>
                </div>
                <div class="stat">
                    <i class="fas fa-chart-line"></i>
                    <span>${ngo.impact}</span>
                </div>
            </div>
            <div class="ngo-actions">
                <button class="btn btn-primary btn-sm" onclick="viewNGOProfile('${ngo.id}')">
                    <i class="fas fa-eye"></i> View Profile
                </button>
                <button class="btn btn-outline btn-sm" onclick="joinNGO('${ngo.id}')">
                    <i class="fas fa-plus"></i> Join
                </button>
            </div>
        </div>
    `;

    return card;
}

function setView(view) {
    currentView = view;
    const ngoGrid = document.getElementById('ngoGrid');
    const viewButtons = document.querySelectorAll('.view-btn');

    // Update button states
    viewButtons.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-view') === view);
    });

    // Update grid layout
    if (view === 'list') {
        ngoGrid.classList.add('list-view');
        document.querySelectorAll('.ngo-card').forEach(card => {
            card.classList.add('list-view');
        });
    } else {
        ngoGrid.classList.remove('list-view');
        document.querySelectorAll('.ngo-card').forEach(card => {
            card.classList.remove('list-view');
        });
    }
}

function viewNGOProfile(ngoId) {
    const ngo = ngos.find(n => n.id === ngoId);
    if (ngo) {
        // In a real application, this would navigate to a detailed NGO profile page
        // For now, we'll show a modal with NGO details
        showNGOProfileModal(ngo);
    }
}

function showNGOProfileModal(ngo) {
    // Create modal HTML
    const modalHTML = `
        <div class="modal" id="ngoProfileModal">
            <div class="modal-content" style="max-width: 600px;">
                <span class="close" onclick="closeNGOProfileModal()">&times;</span>
                <div class="ngo-profile-header">
                    <div class="ngo-profile-image">
                        <i class="${ngo.icon}"></i>
                    </div>
                    <div class="ngo-profile-info">
                        <h2>${ngo.name}</h2>
                        <span class="ngo-cause">${ngo.causeDisplay}</span>
                        <p><i class="fas fa-map-marker-alt"></i> ${ngo.location}</p>
                    </div>
                </div>
                <div class="ngo-profile-content">
                    <h3>About</h3>
                    <p>${ngo.description}</p>
                    
                    <h3>Impact</h3>
                    <div class="impact-stats">
                        <div class="impact-stat">
                            <div class="stat-number">${ngo.volunteers}</div>
                            <div class="stat-label">Volunteers</div>
                        </div>
                        <div class="impact-stat">
                            <div class="stat-number">${ngo.events}</div>
                            <div class="stat-label">Events</div>
                        </div>
                        <div class="impact-stat">
                            <div class="stat-number">${ngo.impact}</div>
                            <div class="stat-label">Impact</div>
                        </div>
                    </div>
                    
                    <h3>Contact Information</h3>
                    <div class="contact-info">
                        <p><i class="fas fa-envelope"></i> ${ngo.email}</p>
                        <p><i class="fas fa-phone"></i> ${ngo.phone}</p>
                        <p><i class="fas fa-globe"></i> ${ngo.website}</p>
                    </div>
                    
                    <div class="profile-actions">
                        <button class="btn btn-primary" onclick="joinNGO('${ngo.id}')">
                            <i class="fas fa-plus"></i> Join This NGO
                        </button>
                        <button class="btn btn-outline" onclick="contactNGO('${ngo.id}')">
                            <i class="fas fa-envelope"></i> Contact
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Add modal to page
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = document.getElementById('ngoProfileModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeNGOProfileModal() {
    const modal = document.getElementById('ngoProfileModal');
    if (modal) {
        modal.remove();
        document.body.style.overflow = 'auto';
    }
}

async function joinNGO(ngoId) {
    const ngo = ngos.find(n => n.id === ngoId);
    if (ngo) {
        try {
            const response = await fetch(`/api/ngos/${ngoId}/join`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            
            const data = await response.json();
            
            if (data.success) {
                alert(`Successfully joined ${ngo.name}! You will receive updates about their activities.`);
                // Refresh the NGO data to update volunteer count
                loadNGOs();
            } else {
                alert(data.message || 'Failed to join NGO. Please try again.');
            }
        } catch (error) {
            console.error('Error joining NGO:', error);
            alert('An error occurred while joining the NGO. Please try again.');
        }
    }
}

function contactNGO(ngoId) {
    const ngo = ngos.find(n => n.id === ngoId);
    if (ngo) {
        // In a real application, this would open a contact form
        alert(`Contacting ${ngo.name} at ${ngo.email}`);
    }
}

// Export functions for use in other scripts
window.viewNGOProfile = viewNGOProfile;
window.joinNGO = joinNGO;
window.contactNGO = contactNGO;
window.closeNGOProfileModal = closeNGOProfileModal;
