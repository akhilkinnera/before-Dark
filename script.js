function scrollGrid(amount) {
    const container = document.getElementById('cardContainer');
    container.scrollBy({ left: amount, behavior: 'smooth' });
}

document.addEventListener('DOMContentLoaded', () => {
    // Header Scroll Effect
    const header = document.getElementById('mainHeader');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Slider Logic
    const slides = document.querySelectorAll('.slide');
    const nextBtn = document.getElementById('nextSlide');
    const prevBtn = document.getElementById('prevSlide');
    let currentSlide = 0;
    const totalSlides = slides.length;
    let slideInterval;

    function showSlide(index) {
        if (index >= totalSlides) index = 0;
        if (index < 0) index = totalSlides - 1;
        slides[currentSlide].classList.remove('active');
        currentSlide = index;
        slides[currentSlide].classList.add('active');
    }

    function nextSlide() { showSlide(currentSlide + 1); }
    function prevSlide() { showSlide(currentSlide - 1); }

    if (nextBtn && prevBtn) {
        nextBtn.addEventListener('click', () => { nextSlide(); resetInterval(); });
        prevBtn.addEventListener('click', () => { prevSlide(); resetInterval(); });
    }

    function startInterval() { slideInterval = setInterval(nextSlide, 6000); }
    function resetInterval() { clearInterval(slideInterval); startInterval(); }

    // Initial start
    startInterval();

    // Mobile Menu Logic
    const mobileBtn = document.querySelector('.mobile-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            const isHidden = window.getComputedStyle(navMenu).display === 'none';
            if (isHidden) {
                navMenu.style.display = 'flex';
                navMenu.style.flexDirection = 'column';
                navMenu.style.position = 'absolute';
                navMenu.style.top = '100%';
                navMenu.style.left = '0';
                navMenu.style.width = '100%';
                navMenu.style.background = 'var(--nau-blue)';
                navMenu.style.padding = '20px';
                navMenu.style.zIndex = '1000';
            } else {
                navMenu.style.display = 'none';
                if (window.innerWidth > 1024) navMenu.style.display = '';
            }
        });
    }

    // Scroll Animation Observer with Fallback
    const cards = document.querySelectorAll('.card, .featured-story, .player-card, .metric-box');

    // Safety: If observer fails or doesn't fire, reveal everything after 1s
    setTimeout(() => {
        cards.forEach(card => {
            if (getComputedStyle(card).opacity === '0') {
                card.style.opacity = '1';
            }
        });
    }, 1500);

    if ('IntersectionObserver' in window) {
        const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        cards.forEach(card => {
            card.style.opacity = '0'; // Only hide if we have observer support
            observer.observe(card);
        });
    }
    // Stats Counter Animation
    const stats = document.querySelectorAll('.metric-value');

    const animateValue = (obj, start, end, duration) => {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            // EaseOutExpo function for that "Apple" pop
            const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);

            // Handle percentage or currency signs
            let value = Math.floor(easeProgress * (end - start) + start);

            // Re-append suffix if originally present (simplistic check)
            if (obj.dataset.suffix) value += obj.dataset.suffix;
            if (obj.dataset.prefix) value = obj.dataset.prefix + value;

            obj.innerHTML = value;
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    const statsObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const rawText = target.innerText;

                // Parse the number, prefix ($), and suffix (+/%)
                let prefix = rawText.includes('$') ? '$' : '';
                let suffix = rawText.includes('%') ? '%' : (rawText.includes('+') ? '+' : '');
                let endValue = parseInt(rawText.replace(/[^0-9]/g, ''));

                if (!isNaN(endValue)) {
                    // Store layout data for reconstruction
                    target.dataset.prefix = prefix;
                    target.dataset.suffix = suffix;
                    animateValue(target, 0, endValue, 2000); // 2 second duration
                }

                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    stats.forEach(stat => {
        statsObserver.observe(stat);
    });
});