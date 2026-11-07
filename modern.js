// Couche « moderne » : effets dynamiques du portfolio (chargée après script.js)
document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

    // --- Barre de progression de lecture + bouton retour en haut ---
    const progress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const onScroll = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        progress.style.transform = `scaleX(${max > 0 ? doc.scrollTop / max : 0})`;
        backToTop.classList.toggle('show', doc.scrollTop > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // --- Halo qui suit la souris ---
    if (finePointer && !reduceMotion) {
        const glow = document.getElementById('cursorGlow');
        document.body.classList.add('has-pointer');
        window.addEventListener('pointermove', (e) => {
            glow.style.setProperty('--x', `${e.clientX}px`);
            glow.style.setProperty('--y', `${e.clientY}px`);
        }, { passive: true });
    }

    // --- Lumière qui suit la souris sur les cartes ---
    document.querySelectorAll('.project-card, .exp-card, .skills-category, .certif-card').forEach(card => {
        card.classList.add('fx-card');
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });

    // --- Texte qui s'écrit tout seul dans l'accueil ---
    const typed = document.querySelector('.typed');
    if (typed && !reduceMotion) {
        const words = typed.dataset.words.split('|');
        let wordIndex = 0;
        let charIndex = words[0].length;
        let deleting = true;
        const tick = () => {
            const word = words[wordIndex];
            typed.textContent = word.slice(0, charIndex);
            let delay = deleting ? 35 : 70;
            if (deleting && charIndex === 0) {
                deleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                delay = 300;
            } else if (!deleting && charIndex === words[wordIndex].length) {
                deleting = true;
                delay = 1900;
            } else {
                charIndex += deleting ? -1 : 1;
            }
            setTimeout(tick, delay);
        };
        setTimeout(tick, 2200);
    }

    // --- Compteurs animés ---
    const animateCount = (el) => {
        const target = parseInt(el.dataset.count, 10);
        const duration = 1500;
        const start = performance.now();
        const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    if (!reduceMotion) {
        const countObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });
        document.querySelectorAll('[data-count]').forEach(el => {
            el.textContent = '0';
            countObserver.observe(el);
        });
    }

    // --- Bandeau des technologies : on double le contenu pour une boucle sans coupure ---
    const track = document.querySelector('.marquee-track');
    if (track) {
        Array.from(track.children).forEach(item => {
            const copy = item.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            track.appendChild(copy);
        });
    }

    // --- Titres de section : numéro + soulignement animé ---
    const labels = { about: 'Profil', experience: 'Parcours', projects: 'Réalisations', skills: 'Savoir-faire', contact: 'Contact' };
    const headerObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('in');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    document.querySelectorAll('section[id] .section-header').forEach((header, index) => {
        const id = header.closest('section').id;
        const eyebrow = document.createElement('span');
        eyebrow.className = 'eyebrow';
        eyebrow.textContent = `${String(index + 1).padStart(2, '0')} · ${labels[id] || ''}`;
        header.prepend(eyebrow);
        headerObserver.observe(header);
    });

    // --- Apparition en cascade des cartes (projets, compétences) ---
    document.querySelectorAll('.projects-grid, .skills-grid').forEach(grid => {
        Array.from(grid.children).forEach((el, i) => {
            el.style.transitionDelay = `${(i % 3) * 100}ms`;
            // Après l'apparition, on retire le délai pour que le survol reste instantané
            el.addEventListener('transitionend', () => { el.style.transitionDelay = '0ms'; }, { once: true });
        });
    });
});
