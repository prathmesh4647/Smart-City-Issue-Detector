// Modal functionality for SCID Civic Engagement Hub

// Modal functions
function openReportModal() {
    const modal = document.getElementById('reportModal');
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        // Focus on first input
        setTimeout(() => {
            const firstInput = modal.querySelector('input, select, textarea');
            if (firstInput) {
                firstInput.focus();
            }
        }, 100);
    }
}

function closeReportModal() {
    const modal = document.getElementById('reportModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restore scrolling
        
        // Reset form
        const form = document.getElementById('reportForm');
        if (form) {
            form.reset();
        }
    }
}

// Close modal when clicking outside
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('reportModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeReportModal();
            }
        });
    }

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeReportModal();
        }
    });

    // Form validation and enhancement
    enhanceReportForm();
});

function enhanceReportForm() {
    const form = document.getElementById('reportForm');
    if (!form) return;

    const issueTypeSelect = document.getElementById('issueType');
    const descriptionTextarea = document.getElementById('issueDescription');
    const locationInput = document.getElementById('issueLocation');
    const imageInput = document.getElementById('issueImage');

    // Auto-generate title based on issue type
    if (issueTypeSelect) {
        issueTypeSelect.addEventListener('change', function() {
            const issueType = this.value;
            const descriptions = {
                'garbage': 'Garbage or waste issue',
                'pothole': 'Road or pavement damage',
                'streetlight': 'Street light malfunction',
                'water': 'Water-related problem'
            };
            
            if (descriptionTextarea && !descriptionTextarea.value) {
                descriptionTextarea.placeholder = descriptions[issueType] || 'Describe the issue...';
            }
        });
    }

    // Character counter for description
    if (descriptionTextarea) {
        const counter = document.createElement('div');
        counter.className = 'char-counter';
        counter.style.cssText = `
            font-size: 0.8rem;
            color: #6b7280;
            text-align: right;
            margin-top: 0.25rem;
        `;
        descriptionTextarea.parentNode.appendChild(counter);

        function updateCounter() {
            const remaining = 500 - descriptionTextarea.value.length;
            counter.textContent = `${remaining} characters remaining`;
            counter.style.color = remaining < 50 ? '#ef4444' : '#6b7280';
        }

        descriptionTextarea.addEventListener('input', updateCounter);
        updateCounter(); // Initial count
    }

    // Image preview
    if (imageInput) {
        imageInput.addEventListener('change', function() {
            const file = this.files[0];
            if (file) {
                // Remove existing preview
                const existingPreview = document.querySelector('.image-preview');
                if (existingPreview) {
                    existingPreview.remove();
                }

                // Create preview
                const preview = document.createElement('div');
                preview.className = 'image-preview';
                preview.style.cssText = `
                    margin-top: 1rem;
                    text-align: center;
                `;

                const img = document.createElement('img');
                img.style.cssText = `
                    max-width: 100%;
                    max-height: 200px;
                    border-radius: 8px;
                    border: 1px solid #d1d5db;
                `;

                const reader = new FileReader();
                reader.onload = function(e) {
                    img.src = e.target.result;
                };
                reader.readAsDataURL(file);

                const removeBtn = document.createElement('button');
                removeBtn.type = 'button';
                removeBtn.textContent = 'Remove Image';
                removeBtn.className = 'btn btn-outline btn-sm';
                removeBtn.style.marginTop = '0.5rem';
                removeBtn.onclick = function() {
                    imageInput.value = '';
                    preview.remove();
                };

                preview.appendChild(img);
                preview.appendChild(removeBtn);
                imageInput.parentNode.appendChild(preview);
            }
        });
    }

    // Location autocomplete (simulated)
    if (locationInput) {
        const suggestions = [
            'Marina Beach, Chennai',
            'Anna Salai, T Nagar, Chennai',
            'Besant Nagar, Chennai',
            'Mylapore, Chennai',
            'Adyar, Chennai',
            'T Nagar, Chennai',
            'Egmore, Chennai',
            'Triplicane, Chennai'
        ];

        const suggestionsList = document.createElement('ul');
        suggestionsList.className = 'location-suggestions';
        suggestionsList.style.cssText = `
            list-style: none;
            padding: 0;
            margin: 0;
            border: 1px solid #d1d5db;
            border-top: none;
            border-radius: 0 0 8px 8px;
            background: white;
            max-height: 200px;
            overflow-y: auto;
            display: none;
            position: absolute;
            width: 100%;
            z-index: 1000;
        `;

        locationInput.parentNode.style.position = 'relative';
        locationInput.parentNode.appendChild(suggestionsList);

        function showSuggestions() {
            const value = locationInput.value.toLowerCase();
            const filtered = suggestions.filter(s => s.toLowerCase().includes(value));
            
            if (filtered.length > 0 && value.length > 0) {
                suggestionsList.innerHTML = '';
                filtered.forEach(suggestion => {
                    const li = document.createElement('li');
                    li.textContent = suggestion;
                    li.style.cssText = `
                        padding: 0.75rem;
                        cursor: pointer;
                        border-bottom: 1px solid #f3f4f6;
                    `;
                    li.addEventListener('mouseenter', function() {
                        this.style.backgroundColor = '#f3f4f6';
                    });
                    li.addEventListener('mouseleave', function() {
                        this.style.backgroundColor = 'white';
                    });
                    li.addEventListener('click', function() {
                        locationInput.value = suggestion;
                        suggestionsList.style.display = 'none';
                    });
                    suggestionsList.appendChild(li);
                });
                suggestionsList.style.display = 'block';
            } else {
                suggestionsList.style.display = 'none';
            }
        }

        locationInput.addEventListener('input', showSuggestions);
        locationInput.addEventListener('focus', showSuggestions);
        
        // Hide suggestions when clicking outside
        document.addEventListener('click', function(e) {
            if (!locationInput.contains(e.target) && !suggestionsList.contains(e.target)) {
                suggestionsList.style.display = 'none';
            }
        });
    }
}

// Export functions
window.openReportModal = openReportModal;
window.closeReportModal = closeReportModal;
window.updateTypeIndicator = updateTypeIndicator;
window.previewImage = previewImage;
window.removeImage = removeImage;

// Update issue type indicator
function updateTypeIndicator() {
    const typeSelect = document.getElementById('issueType');
    const indicator = document.getElementById('typeIndicator');
    if (typeSelect && indicator) {
        const selectedType = typeSelect.value;
        if (selectedType) {
            indicator.className = `issue-type-indicator ${selectedType}`;
        } else {
            indicator.className = 'issue-type-indicator';
        }
    }
}

// Preview uploaded image
function previewImage(input) {
    const preview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (preview && previewImg && input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            preview.style.display = 'block';
        };
        
        reader.readAsDataURL(input.files[0]);
    }
}

// Remove uploaded image
function removeImage() {
    const preview = document.getElementById('imagePreview');
    const fileInput = document.getElementById('issueImage');
    
    if (preview && fileInput) {
        preview.style.display = 'none';
        fileInput.value = '';
    }
}
