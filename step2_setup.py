import json
import os
import shutil

def create_svg(path, text, color="#ddd"):
    content = f'''<svg width="400" height="600" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="{color}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="24" fill="#333">{text}</text>
</svg>'''
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

def main():
    print("Starting Step 2: Manga Data and Image Generation...")

    # Load existing data
    try:
        with open('data/manga.json', 'r', encoding='utf-8') as f:
            manga_list = json.load(f)
    except FileNotFoundError:
        print("Error: data/manga.json not found.")
        return

    # Create images directory
    if os.path.exists('images'):
        shutil.rmtree('images')
    os.makedirs('images')

    seasons = ['spring', 'summer', 'autumn', 'winter']
    season_names = {
        'spring': '봄',
        'summer': '여름',
        'autumn': '가을',
        'winter': '겨울'
    }

    # Process manga
    for i, manga in enumerate(manga_list):
        # Assign season (cyclical)
        season = seasons[i % 4]
        manga['season'] = season

        if i < 10:
            # Create specific directory for first 10 manga
            dir_name = f"manga-{i+1}"
            dir_path = os.path.join('images', dir_name)
            os.makedirs(dir_path)

            # Generate Cover
            cover_path = os.path.join(dir_path, 'cover.svg')
            create_svg(cover_path, f"Manga {i+1} Cover\n({season_names[season]})", color="#ffeb3b")
            manga['image'] = cover_path

            # Generate Pages
            pages = []
            for p in range(1, 5):
                page_name = f"page-{p}.svg"
                page_path = os.path.join(dir_path, page_name)
                create_svg(page_path, f"Manga {i+1} - Page {p}", color="#fff")
                pages.append(page_path)

            manga['pages'] = pages
        else:
            # Generic placeholder for the rest
            # We'll create one generic placeholder if it doesn't exist
            generic_path = os.path.join('images', 'generic_placeholder.svg')
            if not os.path.exists(generic_path):
                create_svg(generic_path, "No Preview Available", color="#ccc")

            manga['image'] = generic_path
            manga['pages'] = [] # No pages for generic ones in this demo

    # Save updated data
    with open('data/manga.json', 'w', encoding='utf-8') as f:
        json.dump(manga_list, f, indent=4, ensure_ascii=False)

    print("Step 2 Complete: Manga data and images have been successfully generated.")

if __name__ == "__main__":
    main()
