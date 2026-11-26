(function () {
  'use strict';

  var resendBtn = document.getElementById('resendBtn');
  if (resendBtn) {
    resendBtn.addEventListener('click', function () {
      var originalText = resendBtn.innerHTML;
      resendBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">check_circle</span> Email Resent!';
      resendBtn.disabled = true;

      setTimeout(function () {
        resendBtn.innerHTML = originalText;
        resendBtn.disabled = false;
      }, 3000);
    });
  }
})();
