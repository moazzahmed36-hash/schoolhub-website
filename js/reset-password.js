(function () {
  'use strict';

  var form = document.getElementById('resetForm');
  var errorEl = document.getElementById('formError');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('email').value.trim();

    if (!email) {
      if (errorEl) {
        errorEl.textContent = 'Please enter your email address.';
        errorEl.classList.remove('hidden');
      }
      return;
    }

    if (errorEl) errorEl.classList.add('hidden');
    window.location.href = './email-sent.html';
  });
})();
