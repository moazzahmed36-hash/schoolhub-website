(function () {
  'use strict';

  function checkStrength(val) {
    var b1 = document.getElementById('bar-1');
    var b2 = document.getElementById('bar-2');
    var b3 = document.getElementById('bar-3');
    var b4 = document.getElementById('bar-4');
    var txt = document.getElementById('strength-text');

    [b1, b2, b3, b4].forEach(function (b) {
      b.className = 'strength-bar flex-1 h-1 bg-slate-200';
    });

    if (!val) {
      txt.innerText = 'Password strength';
      return;
    }

    var score = 0;
    if (val.length >= 6) score++;
    if (val.length >= 10) score++;
    if (/[A-Z]/.test(val) && /[0-9]/.test(val)) score++;
    if (/[^A-Za-z0-9]/.test(val)) score++;

    if (score === 1) {
      b1.classList.replace('bg-slate-200', 'bg-red-500');
      txt.innerText = 'Weak Password';
    } else if (score === 2) {
      b1.classList.replace('bg-slate-200', 'bg-amber-500');
      b2.classList.replace('bg-slate-200', 'bg-amber-500');
      txt.innerText = 'Medium Password';
    } else if (score === 3) {
      b1.classList.replace('bg-slate-200', 'bg-emerald-500');
      b2.classList.replace('bg-slate-200', 'bg-emerald-500');
      b3.classList.replace('bg-slate-200', 'bg-emerald-500');
      txt.innerText = 'Strong Password';
    } else if (score === 4) {
      b1.classList.replace('bg-slate-200', 'bg-[#00BFA5]');
      b2.classList.replace('bg-slate-200', 'bg-[#00BFA5]');
      b3.classList.replace('bg-slate-200', 'bg-[#00BFA5]');
      b4.classList.replace('bg-slate-200', 'bg-[#00BFA5]');
      txt.innerText = 'Excellent Secure Key';
    }
  }

  window.checkStrength = checkStrength;

  function handleUpdate(e) {
    e.preventDefault();
    var newPass = document.getElementById('new-password').value;
    var confirmPass = document.getElementById('confirm-password').value;
    var formCard = document.getElementById('form-card');
    var successCard = document.getElementById('success-card');

    if (newPass !== confirmPass) {
      alert('Passwords do not match!');
      return;
    }

    if (newPass.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    formCard.classList.add('hidden');
    successCard.classList.remove('hidden');
    successCard.classList.remove('scale-95', 'opacity-0');
  }

  window.handleUpdate = handleUpdate;
})();
