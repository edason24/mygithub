document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const bookshelf = document.getElementById('manga-bookshelf');
    const langSelect = document.getElementById('lang-select');
    const searchInput = document.getElementById('search-input');
    const navButtons = document.querySelectorAll('.nav-btn');
    const seasonalNav = document.getElementById('seasonal-nav');

    // Viewer Elements
    const viewer = document.getElementById('manga-viewer');
    const viewerImage = document.getElementById('viewer-image');
    const viewerClose = document.getElementById('viewer-close');
    const viewerPrev = document.getElementById('viewer-prev');
    const viewerNext = document.getElementById('viewer-next');
    const viewerProgress = document.getElementById('viewer-progress');

    // State
    let mangaData = [];
    let currentLang = 'ko';
    let currentSeason = 'all';
    let searchQuery = '';

    let viewerState = {
        isOpen: false,
        mangaIndex: -1,
        pageIndex: 0,
        currentManga: null
    };

    // Translations
    const translations = {
        ko: {
            title: "만화과 4학년 졸업작품 전시",
            searchPlaceholder: "제목이나 작가를 검색하세요",
            seasons: {
                all: "전체",
                spring: "봄",
                summer: "여름",
                autumn: "가을",
                winter: "겨울"
            }
        },
        ja: {
            title: "漫画科4年生卒業作品展示",
            searchPlaceholder: "タイトルや作家を検索",
            seasons: {
                all: "すべて",
                spring: "春",
                summer: "夏",
                autumn: "秋",
                winter: "冬"
            }
        },
        zh: {
            title: "漫画系4年级毕业作品展示",
            searchPlaceholder: "搜索标题或作者",
            seasons: {
                all: "全部",
                spring: "春",
                summer: "夏",
                autumn: "秋",
                winter: "冬"
            }
        }
    };

    // Initialization
    async function init() {
        try {
            const response = await fetch('data/manga.json');
            mangaData = await response.json();

            // Initial render
            updateUI();
        } catch (error) {
            console.error('Error fetching manga data:', error);
            bookshelf.innerHTML = '<p style="text-align:center; width:100%;">Failed to load data.</p>';
        }
    }

    // Core Logic
    function getFilteredManga() {
        return mangaData.filter(manga => {
            // Season Filter
            if (currentSeason !== 'all' && manga.season !== currentSeason) {
                return false;
            }

            // Search Filter
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                const title = (manga.title[currentLang] || "").toLowerCase();
                const author = (manga.author[currentLang] || "").toLowerCase();
                return title.includes(query) || author.includes(query);
            }

            return true;
        });
    }

    function updateUI() {
        // Update Text Content
        document.querySelector('h1').textContent = translations[currentLang].title;
        searchInput.placeholder = translations[currentLang].searchPlaceholder;

        // Update Nav Buttons Text
        navButtons.forEach(btn => {
            const seasonKey = btn.dataset.season;
            btn.textContent = translations[currentLang].seasons[seasonKey];
        });

        // Update Body Class for Background
        document.body.className = `season-${currentSeason}`;

        // Render Bookshelf
        renderBookshelf();
    }

    function renderBookshelf() {
        bookshelf.innerHTML = '';
        const filtered = getFilteredManga();

        if (filtered.length === 0) {
            bookshelf.innerHTML = '<p style="text-align:center; width:100%;">No manga found.</p>';
            return;
        }

        filtered.forEach(manga => {
            const item = document.createElement('div');
            item.classList.add('manga-item');

            // Use manga.image or a default
            const imgSrc = manga.image || 'https://placehold.co/200x300';

            item.innerHTML = `
                <img src="${imgSrc}" loading="lazy" alt="${manga.title[currentLang]}">
                <h3>${manga.title[currentLang]}</h3>
                <p>${manga.author[currentLang]}</p>
            `;

            item.addEventListener('click', () => openViewer(manga));
            bookshelf.appendChild(item);
        });
    }

    // Event Listeners
    langSelect.addEventListener('change', (e) => {
        currentLang = e.target.value;
        document.documentElement.lang = currentLang;
        updateUI();
    });

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value.trim();
        renderBookshelf();
    });

    seasonalNav.addEventListener('click', (e) => {
        if (e.target.classList.contains('nav-btn')) {
            // Update Active State
            navButtons.forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            // Update State
            currentSeason = e.target.dataset.season;
            updateUI();
        }
    });

    // Viewer Functions
    function openViewer(manga) {
        if (!manga.pages || manga.pages.length === 0) {
            alert('This manga has no pages available.');
            return;
        }

        viewerState.isOpen = true;
        viewerState.currentManga = manga;
        viewerState.pageIndex = 0;

        updateViewerImage();
        viewer.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Prevent scrolling background
    }

    function closeViewer() {
        viewerState.isOpen = false;
        viewerState.currentManga = null;
        viewer.classList.add('hidden');
        document.body.style.overflow = '';
    }

    function updateViewerImage() {
        const { currentManga, pageIndex } = viewerState;
        if (!currentManga) return;

        viewerImage.src = currentManga.pages[pageIndex];
        viewerProgress.textContent = `${pageIndex + 1} / ${currentManga.pages.length}`;
    }

    function nextStep() {
        if (!viewerState.isOpen) return;
        const { currentManga, pageIndex } = viewerState;
        if (pageIndex < currentManga.pages.length - 1) {
            viewerState.pageIndex++;
            updateViewerImage();
        }
    }

    function prevStep() {
        if (!viewerState.isOpen) return;
        const { pageIndex } = viewerState;
        if (pageIndex > 0) {
            viewerState.pageIndex--;
            updateViewerImage();
        }
    }

    // Viewer Controls
    viewerClose.addEventListener('click', closeViewer);
    viewerNext.addEventListener('click', nextStep);
    viewerPrev.addEventListener('click', prevStep);

    // Keyboard Navigation
    document.addEventListener('keydown', (e) => {
        if (!viewerState.isOpen) return;

        if (e.key === 'Escape') closeViewer();
        if (e.key === 'ArrowRight') nextStep();
        if (e.key === 'ArrowLeft') prevStep();
    });

    // Start
    init();
});
