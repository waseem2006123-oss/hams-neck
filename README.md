# Hams & Neck

Free 3D anatomy of the head and neck. It opens in the browser, needs no account, and works offline once installed.

[![Hams & Neck](landing/share.jpg)](https://head-neck-3d.vercel.app)

- **Open the app:** https://head-neck-3d.vercel.app
- **Try the next version, before it replaces the app:** https://hams-neck-new.vercel.app
- **How to install it on iPhone and Android (in Arabic):** https://hams-neck.vercel.app

## What you can do in it

- Show or hide bones, teeth, muscles, nerves, arteries, veins and the other layers, and tap any structure or landmark for its name and notes
- Take the head apart with one slider, from the skin down to the bone, and put it back
- Put names on the model, write your own notes, and save views with their angle and cut
- Turn on a light that follows you into the mouth, the nose, the orbit and the skull
- Follow a nerve or a vessel along its course
- See the openings of the skull and what passes through each one
- Cut the model (sagittal, coronal, axial), hide a side, or open the skull and look inside
- Move the jaw and see which muscle does it
- Look up the origin, insertion, nerve and action of every muscle in one table
- Runs on old phones too: it measures the device, moves with a lighter picture when it has to, and shows the full picture as soon as you stop (View, Movement)
- Study by chapter, test yourself with a quiz (mistakes come back after 1, 3 and 7 days), and draw on the view

## Updates

**2027-01-02: a more real picture.**

- New surfaces: wet muscle with bright strands that runs softly into white tendon, bone with fine pores, glossy vessels, smooth cartilage and discs. The pores fade out when you come close, and are left out of the cut skull and the landmarks, so they are never mistaken for an opening
- New light: a white studio around the model. The background stays dark; View, Background has a white one
- The torn rims of the muscles run smoothly (`edges.mjs`, points moved by 1.5 mm at most)
- The picture is as sharp while you zoom and turn as when it stands still, on every device and at any speed. A weaker device gets fewer points in the whole picture, moving and still alike

**2026-12-31: every detail of the course pages.** The course pages of the anatomy book (1 to 27, 31 to 72, 89 to 96, 108 to 121, 145 and 146) were read line by line and compared with the app.

- 105 structures are now drawn, among them the five kinds of branches of the middle meningeal artery, the roots of the otic ganglion, the sympathetic ganglia and plexuses, the intrinsic muscles of the tongue, the folds, frenula and ducts of the mouth, the emissary veins and the two compartments of the temporomandibular joint
- 109 new landmarks (385 in all), from the parts of each bone to the areas at the bottom of the internal acoustic meatus
- 13 more openings and canals show what passes through them (46 in all)
- Corrections to the open model: right and left swapped on some labels, origin and insertion swapped on some attachments, and nerves, nodes and muscles that lay in the wrong place
- "Follow" now runs the right way for the accessory nerve and for the petrosal nerves and the nerve of the pterygoid canal
## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
cd source
npm install        # once: gets esbuild and unpacks two big model files
npm start          # opens the site at http://localhost:8123 (leave it running)
npm run build      # after changing the app or the texts, then reload the page
npm run local      # the site with the visitor counter at http://localhost:8124, the password is printed
npm test           # checks the visitor counter
```

`npm run build` also writes `Hams-Neck.html`: one file with the whole model inside, which opens in Chrome or Edge without internet.

Only when you change the 3D model:

```bash
npm run model      # all the steps in order, about 4 minutes
npm run inside     # only after changing the inside of the skull, then npm run model
npm run lines      # puts nerves, arteries and veins right in the finished model, about 3 minutes. It is done already in the model that is in site
```

The model in `site/data` went through more steps after `npm run model` (`untangle.mjs`, `join.mjs`, `tubes.mjs`, `bands.mjs` and others, then `npm run lines`, then `node edges.mjs`). `npm run model` starts from `base` again and does not repeat them, so keep a copy of `site/data` first.

Do not edit the `site` folder by hand: the build writes it.

## Folders

| Folder | What it is |
|---|---|
| `site` | The finished app, ready to go online |
| `landing` | The page we send to people: link, offline steps, contact. Plain HTML |
| `source` | Everything the app is made from |

<details>
<summary>Files in <code>source</code></summary>

**The app**

| File | What it does |
|---|---|
| `page.html` | Page and styles |
| `boot.js` | Start screen: fetches everything in small parts and tries again on a weak connection |
| `app.js` | Layers, search, quiz, drawing, follow a nerve, jaw, offline |
| `book.js` | Chapters and foramina |
| `pages.json` | Which structures and landmarks each book page names |
| `marks.json` | Landmarks: position, shape, page, what passes |
| `plus.js` | Taking layers off, names on the model, light inside, saved views, own notes, muscle table |
| `info.js`, `notes.js` | Study notes |
| `via.js` | Which opening of the skull each nerve and vessel goes through |
| `course.js` | The middle line of a nerve or vessel, for "Follow a nerve" |
| `skin.js` | Colours and surface of bone, muscle and the rest |
| `studio.js`, `cap.js` | Light and shadows, and the cut face of the bone |
| `sw.js` | Offline use |
| `room.js`, `env.bin` | The light of the room, worked out beforehand (`bake-env.mjs`) |
| `worker.js`, `geo.js`, `codec.js`, `gunzip.js`, `noise.js` | Unpack the model away from the screen, so nothing stops while it loads |
| `light.mjs`, `courses.js` | Run by the build: a light and a fine version of every layer, and the courses of nerves and vessels |
| `visits.js` | Counts visits, without names |
| `count` | The counter on the server and the page with the numbers |

**The 3D model**

| File | What it does |
|---|---|
| `model.mjs` | Runs all the steps below in the right order |
| `extra.mjs` | Vessels, nerves and other structures added by hand |
| `fix.mjs`, `carve.mjs` | Build the model from `base`, cut foramina and grooves |
| `inner*.mjs`, `inside.mjs` | The inside of the skull |
| `lines.mjs` | `npm run lines`: `redraw.mjs`, `order.mjs` and `join.mjs`, one after the other |
| `redraw.mjs` | Draws a few lines again where the original path was wrong: the hypoglossal nerve under the submandibular ganglion, the brachial plexus between the two scalenes. It also closes open ends and gaps |
| `order.mjs` | Puts every nerve and vessel on the right side of every muscle. The rules are written at its top. `node order.mjs --check` lists what is still out of place |
| `near.mjs` | Fast distance and ray tests for `order.mjs` |
| `smooth.mjs`, `fibre.mjs`, `jaw.mjs` | Rounder surfaces, muscle fibres, jaw movement |
| `land.mjs` | Makes `marks.json` from zero and overwrites it. For small changes edit `marks.json` itself |

</details>

## Put it online

Upload what is inside `site` to any static host (Vercel, Netlify, GitHub Pages). `landing` goes online the same way, on its own. The button names in `landing` are the ones in the app: if one changes, change the other.

Steps for Vercel, in Arabic: [DEPLOY.md](DEPLOY.md)

## Visitors

`/stats` shows how many devices open the app, when, from which country and on what. It needs two things in the Vercel project, and the app works the same without them:

1. **Storage:** Storage, Create Database, Upstash for Redis, then connect it to the project. It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` by itself.
2. **Password:** Settings, Environment Variables, `STATS_PASSWORD`, 8 characters or more. A new password closes every open page.

Then deploy once more. The counter needs Vercel, because it uses the functions in `site/api`; on another host the app works and nothing is counted.

What is kept is counts for each day: no names, no addresses, no number for a device. "One" means one browser on one device, so a phone and a laptop count as two, and clearing the browser's data counts as new. Visits without internet are sent the next time there is a connection.

## Licence and credits

The 3D model is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/): keep these credits, and share your changes to it under the same licence. It is made from:

- [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) and [BodyParts3D](https://lifesciencedb.jp/bp3d/)
- Brain for Blender (Anderson M. Winkler)
- OpenEar (inner ear)
- University of Dundee, School of Dentistry: maxillary and mandibular third molar, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), made smaller and set into the jaws
- BodyParts3D 4.0, © The Database Center for Life Science, CC BY 4.0: nerves of the orbit, levator palati, pharyngeal raphe, vocalis, vocal ligament, thyrohyoid membrane and cuneiform cartilage, simplified and fitted to the model
- by way of [Svitylo 3D Anatomy Atlas](https://github.com/authorOd/3d-anatomy-atlas)

We cut out the head and neck, changed the look, corrected some parts, moved apart what ran into each other, and drew the smaller nerves, vessels and muscles that were missing.

[three.js](https://threejs.org) and [meshoptimizer](https://github.com/zeux/meshoptimizer) are used under the MIT licence.

**For study only.** The model has not been reviewed by an anatomist, so your textbook is the reference.

## Problem or idea

Students can report a problem or suggest something, with a screenshot if they want (`source/tell.js`, `source/count/api/tell.mjs`). The app makes the picture small before it is sent. Notes wait on `/stats` for the owner only, where they can be marked as dealt with or deleted. Each note keeps its text, its picture, the time, the kind of device and the size of its screen, and no name or address. The inbox holds 400 notes and never throws one away by itself.

## Ask the books

The Ask button answers questions from the owner's textbooks only (`source/ask.js`, `source/count/api/ask.mjs`). The books are read on a computer by `source/books/pack.py` and uploaded from `/stats`; their text is kept in the private store of the project, never in this repository.

For each question the server finds the closest passages and gives only those to the model. The model must copy a few words of the book for every point. A point whose words, numbers or codes are not in the passage is thrown away, and when nothing is left the answer is "Your books do not answer this." A misspelled name is put right from the words of the books themselves (`source/count/api/_spell.mjs`), without the AI. When still nothing is found, the AI says the question in the words of anatomy and the books are searched once more; the answer needs the same proof, and the student sees what was understood. This proves that the source exists, not that every sentence reads it perfectly, so each point shows its page and its quote. The chat does not stop when the free share is used: it then shows the sentences of the book itself, found without the AI. One device has 60 new answers a day (20 once the day is busy) and one network 350; after that it gets the sentences of the book too. Answers already given are saved for everybody and do not count. The setup is in `DEPLOY.md`, step 6, and `npm test` checks all of it with a stand-in for the AI.
