# Saybirch

A phone you can reprogram by asking. The site is [thesaybirch.com](https://thesaybirch.com).

**[Ask for something](https://github.com/davidsilvasmith/saybirch/issues/new?template=request.yml)**, or read [what other people asked for](https://github.com/davidsilvasmith/saybirch/issues). I'll pick one request a week, try it on a real Pixel 11 Pro XL and post what happened. Weekly tries start once touch works.

## Built on

- [Omamobile](https://omamobile.org), led by [Derek Ross](https://github.com/derekross): Linux on the phone itself.
- [OWL](https://github.com/SimonSchubert/omalauncher), by Simon Schubert: the language the widgets in [`widgets/`](widgets) are written in. They compile with Omamobile's compiler and haven't run on our phone yet.

## The site

Plain HTML, CSS and JavaScript, served by GitHub Pages from `main`. No build step. Preview it with `python3 -m http.server`.

Fonts: Big Shoulders, Atkinson Hyperlegible Next and JetBrains Mono, all under the SIL Open Font License.
