document.addEventListener('DOMContentLoaded', function () {

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            navLinks.forEach(l => l.style.color = '');
            this.style.color = '#14866d';
        });
    });

    const subscribeBtn = document.querySelector('.footer-box button');
    const emailInput = document.querySelector('.footer-box input');
    if (subscribeBtn && emailInput) {
        subscribeBtn.addEventListener('click', function () {
            const email = emailInput.value.trim();
            if (email && email.includes('@')) {
                alert('Thank you for subscribing!');
                emailInput.value = '';
            } else {
                alert('Please enter a valid email address.');
            }
        });
    }

    const contactCards = document.querySelectorAll('.card');
    contactCards.forEach(card => {
        card.addEventListener('click', function () {
            const span = this.querySelector('span');
            if (span) {
                navigator.clipboard.writeText(span.textContent)
                    .then(() => {
                        const original = this.style.transform;
                        this.style.transform = 'scale(0.97)';
                        setTimeout(() => this.style.transform = original, 150);
                    })
                    .catch(() => {});
            }
        });
    });

    const hero = document.querySelector('.hero');
    if (hero) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    hero.style.opacity = '1';
                    hero.style.transform = 'translateY(0)';
                }
            });
        }, { threshold: 0.1 });
        hero.style.opacity = '0';
        hero.style.transform = 'translateY(20px)';
        hero.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(hero);
    }

});
