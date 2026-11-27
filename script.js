// Запуск всех инициализаций после загрузки страницы
document.addEventListener('DOMContentLoaded', () => {
    loadHeader();
});

// Динамическая загрузка шапки сайта
async function loadHeader() {
    try {
        const response = await fetch('header.html?t=' + Date.now());
        const html = await response.text();
        const placeholder = document.getElementById('header-placeholder');
        
        if (placeholder) {
            placeholder.innerHTML = html;
            // Инициализируем функции, зависящие от хедера, сразу после его вставки
            highlightActiveLink();
            initBurgerMenu();
            initHeaderScroll();
        }
        
        // Запускаем остальные функции, не зависящие от хедера
        initSmoothScroll();
        initHeroFadeIn();
        initStatsCounter();
        initTimeline();
        initProgramAccordion();
        initOrganizersTabs();
        
    } catch (error) {
        console.error('Не удалось загрузить шапку сайта:', error);
    }
}

// Подсвечиваем активный пункт меню в зависимости от текущей страницы
function highlightActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const allLinks = document.querySelectorAll('.nav-menu a, .mobile-nav a, .footer-links a');

    allLinks.forEach(link => {
        const href = link.getAttribute('href').split('#')[0];
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
}

// Управление мобильным меню (бургер)
function initBurgerMenu() {
    const burgerBtn = document.querySelector('.burger-btn');
    const mobileMenu = document.querySelector('.mobile-menu');

    if (!burgerBtn || !mobileMenu) return;

    burgerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        burgerBtn.classList.toggle('active');
        mobileMenu.classList.toggle('open');
    });

    // Закрываем меню при клике на ссылку
    document.querySelectorAll('.mobile-nav a').forEach(link => {
        link.addEventListener('click', () => {
            burgerBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
        });
    });

    // Закрываем меню при клике вне его области
    document.addEventListener('click', (e) => {
        if (!burgerBtn.contains(e.target) && !mobileMenu.contains(e.target)) {
            burgerBtn.classList.remove('active');
            mobileMenu.classList.remove('open');
        }
    });
}

// Плавная прокрутка к якорным ссылкам
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"], a[href*="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            const currentPage = window.location.pathname.split('/').pop() || 'index.html';
            const linkPage = href.split('#')[0] || 'index.html';

            if (linkPage && linkPage !== currentPage && linkPage !== '') return;

            const targetId = href.includes('#') ? '#' + href.split('#')[1] : href;
            if (!targetId || targetId === '#') return;

            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                e.preventDefault();
                const header = document.getElementById('main-header');
                const headerHeight = header ? header.offsetHeight : 0;
                const targetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset - headerHeight - 20;

                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        });
    });
}

// Появление шапки при прокрутке страницы вниз
function initHeaderScroll() {
    const header = document.getElementById('main-header');
    if (!header) return;

    header.classList.remove('visible');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('visible');
        } else {
            header.classList.remove('visible');
        }
    });
}

// Плавное появление фонового логотипа на главном экране
function initHeroFadeIn() {
    const heroBg = document.querySelector('.hero-bg');
    if (heroBg) {
        setTimeout(() => heroBg.classList.add('visible'), 1000);
    }
}

// Анимация счётчиков в блоке статистики
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length === 0) return;

    let statsAnimated = false;

    function animateStats() {
        statNumbers.forEach(num => {
            const target = +num.getAttribute('data-target');
            const duration = 1000;
            const step = target / (duration / 16);
            let current = 0;

            const timer = setInterval(() => {
                current += step;
                if (current >= target) {
                    num.textContent = target.toLocaleString('ru-RU');
                    clearInterval(timer);
                } else {
                    num.textContent = Math.floor(current).toLocaleString('ru-RU');
                }
            }, 16);
        });
    }

    const aboutSection = document.getElementById('about');
    if (!aboutSection) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !statsAnimated) {
                statsAnimated = true;
                animateStats();
            }
        });
    }, { threshold: 0.3 });

    observer.observe(aboutSection);
}

// Бесконечная прокрутка таймлайна с возможностью скролла
function initTimeline() {
    const track = document.getElementById('timelineTrack');
    const container = document.querySelector('.timeline-container');
    if (!track || !container) return;

    function getSpeed() {
        const width = window.innerWidth;
        if (width <= 480) return 40;
        if (width <= 768) return 55;
        return 80;
    }

    let speed = getSpeed();
    let position = 0;
    let isPaused = false;
    let lastTime = 0;
    let setWidth = 0;

    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let startPosition = 0;
    let hasMoved = false;
    const MOVE_THRESHOLD = 10;

    // Дублируем элементы для создания эффекта бесконечности
    Array.from(track.children).forEach(item => {
        track.appendChild(item.cloneNode(true));
    });

    function calculateSetWidth() {
        const items = track.children;
        const halfCount = Math.floor(items.length / 2);
        let width = 0;
        for (let i = 0; i < halfCount; i++) {
            width += items[i].getBoundingClientRect().width;
        }
        const gap = parseFloat(getComputedStyle(track).gap) || 60;
        return width + gap * (halfCount - 1);
    }

    function wrapPosition() {
        if (position <= -setWidth) position += setWidth;
        else if (position > 0) position -= setWidth;
    }

    setWidth = calculateSetWidth();

    window.addEventListener('resize', () => {
        setWidth = calculateSetWidth();
        speed = getSpeed();
        wrapPosition();
    });

    function animate(currentTime) {
        if (!lastTime) lastTime = currentTime;
        const deltaTime = Math.min((currentTime - lastTime) / 1000, 0.1);
        lastTime = currentTime;

        if (!isDragging && !isPaused) {
            position -= speed * deltaTime;
            wrapPosition();
        }

        track.style.transform = `translateX(${position}px)`;
        requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);

    // Обработчики для мыши
    container.addEventListener('mouseenter', () => { if (!isDragging) isPaused = true; });
    container.addEventListener('mouseleave', () => { if (!isDragging) { isPaused = false; lastTime = 0; } });
    
    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        isPaused = true;
        startX = e.clientX;
        startY = e.clientY;
        startPosition = position;
        hasMoved = false;
        container.style.cursor = 'grabbing';
        e.preventDefault();
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        if (Math.abs(e.clientX - startX) > MOVE_THRESHOLD || Math.abs(e.clientY - startY) > MOVE_THRESHOLD) hasMoved = true;
        position = startPosition + (e.clientX - startX);
        wrapPosition();
    });

    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            isPaused = !hasMoved;
            lastTime = 0;
            container.style.cursor = 'grab';
        }
    });

    // Обработчики для сенсорных экранов
    container.addEventListener('touchstart', (e) => {
        isDragging = true;
        isPaused = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startPosition = position;
        hasMoved = false;
    }, { passive: true });

    container.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        if (Math.abs(e.touches[0].clientX - startX) > MOVE_THRESHOLD || Math.abs(e.touches[0].clientY - startY) > MOVE_THRESHOLD) hasMoved = true;
        position = startPosition + (e.touches[0].clientX - startX);
        wrapPosition();
    }, { passive: true });

    container.addEventListener('touchend', () => {
        if (isDragging) {
            isDragging = false;
            isPaused = !hasMoved;
            lastTime = 0;
        }
    });
}

// Аккордеон для расписания программы
let programAccordionInitialized = false;

function initProgramAccordion() {
    if (programAccordionInitialized) return;
    programAccordionInitialized = true;

    document.querySelectorAll('.program-card').forEach(card => {
        card.addEventListener('click', function (e) {
            e.stopPropagation();
            e.preventDefault();

            const isActive = this.classList.contains('active');

            // Закрываем все карточки перед открытием новой
            document.querySelectorAll('.program-card').forEach(c => c.classList.remove('active'));

            // Открываем текущую, если она была закрыта
            if (!isActive) {
                this.classList.add('active');
            }
        });
    });
}

// Переключение табов в блоке организаторов
let organizersTabsInitialized = false;

function initOrganizersTabs() {
    if (organizersTabsInitialized) return;
    organizersTabsInitialized = true;

    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    if (tabBtns.length === 0) return;

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Сбрасываем активное состояние у всех элементов
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            // Активируем выбранный таб
            btn.classList.add('active');
            const targetContent = document.getElementById(targetTab);
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}