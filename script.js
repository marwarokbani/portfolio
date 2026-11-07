document.addEventListener('DOMContentLoaded', () => {
    // --- Barre de navigation collante & Effet de scroll ---
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Menu Mobile Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    const toggleMenu = () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
        document.body.classList.toggle('overflow-hidden'); // Empêcher le scroll en arrière-plan
    };

    hamburger.addEventListener('click', toggleMenu);

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });

    // --- Indicateur de Section Active au Défilement (Scrollspy) ---
    const sections = document.querySelectorAll('section');
    
    const scrollActive = () => {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            const navLink = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

            if (navLink) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    navLink.classList.add('active');
                } else {
                    navLink.classList.remove('active');
                }
            }
        });
    };

    window.addEventListener('scroll', scrollActive);

    // --- Filtrage des Projets (Dynamic Gallery Filter) ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Retirer la classe active de tous les boutons et l'ajouter au bouton cliqué
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category').split(' ');
                
                if (filterValue === 'all' || categories.includes(filterValue)) {
                    card.classList.remove('hide');
                    card.classList.add('show');
                } else {
                    card.classList.remove('show');
                    card.classList.add('hide');
                }
            });
        });
    });

    // --- Formulaire de Contact : envoi par e-mail via FormSubmit ---
    const contactForm = document.getElementById('contactForm');
    const formNotification = document.getElementById('formNotification');
    const notificationIcon = formNotification.querySelector('.notification-icon');
    const notificationTitle = formNotification.querySelector('.notification-title');
    const notificationDesc = formNotification.querySelector('.notification-desc');
    const closeNotificationBtn = document.getElementById('closeNotification');

    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Récupérer les données du formulaire
            const formData = new FormData(contactForm);

            // Champ piège rempli : c'est un robot, on ignore silencieusement
            if (formData.get('_honey')) return;

            // Validation client rapide
            const email = formData.get('email');
            const message = formData.get('message');

            if (!email || !message) {
                showNotification(
                    'error',
                    'Oups !',
                    'Veuillez remplir les champs obligatoires (Email et Message).'
                );
                return;
            }

            // Changer le bouton de soumission en état de chargement
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Envoi en cours... <span class="spinner"></span>';

            // Contenu de l'e-mail reçu : nom, adresse, objet et message du visiteur
            const payload = {
                'Nom': formData.get('name'),
                'Email': email,
                'Objet': formData.get('msg_subject'),
                'Message': message,
                email: email,                 // permet de répondre directement au visiteur
                _subject: `Portfolio — ${formData.get('msg_subject')} (de ${formData.get('name')})`,
                _template: 'table',
                _captcha: 'false'
            };

            // Envoi vers FormSubmit, qui transmet le message par e-mail
            fetch(`https://formsubmit.co/ajax/${contactForm.dataset.recipient}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload)
            })
            .then(async (response) => {
                let json = await response.json().catch(() => ({}));
                if (response.ok && String(json.success) === 'true') {
                    // Succès de l'envoi
                    showNotification(
                        'success',
                        'Message Envoyé !',
                        'Merci pour votre message. Je vous recontacterai dans les plus brefs délais.'
                    );
                    contactForm.reset();
                } else {
                    // Erreur retournée par l'API
                    showNotification(
                        'error',
                        'Échec de l\'envoi',
                        json.message || 'Une erreur est survenue lors de l\'envoi du message.'
                    );
                }
            })
            .catch(error => {
                // Erreur réseau
                console.error(error);
                showNotification(
                    'error',
                    'Erreur Réseau',
                    'Impossible de joindre le service de messagerie. Vérifiez votre connexion.'
                );
            })
            .finally(() => {
                // Rétablir le bouton
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;
            });
        });
    }

    // Afficher la modale de notification
    function showNotification(type, title, desc) {
        notificationIcon.className = 'notification-icon'; // reset
        notificationIcon.classList.add(type);
        
        if (type === 'success') {
            notificationIcon.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            `;
        } else {
            notificationIcon.innerHTML = `
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            `;
        }

        notificationTitle.textContent = title;
        notificationDesc.textContent = desc;
        formNotification.classList.add('show');
    }

    // Fermer la modale de notification
    if (closeNotificationBtn) {
        closeNotificationBtn.addEventListener('click', () => {
            formNotification.classList.remove('show');
        });
    }

    // --- Visionneuse d'images (captures de projets et certificats) ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const prevBtn = lightbox.querySelector('.lightbox-nav.prev');
    const nextBtn = lightbox.querySelector('.lightbox-nav.next');
    let gallery = [];
    let galleryIndex = 0;

    const showImage = (index) => {
        galleryIndex = (index + gallery.length) % gallery.length;
        const img = gallery[galleryIndex];
        lightboxImage.src = img.src;
        lightboxImage.alt = img.alt;
        lightboxCaption.textContent = img.dataset.caption || img.alt;
        prevBtn.hidden = nextBtn.hidden = gallery.length < 2;
    };

    const openLightbox = (img) => {
        gallery = Array.from(document.querySelectorAll(`[data-lightbox="${img.dataset.lightbox}"]`));
        showImage(gallery.indexOf(img));
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('overflow-hidden');
    };

    const closeLightbox = () => {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('overflow-hidden');
    };

    document.querySelectorAll('[data-lightbox]').forEach(img => {
        img.addEventListener('click', () => openLightbox(img));
    });
    prevBtn.addEventListener('click', () => showImage(galleryIndex - 1));
    nextBtn.addEventListener('click', () => showImage(galleryIndex + 1));
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('open')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft' && gallery.length > 1) showImage(galleryIndex - 1);
        if (e.key === 'ArrowRight' && gallery.length > 1) showImage(galleryIndex + 1);
    });

    // --- Animation au Défilement (Intersection Observer pour Micro-Animations) ---
    const animatedElements = document.querySelectorAll('.timeline-item, .project-card, .skills-category, .contact-info-card, .contact-form-wrapper');
    
    const observerOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    };

    const revealOnScroll = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // On applique une animation d'apparition douce
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    animatedElements.forEach(el => {
        // État initial avant animation
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        revealOnScroll.observe(el);
    });
});
