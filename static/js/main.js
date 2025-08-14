// Main JavaScript for SCID Civic Engagement Hub

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    // Mobile menu toggle
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Smooth scrolling for navigation links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Animated counters
    animateCounters();

    // Navbar background on scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
});

// Animate counters in hero section
async function animateCounters() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        const counters = document.querySelectorAll('.stat-number');
        const speed = 200;

        counters.forEach(counter => {
            const label = counter.nextElementSibling.textContent.toLowerCase();
            let target = 0;
            
            if (label.includes('issues resolved')) {
                target = stats.resolved_issues;
            } else if (label.includes('active volunteers')) {
                target = stats.total_volunteers;
            } else if (label.includes('partner ngos')) {
                target = stats.total_ngos;
            } else {
                // Fallback to data-target attribute
                target = parseInt(counter.getAttribute('data-target')) || 0;
            }
            
            const increment = target / speed;
            let current = 0;

            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    counter.textContent = Math.ceil(current);
                    setTimeout(updateCounter, 1);
                } else {
                    counter.textContent = target;
                }
            };

            // Start animation when element is in view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        updateCounter();
                        observer.unobserve(entry.target);
                    }
                });
            });

            observer.observe(counter);
        });
    } catch (error) {
        console.error('Error loading stats:', error);
        // Fallback to static numbers
        const counters = document.querySelectorAll('.stat-number');
        const speed = 200;

        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'));
            const increment = target / speed;
            let current = 0;

            const updateCounter = () => {
                if (current < target) {
                    current += increment;
                    counter.textContent = Math.ceil(current);
                    setTimeout(updateCounter, 1);
                } else {
                    counter.textContent = target;
                }
            };

            // Start animation when element is in view
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        updateCounter();
                        observer.unobserve(entry.target);
                    }
                });
            });

            observer.observe(counter);
        });
    }
}

// Scroll to section function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// NGO carousel functionality
function scrollCarousel(direction) {
    const carousel = document.querySelector('.ngo-carousel');
    const scrollAmount = 320; // card width + gap
    
    if (direction === 1) {
        carousel.scrollBy({
            left: scrollAmount,
            behavior: 'smooth'
        });
    } else {
        carousel.scrollBy({
            left: -scrollAmount,
            behavior: 'smooth'
        });
    }
}

// View NGO function
function viewNGO(ngoId) {
    // This would typically navigate to a detailed NGO page
    // For now, we'll show an alert
    const ngoNames = {
        'cgi': 'Chennai Green Initiative',
        'rsf': 'Road Safety Foundation',
        'ww': 'Water Warriors',
        'ccc': 'Clean Chennai Collective'
    };
    
    alert(`Redirecting to ${ngoNames[ngoId]} profile page...`);
    // In a real implementation, this would navigate to ngo-profile.html?id=${ngoId}
}

// Form submission handling
document.addEventListener('DOMContentLoaded', function() {
    const reportForm = document.getElementById('reportForm');
    if (reportForm) {
        reportForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form data
            const issueData = {
                title: document.getElementById('issueType').value,
                description: document.getElementById('issueDescription').value,
                issue_type: document.getElementById('issueType').value,
                location: document.getElementById('issueLocation').value,
                latitude: 13.0827, // Default Chennai coordinates
                longitude: 80.2707,
                image: document.getElementById('issueImage').files[0]
            };

            // Validate form
            if (!issueData.issue_type || !issueData.description || !issueData.location) {
                showNotification('Please fill in all required fields.', 'error');
                return;
            }

            try {
                // Upload image if provided
                if (issueData.image) {
                    const formData = new FormData();
                    formData.append('file', issueData.image);
                    
                    const uploadResponse = await fetch('/api/upload', {
                        method: 'POST',
                        body: formData
                    });
                    
                    if (uploadResponse.ok) {
                        const uploadResult = await uploadResponse.json();
                        issueData.image = uploadResult.filename;
                    }
                }

                // Submit issue report
                const response = await fetch('/api/issues', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(issueData)
                });

                if (response.ok) {
                    showNotification('Thank you! Your issue report has been submitted successfully.', 'success');
                    closeReportModal();
                    this.reset();
                } else {
                    const error = await response.json();
                    showNotification(error.message || 'Failed to submit issue report.', 'error');
                }
            } catch (error) {
                console.error('Error submitting issue:', error);
                showNotification('An error occurred while submitting your report.', 'error');
            }
        });
    }
});

// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.step, .ngo-card, .story-card');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Utility functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 3000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
    `;
    
    // Set background color based on type
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#2563eb',
        warning: '#f59e0b'
    };
    notification.style.background = colors[type] || colors.info;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 5000);
}

// Export functions for use in other scripts
window.scrollToSection = scrollToSection;
window.scrollCarousel = scrollCarousel;
window.viewNGO = viewNGO;
window.showNotification = showNotification;
