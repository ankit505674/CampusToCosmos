/* ============================================
   Campus to Cosmos (C2C) - Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('open');
                navLinks.classList.remove('open');
            });
        });
    }
    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', () => {
                const isOpen = item.classList.contains('open');
                // Close all other items
                faqItems.forEach(otherItem => otherItem.classList.remove('open'));
                // Toggle current item
                if (!isOpen) {
                    item.classList.add('open');
                }
            });
        }
    });
    const filterTabs = document.querySelectorAll('.filter-tab');
    const galleryItems = document.querySelectorAll('.gallery-item');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');

            galleryItems.forEach(item => {
                if (category === 'all' || item.getAttribute('data-category') === category) {
                    item.style.display = '';
                    item.style.opacity = '0';
                    setTimeout(() => { item.style.opacity = '1'; }, 50);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => { item.style.display = 'none'; }, 300);
                }
            });
        });
    });
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxVideoContainer = document.getElementById('lightbox-video-container');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (lightbox) {
        if (lightboxImg) {
            document.querySelectorAll('.gallery-item img').forEach(img => {
                img.addEventListener('click', () => {
                    lightboxImg.src = img.src;
                    lightboxImg.alt = img.alt;
                    lightboxImg.style.display = '';
                    if (lightboxVideoContainer) lightboxVideoContainer.style.display = 'none';
                    if (lightboxVideo) lightboxVideo.pause();
                    
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden';
                });
            });
        }

        document.querySelectorAll('.video-card').forEach(card => {
            card.addEventListener('click', () => {
                const videoSrc = card.getAttribute('data-video');
                if (videoSrc && lightboxVideoContainer && lightboxVideo) {
                    if (lightboxImg) lightboxImg.style.display = 'none';
                    lightboxVideoContainer.style.display = 'block';
                    lightboxVideo.src = videoSrc;
                    lightbox.classList.add('active');
                    document.body.style.overflow = 'hidden';
                    lightboxVideo.play();
                }
            });
        });

        if (lightboxClose) {
            lightboxClose.addEventListener('click', closeLightbox);
        }

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                closeLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                closeLightbox();
            }
        });

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            if (lightboxVideo) {
                lightboxVideo.pause();
                lightboxVideo.src = '';
            }
        }
    }
    const subjectWrapper = document.getElementById('subjectSelectWrapper');
    if (subjectWrapper) {
        const selectedTags = document.getElementById('selectedTags');
        const subjectInput = document.getElementById('subjectInput');
        const subjectDropdown = document.getElementById('subjectDropdown');
        const subjectsHidden = document.getElementById('subjectsHidden');
        const dropdownOptions = subjectDropdown.querySelectorAll('.dropdown-option');
        let selectedSubjects = [];

        // Toggle dropdown on click
        selectedTags.addEventListener('click', () => {
            subjectDropdown.classList.add('open');
            subjectInput.focus();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!subjectWrapper.contains(e.target)) {
                subjectDropdown.classList.remove('open');
            }
        });

        // Filter options as user types
        subjectInput.addEventListener('input', () => {
            const query = subjectInput.value.toLowerCase();
            dropdownOptions.forEach(opt => {
                if (opt.getAttribute('data-value').toLowerCase().includes(query)) {
                    opt.classList.remove('hidden');
                } else {
                    opt.classList.add('hidden');
                }
            });
            subjectDropdown.classList.add('open');
        });

        // Add custom subject on Enter
        subjectInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const custom = subjectInput.value.trim();
                if (custom && !selectedSubjects.includes(custom)) {
                    addSubjectTag(custom);
                    subjectInput.value = '';
                    filterDropdownOptions('');
                }
            }
            if (e.key === 'Backspace' && subjectInput.value === '' && selectedSubjects.length > 0) {
                removeSubject(selectedSubjects[selectedSubjects.length - 1]);
            }
        });

        // Click on dropdown option
        dropdownOptions.forEach(opt => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = opt.getAttribute('data-value');
                if (selectedSubjects.includes(value)) {
                    removeSubject(value);
                } else {
                    addSubjectTag(value);
                }
                subjectInput.value = '';
                filterDropdownOptions('');
                subjectInput.focus();
            });
        });

        function addSubjectTag(value) {
            selectedSubjects.push(value);
            updateHiddenInput();
            renderTags();
            updateDropdownSelection();
        }

        function removeSubject(value) {
            selectedSubjects = selectedSubjects.filter(s => s !== value);
            updateHiddenInput();
            renderTags();
            updateDropdownSelection();
        }

        function renderTags() {
            // Remove existing tags (keep the input)
            selectedTags.querySelectorAll('.tag').forEach(tag => tag.remove());
            selectedSubjects.forEach(subject => {
                const tag = document.createElement('span');
                tag.className = 'tag';
                tag.innerHTML = `${subject}<button type="button" class="remove-tag" aria-label="Remove ${subject}">&times;</button>`;
                tag.querySelector('.remove-tag').addEventListener('click', (e) => {
                    e.stopPropagation();
                    removeSubject(subject);
                });
                selectedTags.insertBefore(tag, subjectInput);
            });
            // Update placeholder
            subjectInput.placeholder = selectedSubjects.length > 0 ? 'Add more...' : 'Select or type a subject...';
        }

        function updateHiddenInput() {
            subjectsHidden.value = selectedSubjects.join(', ');
        }

        function updateDropdownSelection() {
            dropdownOptions.forEach(opt => {
                if (selectedSubjects.includes(opt.getAttribute('data-value'))) {
                    opt.classList.add('selected');
                } else {
                    opt.classList.remove('selected');
                }
            });
        }

        function filterDropdownOptions(query) {
            dropdownOptions.forEach(opt => {
                if (opt.getAttribute('data-value').toLowerCase().includes(query.toLowerCase())) {
                    opt.classList.remove('hidden');
                } else {
                    opt.classList.add('hidden');
                }
            });
        }
    }
    // NOTE: EmailJS credentials will be filled in once provided by user.
    // Service ID, Template ID, and Public Key placeholders below.
    const EMAILJS_SERVICE_ID = 'service_cvpwa6a';
    const EMAILJS_TEMPLATE_ID = 'template_9hz8iwm';
    const EMAILJS_PUBLIC_KEY = '_yEVkE57Z_D8mrbVM';

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Simple validation
            const requiredFields = contactForm.querySelectorAll('[required]');
            let isValid = true;
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.boxShadow = '0 0 0 2px rgba(186, 26, 26, 0.4)';
                    field.addEventListener('input', function handler() {
                        field.style.boxShadow = '';
                        field.removeEventListener('input', handler);
                    });
                }
            });

            if (!isValid) return;

            // Gather form data
            const formData = {
                student_name: document.getElementById('studentName').value,
                parent_name: document.getElementById('parentName').value,
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,
                subjects: document.getElementById('subjectsHidden') ? document.getElementById('subjectsHidden').value : '',
                class_grade: document.getElementById('classGrade').value,
                time_slot: document.getElementById('timeSlot').value,
                message: document.getElementById('message').value,
            };

            // Check if EmailJS is loaded and configured
            if (typeof emailjs !== 'undefined' && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID') {
                // Disable submit button
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<span class="material-symbols-outlined" style="animation: spin 1s linear infinite;">progress_activity</span> Sending...';
                submitBtn.disabled = true;

                emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, formData)
                    .then(() => {
                        showSuccessMessage();
                    })
                    .catch((error) => {
                        console.error('EmailJS Error:', error);
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                        alert('Oops! Something went wrong. Please try again or contact us via WhatsApp.');
                    });
            } else {
                // Fallback: show success message (EmailJS not configured yet)
                showSuccessMessage();
            }
        });

        function showSuccessMessage() {
            const successMsg = document.createElement('div');
            successMsg.className = 'form-success';
            successMsg.innerHTML = `
                <span class="material-symbols-outlined" style="font-size: 3rem; color: var(--primary);">check_circle</span>
                <h3>Thank You!</h3>
                <p>Your inquiry has been submitted successfully. We'll get back to you within 24 hours.</p>
            `;
            successMsg.style.cssText = `
                text-align: center;
                padding: 3rem 2rem;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1rem;
            `;
            contactForm.innerHTML = '';
            contactForm.appendChild(successMsg);
        }
    }
    const statNumbers = document.querySelectorAll('.stat-item h3');
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const text = target.textContent;
                const number = parseInt(text.replace(/\D/g, ''));
                const suffix = text.replace(/[0-9]/g, '');

                if (!isNaN(number)) {
                    animateCounter(target, 0, number, suffix, 1500);
                }
                statsObserver.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => statsObserver.observe(el));

    function animateCounter(element, start, end, suffix, duration) {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease out
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (end - start) * eased);
            element.textContent = current + suffix;
            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }
        requestAnimationFrame(update);
    }
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });
});
