# Funest Wonderland

Five free kids' games (Maze, Leaf Jump, Squash the Mole, Word Search, Question & Answer) with a start page, a printable flyer, and a shared leaderboard. The games, the look and the name were designed by a young game maker from hand-drawn sketches.

Live site: https://my-purple-studios.github.io/funest-wonderland/

## What is in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The whole site in one file: start page, name form, the five games, leaderboard, and the two fonts embedded. GitHub Pages serves it from the `main` branch. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. |
| `sheet/Code.gs` | The Google Apps Script that stores players, scores and ratings in a Google Sheet and returns the top 10. |
| `flyer/flyer.pdf` | The A4 flyer, ready to print. Its QR code opens the live site. |
| `flyer/flyer.html` | The same flyer as a standalone page (fonts embedded). |
| `flyer/Main.dc.html`, `flyer/canvas.json` | The flyer's editable source, a Claude Design artboard. |

## How the site works

- **One file, no build step.** Edit `index.html` directly. The script at the bottom is plain JavaScript; styles sit beside the section they belong to.
- **Player.** On first load a form asks for a name (required), age and where from (both optional). Saved in the browser's `localStorage`.
- **Hero.** Bunny, ladybug, kid or unicorn, picked on the start page.
- **Tries.** 3 per game, per player, per day (local date). Kept in `localStorage`.
- **Ratings.** After a game ends, or when tries run out, the player is asked for 1 to 5 stars and an optional comment, once per game per day.
- **Languages.** English, European Portuguese and Japanese (mostly kana, for young readers). All text is in the `T` object near the top of the script; every key must exist in all three languages. The first visit follows the browser language.
- **Routing.** `#maze`, `#leaf-jump`, `#squash-the-mole`, `#word-search`, `#quiz`, `#leaderboard`; anything else is the start page.

### Scoring

- **Maze:** 100 for each door opened. Finishing adds 300, plus 100 for each life left and up to 200 for speed.
- **Leaf Jump:** 10 for each coin and up to 100 for height. Reaching the top adds 200, plus 50 for each life left.
- **Squash the Mole:** 1 for each mole squashed in the 1:30 time limit. Clock moles add 5 seconds, bombs take 10.
- **Word Search:** 100 for each word found. Finding them all adds 2 for each second left of the 2:00 time limit.
- **Question & Answer:** 100 for each right answer, plus 20 more for every right answer in a row before it.

### Game rules, from the sketches

- **Maze:** 3 lives. One of three levers opens the first door and a wrong lever costs a life. Poison apples cost a life, a heart gives one back, a second lever opens the last door.
- **Leaf Jump:** 3 lives. Normal leaves may hold a coin, fast leaves slide, sting leaves cost a life, golden leaves give a life, falling costs a life. Reach the top to win.
- **Squash the Mole:** 8 holes, moles pop up and go back in, getting faster over time.
- **Word Search:** an 8 by 8 grid hides five words picked at random from a built-in bank of everyday words (about 60 to 75 per language; Japanese uses a hiragana grid). Each word has a short meaning written for young readers, shown in a "What the words mean" section once the word is found, and listed again on the end card. Words go across or down, never backwards. Slide from the first letter to the last, or tap the first and then the last. A new puzzle is made for every try: each word appears exactly once, two words where one hides inside the other are never picked together, and a blocklist per language keeps rude words from forming by accident. The bank is the `WORDS` object in the script; English and Portuguese entries must be plain A to Z, and no word may be a palindrome.

- **Question & Answer:** a quiz of 10 questions, each with three numbered answers in a shuffled order. A right answer turns green with confetti and a jumping hero; a wrong one turns red and shakes, and the right answer is shown either way on an "A:" line. Questions come from the `QUIZ` bank in the script (64 questions in three levels, each written in all three languages with the right answer first). The mix follows the player's age when they gave one: up to 7 gets mostly level 1, 8 to 10 and unknown ages get a spread, 11 and over get more level 3. Questions are not repeated on the same day while fresh ones are left. Keys 1, 2 and 3 also pick an answer.

## Shared storage

`SHARED_URL` near the top of the script in `index.html` points at a Google Apps Script web app. The page always saves to the device first and also posts to that address. If it cannot be reached, the leaderboard falls back to scores from the device.

- The script is attached to a Google Sheet named "Funest Wonderland data" in the owner's Google account. It writes to three tabs: `players`, `scores`, `ratings`.
- `POST` with a JSON body adds a row. `type` is `player`, `score` or `rating`.
- `GET` returns the top 10 for each game with name, hero and score only. Age, place and comments never leave the sheet.
- Text is cut to length and cannot start a formula. `@OnlyCurrentDoc` limits the script to that one spreadsheet.
- **Moderating:** delete a row in the `scores` tab to remove it from the leaderboard.
- **Changing the script:** paste the new `sheet/Code.gs` into the sheet's Apps Script editor, then use Deploy, Manage deployments, edit, New version. That keeps the same address. A brand new deployment gets a new address, and `SHARED_URL` would have to change.
- The endpoint is public and has no logins, so fake entries are possible.
- **Adding a game:** the script accepts any short lower-case game name, so a new game's scores are saved without touching it. Its `GAMES` list only makes sure a game with no scores yet still gets an empty top 10; until a new game has its first shared score or is added to that list, the page shows scores from the device.

## The flyer

A4, with the three steps from the sketch and a QR code for the live site. To change the address the QR points at, regenerate the QR path in `flyer/Main.dc.html` (a 33 by 33 module code drawn as one SVG path) and rebuild `flyer.html` and `flyer.pdf` from it.

## Notes for whoever continues this

- The site collects names, and optionally ages and places, from children. The form tells players they can use a nickname, to ask a grown-up first, and that names and scores show on the leaderboard.
- Tested with simulated touch at 360 by 600 and 390 by 760. A sideways phone shows a "turn your phone upright" message.
- Sound is small generated beeps, started from the Play button.
- The fonts are Bagel Fat One and Patrick Hand, both under the SIL Open Font License, embedded so the page makes no outside requests apart from the shared storage.
