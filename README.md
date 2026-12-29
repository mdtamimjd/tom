# AT Studio — bilingual static website

A multi-page static website for a music and creative production agency. Built with HTML, Tailwind CSS CDN utilities, custom CSS, vanilla JavaScript, GSAP + ScrollTrigger, and Lenis smooth scrolling. All editable website content lives in JSON files under `data/`.

## Pages

- `index.html` — Home (10 content sections)
- `about.html` — About AT Studio
- `services.html` — Recording, production, mixing/mastering, music video, film/drama, editing and distribution
- `portfolio.html` — Project thumbnails and YouTube embeds
- `artists.html` — For artists and creators; 70% revenue-share explainer
- `pricing.html` — Editable package prices
- `reviews.html` — Review showcase
- `contact.html` — Contact form, social links and local payment methods
- `faq.html` — Frequently asked questions
- `terms.html` — Revenue share, rights and payment terms

## Run locally

JSON files are fetched by JavaScript, so do not open the HTML files directly with `file://`. Start a local server from this folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

Alternatively, use VS Code Live Server.

## Publish free on GitHub Pages

1. Create a GitHub repository, for example `at-studio-website`.
2. Upload the contents of this folder to the repository root (keep `index.html`, `data/` and `assets/` at the root level).
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish and open the URL shown in the Pages panel.

This is a plain static site; it does not need a build step. Relative paths are used so it works from a GitHub Pages project URL.

## Change the website content

Edit the JSON files in `data/`:

| File | Controls |
| --- | --- |
| `site.json` | Brand copy, nav labels, social URLs, contact info, hero image, platform list, payment details, revenue-share note |
| `services.json` | Service titles, descriptions, included items, images and icons |
| `projects.json` | Portfolio titles, categories, thumbnail images and YouTube URLs |
| `artists.json` | Artist/creator audience types |
| `pricing.json` | Currency, draft prices, packages and price features |
| `reviews.json` | Review quotes, names, ratings and labels |
| `faq.json` | FAQ questions and answers |
| `contact.json` | Contact page text, subject dropdown options and form labels |

Each translatable text value uses `bn` and `en` properties. The language switch in the header toggles Bangla and English and remembers the choice in the browser.

### Important before publishing

1. In `data/site.json`, replace `01XXXXXXXXX`, `8801XXXXXXXXX`, the placeholder email, social URLs and all payment account details with your verified agency details.
2. In `data/projects.json`, replace the demo portfolio copy and add your own thumbnails and YouTube URLs. Supported URL formats include `https://www.youtube.com/watch?v=VIDEO_ID`, `https://youtu.be/VIDEO_ID` and YouTube embed URLs. A valid URL turns the portfolio play control into a video modal and embeds the featured home video.
3. Replace draft prices in `data/pricing.json` with actual AT Studio prices. The draft-price disclaimer is displayed to visitors until you edit it.
4. Replace the clearly marked sample reviews in `data/reviews.json` with genuine reviews and obtain permission to publish the name/quote/photo.
5. Confirm the 70% share's calculation basis, platform fees, rights, reporting and payout timing in a written agreement. The site copy intentionally says these details must be agreed before work starts.
6. Replace all Unsplash image URLs with your own licensed project/studio photos if desired. The current URLs are remote demo photography and require an internet connection.

## Contact form behaviour

Because GitHub Pages is static, the form cannot write to a database or send email by itself. It validates the fields and prepares a WhatsApp message using `contact.whatsapp` from `data/site.json`. The visitor then presses **Send** in WhatsApp. Replace the placeholder WhatsApp number before launch. Form submissions are not stored by this website.

## Payment behaviour

bKash, Nagad, Rocket and bank transfer are shown as manual payment methods. Their labels and account details come from `data/site.json`. This static version does **not** process payments, verify transfers or connect to a payment gateway. For live checkout, use a secure server/backend and an authorised payment gateway integration.

## Static hosting limitations

The requested GitHub Pages edition uses HTML/CSS/JavaScript and JSON only. It does not include Next.js server routes, MongoDB/Mongoose, Auth.js login, admin dashboard, protected data, server-side form handling or live payment APIs. Those features require a backend/server host. The public website content is controlled by JSON files in the repository; edit those files and push a commit to update the live site.

## Libraries and fonts

- Tailwind CSS browser CDN
- GSAP 3 + ScrollTrigger
- Lenis smooth scrolling
- Google Fonts: Space Grotesk, DM Sans and Hind Siliguri (Bangla)

The site has reduced-motion fallbacks and responsive layouts for mobile and desktop.
