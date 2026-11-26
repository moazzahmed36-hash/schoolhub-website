/* ==========================================================================
   SCHOOLHUB — SCHOOL DETAILS PAGE
   script.js — Vanilla JS, no frameworks/dependencies
   ==========================================================================
   TABLE OF CONTENTS
   1. Config & state
   2. API layer (fetch wrappers)
   3. Render functions
   4. Tabs
   5. Review modal + star rating + form validation
   6. Ripple effect
   7. Scroll reveal
   8. Toast notifications
   9. Init
   ========================================================================== */

(function () {
    'use strict';

    /* ========================================================================
       1. CONFIG & STATE
       ======================================================================== */

    // The school ID would normally come from the URL, e.g. ?id=123 or /schools/123
    const SCHOOL_ID = new URLSearchParams(window.location.search).get('id') || '1';

    const API = {
        schoolDetails: (id) => `/api/schools/${id}`,
        schoolReviews: (id) => `/api/schools/${id}/reviews`,
        postReview: () => `/api/reviews`,
    };

    // In-memory app state
    const state = {
        school: null,
        reviews: [],
        selectedRating: 0,
    };

    /* ========================================================================
       2. API LAYER
       ======================================================================== */

    /**
     * Fetch full school details from the backend.
     * Endpoint: GET /api/schools/:id
     */
    async function fetchSchoolDetails(id) {
        const response = await fetch(API.schoolDetails(id));
        if (!response.ok) {
            throw new Error(`Failed to load school details (status ${response.status})`);
        }
        return response.json();
    }

    /**
     * Fetch reviews for a school.
     * Endpoint: GET /api/schools/:id/reviews
     */
    async function fetchSchoolReviews(id) {
        const response = await fetch(API.schoolReviews(id));
        if (!response.ok) {
            throw new Error(`Failed to load reviews (status ${response.status})`);
        }
        return response.json();
    }

    /**
     * Submit a new review to the backend.
     * Endpoint: POST /api/reviews
     */
    async function postReview(payload) {
        const response = await fetch(API.postReview(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (!response.ok) {
            throw new Error(`Failed to submit review (status ${response.status})`);
        }
        return response.json();
    }

    /**
     * Temporary local fallback data used only while there is no live backend.
     * Remove this once /api/schools/:id is connected — loadSchoolDetails()
     * already tries the real endpoint first.
     */
    function getMockSchoolData() {
        return {
            id: SCHOOL_ID,
            name: 'St. Andrews Academy',
            coverImage: 'image/school-cover.jpg',
            logo: 'image/school-logo.jpg',
            rating: 5,
            reviewsCount: 128,
            address: 'Kensington, London, United Kingdom',
            fullAddress: '12 Kensington Gardens, London W8',
            headline: 'Nurturing Excellence Since 1892',
            description:
                'St. Andrews International Academy is a premier co-educational day and boarding school located in the heart of London. We offer a world-class education that balances academic rigor with personal growth, fostering a community of globally-minded learners. Our curriculum is designed to challenge students to think critically, communicate effectively, and lead with empathy in an ever-changing world.',
            stats: [
                { icon: 'students', value: '850+', label: 'Students' },
                { icon: 'ratio', value: '1:8', label: 'Teacher Ratio' },
                { icon: 'globe', value: '45', label: 'Nationalities' },
                { icon: 'award', value: 'A+', label: 'Academic Rating' },
            ],
            gallery: [
                { url: 'image/science-lab.jpg', alt: 'Students in science lab' },
                { url: 'image/library.jpg', alt: 'School library' },
                { url: 'image/swimming-pool.jpg', alt: 'Swimming pool' },
            ],
            totalPhotosCount: 28,
            fees: {
                amount: '£28,500',
                perks: [
                    'Boarding Options Available',
                    'Full IB Diploma Program',
                    'Scholarship Programs',
                ],
                nextOpenDay: 'Oct 15, 2024',
            },
            admissions: {
                name: 'Sarah Jenkins',
                role: 'Senior Admissions Manager',
                photo: 'image/admissions-officer.jpg',
            },
            contact: {
                phone: 'tel:+442012345678',
                website: 'https://example.com',
                email: 'mailto:admissions@example.com',
            },
        };
    }

    function getMockReviews() {
        return [
            { id: 1, name: 'Amelia Clarke', rating: 5, text: 'Wonderful pastoral care and an academically rigorous environment. Our daughter has thrived here.', date: '2024-05-02' },
            { id: 2, name: 'James Whitfield', rating: 4, text: 'Excellent facilities and dedicated teachers. Communication with parents could be a touch more frequent.', date: '2024-04-18' },
            { id: 3, name: 'Priya Nair', rating: 5, text: 'The IB program is outstanding and the boarding house staff are incredibly caring.', date: '2024-03-30' },
        ];
    }

    /* ========================================================================
       3. RENDER FUNCTIONS
       ======================================================================== */

    const STAT_ICONS = {
        students: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
        ratio: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="17" y1="11" x2="23" y2="11"/></svg>',
        globe: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/></svg>',
        award: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="m9 13.5-1.5 7L12 18l4.5 2.5-1.5-7"/></svg>',
    };

    /**
     * Build a star-rating string, e.g. ★★★★☆
     */
    function buildStarsMarkup(rating, max = 5) {
        let markup = '';
        for (let i = 1; i <= max; i++) {
            markup += i <= Math.round(rating)
                ? '★'
                : '<span class="star-empty">★</span>';
        }
        return markup;
    }

    function formatDate(isoDate) {
        try {
            return new Date(isoDate).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            });
        } catch (e) {
            return isoDate;
        }
    }

    /**
     * Render all school data into the DOM once fetched.
     */
    function renderSchool(school) {
        document.title = `${school.name} | SchoolHub`;

        // Hero
        const coverImg = document.getElementById('coverImage');
        coverImg.src = school.coverImage;
        coverImg.alt = `${school.name} campus`;

        const logoWrap = document.getElementById('schoolLogoWrap');
        const logoImg = document.getElementById('schoolLogo');
        logoImg.src = school.logo;
        logoImg.alt = `${school.name} logo`;
        logoWrap.classList.remove('skeleton');

        document.getElementById('heroStars').innerHTML = buildStarsMarkup(school.rating);
        document.getElementById('heroReviewsCount').textContent = `(${school.reviewsCount} Reviews)`;
        document.getElementById('schoolName').textContent = school.name;
        document.getElementById('schoolAddress').textContent = school.address;

        // Contact icons
        const contactLinks = document.querySelectorAll('#heroContactIcons [data-contact]');
        contactLinks.forEach((link) => {
            const key = link.getAttribute('data-contact');
            if (school.contact && school.contact[key]) {
                link.href = school.contact[key];
            }
        });

        // Overview
        document.getElementById('overviewTitle').textContent = school.headline;
        document.getElementById('overviewDescription').textContent = school.description;
        document.getElementById('locationAddress').textContent = school.fullAddress;

        // Stats grid
        const statsGrid = document.getElementById('statsGrid');
        statsGrid.innerHTML = school.stats.map((stat) => `
      <div class="stat-card">
        <div class="stat-icon">${STAT_ICONS[stat.icon] || ''}</div>
        <div class="stat-value">${stat.value}</div>
        <div class="stat-label">${stat.label}</div>
      </div>
    `).join('');

        // Campus life gallery (overview preview: first 3 + "more photos" tile)
        const campusLifeGrid = document.getElementById('campusLifeGrid');
        const galleryItemsHtml = school.gallery.slice(0, 3).map((item) => `
      <div class="gallery-item">
        <img src="${item.url}" alt="${item.alt}" loading="lazy">
      </div>
    `).join('');
        const morePhotosCount = Math.max(school.totalPhotosCount - school.gallery.length, 0);
        campusLifeGrid.innerHTML = galleryItemsHtml + `
      <div class="gallery-item more-photos" id="morePhotosTile" tabindex="0" role="button" aria-label="View all photos">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
        <span>${morePhotosCount}+ More Photos</span>
      </div>
    `;

        document.getElementById('morePhotosTile').addEventListener('click', () => {
            switchTab('gallery');
        });

        // Full gallery tab
        const galleryFullGrid = document.getElementById('galleryFullGrid');
        galleryFullGrid.innerHTML = school.gallery.map((item) => `
      <div class="gallery-item">
        <img src="${item.url}" alt="${item.alt}" loading="lazy">
      </div>
    `).join('');

        // Sidebar — fees
        document.getElementById('feesAmount').textContent = school.fees.amount;
        document.getElementById('feesPerks').innerHTML = school.fees.perks.map((perk) => `
      <li>
        <span class="perk-icon">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>
        </span>
        ${perk}
      </li>
    `).join('');
        document.getElementById('nextOpenDay').textContent = `Next Open Day: ${school.fees.nextOpenDay}`;

        // Sidebar — admissions
        document.getElementById('admissionsPhoto').src = school.admissions.photo;
        document.getElementById('admissionsPhoto').alt = school.admissions.name;
        document.getElementById('admissionsName').textContent = school.admissions.name;
        document.getElementById('admissionsRole').textContent = school.admissions.role;

        // Reviews summary (used in Reviews tab)
        const summaryEl = document.getElementById('reviewsSummary');
        summaryEl.innerHTML = `
      <span class="summary-score">${school.rating.toFixed(1)}</span>
      <div class="summary-meta">
        <span class="stars">${buildStarsMarkup(school.rating)}</span>
        <p>${school.reviewsCount} reviews</p>
      </div>
    `;

        // Reveal animated elements now that content exists
        initScrollReveal();
    }

    /**
     * Render the list of reviews into the Reviews tab.
     */
    function renderReviews(reviews) {
        const listEl = document.getElementById('reviewsList');
        const loadingEl = document.getElementById('reviewsLoading');
        loadingEl.classList.remove('visible');

        if (!reviews || reviews.length === 0) {
            listEl.innerHTML = '<p class="reviews-empty">No reviews yet. Be the first to share your experience.</p>';
            return;
        }

        listEl.innerHTML = reviews.map((review) => `
      <article class="review-card">
        <div class="review-card-head">
          <span class="review-author">${escapeHtml(review.name)}</span>
          <span class="review-date">${formatDate(review.date)}</span>
        </div>
        <span class="stars">${buildStarsMarkup(review.rating)}</span>
        <p class="review-text">${escapeHtml(review.text)}</p>
      </article>
    `).join('');
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    /**
     * Prepend a freshly submitted review to the top of the list (optimistic UI).
     */
    function prependReview(review) {
        state.reviews.unshift(review);
        renderReviews(state.reviews);
    }

    /* ========================================================================
       LOADERS — orchestrate fetch + render, with graceful fallback
       ======================================================================== */

    async function loadSchoolDetails() {
        try {
            const school = await fetchSchoolDetails(SCHOOL_ID);
            state.school = school;
            renderSchool(school);
        } catch (error) {
            // No backend connected yet — fall back to local demo data so the
            // page remains fully functional during front-end development.
            console.warn('[loadSchoolDetails] Falling back to mock data:', error.message);
            const mockSchool = getMockSchoolData();
            state.school = mockSchool;
            renderSchool(mockSchool);
        }
    }

    async function loadReviews() {
        const loadingEl = document.getElementById('reviewsLoading');
        loadingEl.classList.add('visible');

        try {
            const reviews = await fetchSchoolReviews(SCHOOL_ID);
            state.reviews = reviews;
            renderReviews(reviews);
        } catch (error) {
            console.warn('[loadReviews] Falling back to mock data:', error.message);
            const mockReviews = getMockReviews();
            state.reviews = mockReviews;
            renderReviews(mockReviews);
        }
    }

    /* ========================================================================
       4. TABS
       ======================================================================== */

    function switchTab(tabName) {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const panels = document.querySelectorAll('.tab-panel');

        tabButtons.forEach((btn) => {
            const isActive = btn.dataset.tab === tabName;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });

        panels.forEach((panel) => {
            panel.classList.toggle('active', panel.id === `panel-${tabName}`);
        });

        // Scroll the selected tab into view on small screens
        const activeBtn = document.getElementById(`tab-${tabName}`);
        if (activeBtn) {
            activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }

        // Re-trigger scroll reveal for newly visible panel content
        requestAnimationFrame(initScrollReveal);
    }

    function initTabs() {
        const tabsNav = document.getElementById('tabsNav');
        tabsNav.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            switchTab(btn.dataset.tab);
        });
    }

    /* ========================================================================
       5. REVIEW MODAL + STAR RATING + FORM VALIDATION
       ======================================================================== */

    function openReviewModal() {
        const overlay = document.getElementById('reviewModalOverlay');
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        document.getElementById('reviewName').focus();
    }

    function closeReviewModal() {
        const overlay = document.getElementById('reviewModalOverlay');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        resetReviewForm();
    }

    function resetReviewForm() {
        const form = document.getElementById('reviewForm');
        form.reset();
        state.selectedRating = 0;
        updateStarDisplay(0);
        clearFormErrors();
    }

    function clearFormErrors() {
        ['errorName', 'errorEmail', 'errorRating', 'errorText'].forEach((id) => {
            document.getElementById(id).textContent = '';
        });
        document.querySelectorAll('.form-group input, .form-group textarea').forEach((el) => {
            el.classList.remove('invalid');
        });
    }

    function updateStarDisplay(rating) {
        document.querySelectorAll('.star-input').forEach((star) => {
            const value = Number(star.dataset.value);
            star.classList.toggle('selected', value <= rating);
        });
    }

    function initStarRating() {
        const starContainer = document.getElementById('starRatingInput');

        starContainer.addEventListener('click', (e) => {
            const star = e.target.closest('.star-input');
            if (!star) return;
            state.selectedRating = Number(star.dataset.value);
            updateStarDisplay(state.selectedRating);
            document.getElementById('errorRating').textContent = '';
        });

        starContainer.addEventListener('mouseover', (e) => {
            const star = e.target.closest('.star-input');
            if (!star) return;
            const hoverValue = Number(star.dataset.value);
            document.querySelectorAll('.star-input').forEach((s) => {
                s.classList.toggle('hovered', Number(s.dataset.value) <= hoverValue);
            });
        });

        starContainer.addEventListener('mouseleave', () => {
            document.querySelectorAll('.star-input').forEach((s) => s.classList.remove('hovered'));
        });

        // Keyboard support: arrow keys adjust rating
        starContainer.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                state.selectedRating = Math.min(state.selectedRating + 1, 5);
                updateStarDisplay(state.selectedRating);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                state.selectedRating = Math.max(state.selectedRating - 1, 0);
                updateStarDisplay(state.selectedRating);
            }
        });
    }

    function validateReviewForm(data) {
        let isValid = true;
        clearFormErrors();

        if (!data.fullName || data.fullName.trim().length < 2) {
            document.getElementById('errorName').textContent = 'Please enter your full name.';
            document.getElementById('reviewName').classList.add('invalid');
            isValid = false;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!data.email || !emailPattern.test(data.email)) {
            document.getElementById('errorEmail').textContent = 'Please enter a valid email address.';
            document.getElementById('reviewEmail').classList.add('invalid');
            isValid = false;
        }

        if (!data.rating || data.rating < 1) {
            document.getElementById('errorRating').textContent = 'Please select a star rating.';
            isValid = false;
        }

        if (!data.reviewText || data.reviewText.trim().length < 10) {
            document.getElementById('errorText').textContent = 'Please write at least 10 characters.';
            document.getElementById('reviewText').classList.add('invalid');
            isValid = false;
        }

        return isValid;
    }

    function initReviewModal() {
        document.getElementById('addReviewBtn').addEventListener('click', openReviewModal);
        document.getElementById('modalCloseBtn').addEventListener('click', closeReviewModal);

        document.getElementById('reviewModalOverlay').addEventListener('click', (e) => {
            if (e.target.id === 'reviewModalOverlay') closeReviewModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && document.getElementById('reviewModalOverlay').classList.contains('open')) {
                closeReviewModal();
            }
        });

        initStarRating();

        const form = document.getElementById('reviewForm');
        form.addEventListener('submit', handleReviewSubmit);
    }

    async function handleReviewSubmit(e) {
        e.preventDefault();

        const formData = {
            fullName: document.getElementById('reviewName').value,
            email: document.getElementById('reviewEmail').value,
            rating: state.selectedRating,
            reviewText: document.getElementById('reviewText').value,
        };

        if (!validateReviewForm(formData)) {
            return;
        }

        const submitBtn = document.getElementById('submitReviewBtn');
        const btnLabel = submitBtn.querySelector('.btn-label');
        const spinner = submitBtn.querySelector('.spinner-btn');

        submitBtn.disabled = true;
        btnLabel.textContent = 'Submitting…';
        spinner.hidden = false;

        const payload = {
            schoolId: SCHOOL_ID,
            name: formData.fullName.trim(),
            email: formData.email.trim(),
            rating: formData.rating,
            text: formData.reviewText.trim(),
        };

        try {
            await postReview(payload);
            prependReview({ ...payload, id: Date.now(), date: new Date().toISOString() });
            showToast('Thank you! Your review has been submitted.');
            closeReviewModal();
        } catch (error) {
            // Backend not connected yet — still reflect the review locally
            // so the UI feels complete during front-end development.
            console.warn('[handleReviewSubmit] POST failed, applying optimistic update:', error.message);
            prependReview({ ...payload, id: Date.now(), date: new Date().toISOString() });
            showToast('Review saved locally (offline demo mode).');
            closeReviewModal();
        } finally {
            submitBtn.disabled = false;
            btnLabel.textContent = 'Submit Review';
            spinner.hidden = true;
        }
    }

    /* ========================================================================
       6. RIPPLE EFFECT
       ======================================================================== */

    function initRippleEffect() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn');
            if (!btn) return;

            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size = Math.max(rect.width, rect.height);

            ripple.className = 'ripple';
            ripple.style.width = ripple.style.height = `${size}px`;
            ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
            ripple.style.top = `${e.clientY - rect.top - size / 2}px`;

            btn.appendChild(ripple);
            window.setTimeout(() => ripple.remove(), 600);
        });
    }

    /* ========================================================================
       7. SCROLL REVEAL
       ======================================================================== */

    let revealObserver = null;

    function initScrollReveal() {
        if (!('IntersectionObserver' in window)) {
            document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
            return;
        }

        if (!revealObserver) {
            revealObserver = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        }

        document.querySelectorAll('.reveal:not(.in-view)').forEach((el) => {
            revealObserver.observe(el);
        });
    }

    /* ========================================================================
       8. TOAST NOTIFICATIONS
       ======================================================================== */

    let toastTimeout = null;

    function showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.toggle('error', type === 'error');
        toast.classList.add('visible');

        window.clearTimeout(toastTimeout);
        toastTimeout = window.setTimeout(() => {
            toast.classList.remove('visible');
        }, 3200);
    }

    /* ========================================================================
       9. MISC UI (newsletter, apply/compare buttons — demo feedback only)
       ======================================================================== */

    function initMiscUI() {
        // Every hook is optional: pages that include this script may not
        // render all of these elements, so guard each one before listening.
        const newsletterForm = document.getElementById('newsletterForm');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showToast('Subscribed! Watch your inbox for updates.');
                e.target.reset();
            });
        }

        const applyNowBtn = document.getElementById('applyNowBtn');
        if (applyNowBtn) {
            applyNowBtn.addEventListener('click', () => {
                showToast('Redirecting to the application form…');
            });
        }

        const compareSchoolBtn = document.getElementById('compareSchoolBtn');
        if (compareSchoolBtn) {
            compareSchoolBtn.addEventListener('click', () => {
                showToast('Added to your comparison list.');
            });
        }

        const bookTourLink = document.getElementById('bookTourLink');
        if (bookTourLink) {
            bookTourLink.addEventListener('click', (e) => {
                e.preventDefault();
                showToast('Opening tour booking calendar…');
            });
        }

        const visitCampusBtn = document.getElementById('visitCampusBtn');
        if (visitCampusBtn) {
            visitCampusBtn.addEventListener('click', () => {
                showToast('Opening campus map…');
            });
        }
    }

    /* ========================================================================
       10. INIT
       ======================================================================== */

    function init() {
        initTabs();
        initReviewModal();
        initRippleEffect();
        initMiscUI();

        loadSchoolDetails();
        loadReviews();

        // Load reviews when the Reviews tab is opened for the first time
        // (already loaded above; this keeps things simple and always fresh).
        document.getElementById('tab-reviews').addEventListener('click', () => {
            if (state.reviews.length === 0) {
                loadReviews();
            }
        });

        initScrollReveal();
    }

    document.addEventListener('DOMContentLoaded', init);
})();
