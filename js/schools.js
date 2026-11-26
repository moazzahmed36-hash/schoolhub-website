/* ==========================================================================
   SCHOOLHUB — SCHOOLS DIRECTORY PAGE
   schools.js — Vanilla JS, no frameworks/dependencies
   ==========================================================================
   - "View Details" buttons open the school details page
   - Search field + "Apply Filters" filter the cards by school name
   - Category chips toggle active state
   - Favorite (heart) buttons toggle on/off
   - Pagination buttons switch the active page
   - "Clear All" hides the comparison sticky bar
   ========================================================================== */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    /* ---------- View Details buttons ---------- */
    var detailButtons = document.querySelectorAll('.btn-details');
    detailButtons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        window.location.href = './school-details.html?id=' + (index + 1);
      });
    });

    /* ---------- Search filtering ---------- */
    var searchField = document.querySelector('.main-search-field');
    var applyBtn = document.querySelector('.btn-search');

    function filterCards() {
      var query = (searchField ? searchField.value : '').trim().toLowerCase();
      var visibleCount = 0;

      document.querySelectorAll('.school-card').forEach(function (card) {
        var titleEl = card.querySelector('.card-title');
        var title = titleEl ? titleEl.textContent.toLowerCase() : '';
        var match = !query || title.indexOf(query) !== -1;
        card.style.display = match ? '' : 'none';
        if (match) visibleCount++;
      });

      return visibleCount;
    }

    if (searchField) {
      searchField.addEventListener('input', filterCards);
      searchField.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          filterCards();
        }
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', filterCards);
    }

    /* ---------- Filter buttons (City / Curriculum) ---------- */
    document.querySelectorAll('.filter-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.classList.toggle('active');
        if (searchField) searchField.focus();
      });
    });

    /* ---------- Category chips ---------- */
    document.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        var isActive = chip.classList.contains('active');
        document.querySelectorAll('.chip').forEach(function (c) {
          c.classList.remove('active');
          c.classList.add('inactive');
        });
        if (!isActive) {
          chip.classList.add('active');
          chip.classList.remove('inactive');
        }
      });
    });

    /* ---------- Favorite (heart) buttons ---------- */
    document.querySelectorAll('.card-favorite-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var icon = btn.querySelector('.material-symbols-outlined');
        var isFav = btn.classList.toggle('favorited');
        if (icon) {
          icon.style.fontVariationSettings = isFav ? "'FILL' 1" : "'FILL' 0";
          icon.style.color = isFav ? '#e11d48' : '';
        }
      });
    });

    /* ---------- Pagination ---------- */
    var pageButtons = document.querySelectorAll('.pagination .page-btn');
    pageButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (btn.querySelector('.material-symbols-outlined')) return; // arrows: demo only
        pageButtons.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
      });
    });

    /* ---------- Comparison sticky bar ---------- */
    var clearBtn = document.querySelector('.sticky-bar .btn-text-only');
    var stickyBar = document.getElementById('comparison-bar');
    if (clearBtn && stickyBar) {
      clearBtn.addEventListener('click', function () {
        stickyBar.style.display = 'none';
      });
    }
  });
})();
