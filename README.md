# ⚔ MCdropzoom

A Minecraft **1.8.9** & **latest** overlay resource pack & web generator that makes valuable dropped items appear bigger on the ground without changing their textures.

## 🛠 Make your own: [abwlodar.github.io/mcdropzoom](https://abwlodar.github.io/mcdropzoom/)

Switch between **1.8.9** and the **latest Minecraft release**, pick which items should be enlarged, name the pack (with `&` colour / formatting codes like `&b`, `&l`, `&k`), choose the size and icon, and download a ready-to-use zip. Everything is generated in the browser.

[![MCdropzoom](docs/generator-preview.png)](https://abwlodar.github.io/mcdropzoom/)

The site lives in `site/`; `node scripts/build-site.mjs` bundles it with the vanilla 1.8.9 models from `1.8.9 default/` and the latest Minecraft release item definitions into `_site/`, which GitHub Actions deploys to GitHub Pages on every push to `main` (and weekly to pick up new Minecraft releases).

### Without the overlay 👨‍🦯
![2024-08-08_21 24 23](https://github.com/user-attachments/assets/c3a5fafb-c83d-4155-98cc-8bc5e490ce2d)

### With the overlay 😎
![2024-08-08_21 24 34](https://github.com/user-attachments/assets/cd03ac3b-4f25-42cd-aec5-ea60a34b6dbd)
