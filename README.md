# 542main.com

Property website for 542 Main Street, Edmonds, WA. Plain HTML, CSS and JavaScript. No build step, so any change committed to `main` goes live once GitHub Pages is on.

## Put it live at 542main.com

1. **Turn on GitHub Pages.** In this repo: Settings > Pages > Source: "Deploy from a branch" > Branch: `main`, folder `/ (root)` > Save.
2. **Confirm the custom domain.** On the same page, Custom domain should read `542main.com`. If it is empty, type it and save.
3. **Point the domain at GitHub.** At the company that manages DNS for 542main.com, remove the existing website records for `@` and `www` (leave MX and TXT records alone, they handle email and verification), then add:

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | adamecobb.github.io |

   The old site stops showing once these take effect, usually within an hour but sometimes up to a day.
4. **Turn on HTTPS.** Back in Settings > Pages, tick "Enforce HTTPS" when it becomes available.

## Personalized links

Add a business name to the address and the visitor opens the site with that name on the building:

`https://542main.com/?sign=Harbor%20Bakery&letters=script`

`letters` can be `block`, `serif`, `script` or `theater`. The "Copy link to this sign" button makes these for you.

## Common edits

| To change | Edit |
|---|---|
| Price | `PRICE` at the top of `site.js`, then search `index.html` for `2,659,000` and `2659000`, plus the per-square-foot figures. Update the offering memorandum PDF too. Replace `img/share.jpg` only if it shows the price (it does not now). |
| Operating expenses | `COSTS` at the top of `site.js`, and the expense table in `index.html` |
| Offering memorandum | Replace `files/542-main-offering-memorandum.pdf`, keeping the name |
| Photos | Replace the file in `img/`, keeping the name |

The contact form opens the visitor's own email or text app. It does not store or send anything itself.
