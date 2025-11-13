document.addEventListener('DOMContentLoaded', () => {
    const bookshelf = document.getElementById('manga-bookshelf');
    const langSelect = document.getElementById('lang-select');
    let mangaData = []; // Store manga data here

    const translations = {
        ko: {
            title: "만화과 4학년 졸업작품 전시",
        },
        ja: {
            title: "漫画科4年生卒業作品展示",
        },
        zh: {
            title: "漫画系4年级毕业作品展示",
        }
    };

    async function fetchMangaData() {
        try {
            const response = await fetch('data/manga.json');
            mangaData = await response.json(); // Store the fetched data
            changeLanguage(langSelect.value); // Display initial data
        } catch (error) {
            console.error('Error fetching manga data:', error);
        }
    }

    function displayManga(lang) {
        bookshelf.innerHTML = '';
        mangaData.forEach(manga => {
            const mangaItem = document.createElement('div');
            mangaItem.classList.add('manga-item');

            mangaItem.innerHTML = `
                <img src="${manga.image}" alt="${manga.title[lang]}">
                <h3>${manga.title[lang]}</h3>
                <p>${manga.author[lang]}</p>
            `;
            bookshelf.appendChild(mangaItem);
        });
    }

    function changeLanguage(lang) {
        document.documentElement.lang = lang;
        document.querySelector('h1').textContent = translations[lang].title;
        displayManga(lang);
    }

    langSelect.addEventListener('change', (event) => {
        changeLanguage(event.target.value);
    });

    fetchMangaData();
});
