# git log --author=shulamit

The career as a metro map: every commit is a station, every branch is a line, and the contact section is a merge conflict you resolve.

## Links per language
- Hebrew: `.../?lang=he`
- English: `.../?lang=en`
- No parameter → the browser's language decides.

## Updating (only `js/content.js`)
| What | Where |
|---|---|
| New job or course | a new object at the **top** of `commits` (`lane`: 0 work, 1 learning, 2 freelance, 3 teaching) |
| New project | a new object at the **top** of `projects`, image in `assets/projects/` (`star: true` = a wide card) |
| New skill | in the matching group under `skills` |
| LinkedIn / CV | `links.linkedin`, `links.cv` — a card appears automatically |
| Interface text | `ui.he` / `ui.en` |

The metro map, the graph, the counters, `package.json` and the terminal are all built automatically from the content.

## Running locally
```
python -m http.server 8765
```
Then open http://localhost:8765/?lang=he

## Publishing to GitHub Pages
Upload the contents of the `git-portfolio` folder to a repo → Settings → Pages → Deploy from branch. No build step.

## Background video
Source in `video/` (Remotion). From inside `video/` run `npm install` once, then render:
```
npx remotion render src/index.ts BgLoop ../assets/bg-loop.mp4 --codec=h264 --crf=28 --muted
npx remotion render src/index.ts BgLoop ../assets/bg-loop.webm --codec=vp9 --crf=38 --muted
```

## Easter eggs (spoilers)
`Ctrl+K` or `` ` `` terminal · `sudo hire-shulamit` · `kommit` · `matrix` · `git blame` · Konami code ↑↑↓↓←→←→BA · 8 achievements
