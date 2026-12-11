<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
# Cockpit Nav website

The project website for [mh2p-touareg-cockpit-nav](https://github.com/drewzadev/mh2p-touareg-cockpit-nav). It's a
plain static site with no build step. The site itself is in `docs/`, which GitHub Pages serves as it is.

## Pages

| File | Page |
| --- | --- |
| `docs/index.html` | The main page |
| `docs/settings.html` | What each Mod settings screen does |
| `docs/install.html` | Installation steps: check, install, settings, problems, getting help and undo |
| `docs/sponsor.html` | Donations, with a US dollar to rand converter for the Yoco page |

`docs/assets/img/` holds the pictures, `docs/assets/js/theme.js` the dark and light theme switch (remembered between
visits), and `docs/assets/js/sponsor.js` the converter.

## Exchange rate on the Sponsor page

The page opens with a stored rate, then fetches a current USD to ZAR rate in the browser:

1. [Frankfurter](https://frankfurter.dev), which serves the European Central Bank reference rates once each working day.
2. If that fails, [ExchangeRate-API](https://www.exchangerate-api.com)'s open endpoint. The page then shows the
   attribution link its terms ask for.
3. If both fail, the stored rate in `sponsor.js` (`FALLBACK`) and in the page itself.

Neither service needs an API key. The rate is cached in the visitor's browser for 6 hours.

## Publishing with GitHub Pages

In the repository, open **Settings › Pages**, choose **Deploy from a branch**, then pick `main` and the `/docs`
folder. The site appears at `https://drewzadev.github.io/<repository>/` after a minute or two. `docs/.nojekyll`
tells GitHub Pages to serve the files as they are.

## Licence

The website, its text, pictures and code: [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
(`LICENSE`), the same licence as the mod. Attribution, **non-commercial use only**, share alike.

This project is not affiliated with Volkswagen, Google or Apple.
