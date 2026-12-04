# Wrapped starter

A little year in samples. Tap the story to go forward, tap its left edge to go back, or use the arrow keys. The opening advances automatically. The last card replays the story.

## Run it

Give your coding agent the repo link and ask it to clone the starter, run it locally, and send you the background lab link. For a copy under your own GitHub account, choose **Use this template → Create a new repository**.

From the project folder, start the preview with Node.js 20 or newer.

```sh
npm start
```

Open [localhost](http://localhost/) for playback. **Open [localhost/#lab](http://localhost/#lab) for the background editor.** If port 80 is busy or restricted, the terminal prints both working links with an available port.

## Tune a background

Choose a story card in the lab. Pick one of the 19 presets, switch geometry, edit the six palette colours, or adjust grain, glow, motion, angle, reach, bands, softness, warp and beat response. Cards with the same topic share a look. The card selector lets you sit on an automatic card while editing.

Edits persist in that browser. Click **Export looks.json**, replace `public/looks.json` with the downloaded file, and commit it to make those settings the defaults for everyone. The public site opens in playback mode. The lab runs on localhost.

## Make it yours

- **Content and order** live in `public/story.js`. Edit the topics and cards. A title accepts a newline, a count animates up, and an items array becomes a ranked list. Set `advanceAfter` in milliseconds on an automatic card. Other cards wait for a tap.
- **Sound** is optional. To add your own music, place a track in `public/` and set `soundtrack` in `story.js` to its relative URL, for example `'./my-track.mp3'`. A tap starts playback. The background listens for rhythmic changes in the actual track. With the sample settings, the story plays silently.
- **Type** uses a locally bundled wide display face derived from Instrument Sans. The font licence is in `public/fonts/OFL.txt`.
- **Deployment** works as a static site. Import your own repo into Vercel. The included configuration serves `public/`. You can also publish that folder on another static host.

