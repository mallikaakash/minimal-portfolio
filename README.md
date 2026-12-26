# Aakash Mallik’s sketchbook

This Next.js portfolio lives on the `redesign/sketchbook` branch. The HTML files in `design/reference` preserve the original mockups. Edit the React site in `src`.

## Local preview

Use Node 22 and run `npm ci`, then `npm run dev`. Open [the homepage](http://localhost:3000/) or [Writings](http://localhost:3000/#writings).

For a production preview, run `npm run build -- --webpack` followed by `npm run start`.

## Editing the portfolio

- Update the noticeboard, experience and projects in `src/content/sketchbook.ts`. Homepage copy and section markup live in `src/components/sketchbook/Portfolio.tsx`.
- Replace the sample titles and reading notes in `src/content/sample-books.js` when the real bookshelf is ready. Match the clickable book areas to the replacement illustration in `public/sketchbook`.
- Edit the articles in `src/content/blogs`. The homepage and the standalone /blog archive share one list. Writings uses MDX and saves a bookmark locally in the reader’s browser. External article images require an internet connection.
- The shared handwriting and illustration code lives in `src/components/sketchbook/lettering.js` and `art.js`. Each page has its own motion and style files.

## Verification

Run `npm run lint` and `npx tsc --noEmit`. With the production preview running, run the browser checks in another terminal.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/check-sketchbook.cjs
```

Set `PREVIEW_URL` for a different local port or `CAPTURE` for a screenshot directory. The tests exercise the six roles, three projects, research and awards lists, six sample books and three entries at desktop and phone widths, including reduced motion.

## License

MIT

## Company marks

Local copies in `public/sketchbook/logos` identify employers and clients. The marks belong to their respective owners.

- [Wells Fargo via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Wells_Fargo_Logo_(2020).svg)
- [NeoSapien](https://neosapien.ai/favicon.svg)
- [SetConnect](https://www.setconnectglobal.io/images/setconnect-logo.png)
- [Attenomics Labs](https://github.com/Attenomics-Labs)
- [On The Record](https://ontherecord.tech/favicon.ico)
