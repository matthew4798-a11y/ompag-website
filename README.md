# Orient Mondial website

A plain website: no build step and nothing to install. Open `index.html` in a browser to see it.

## Everyday edits

Almost everything that changes lives in **`content/site-content.js`**.

| To do this | Change this |
| --- | --- |
| Add a team member | Copy a block under `team`, paste it below the last one and edit the words |
| Add a photo | Put the picture in `img/team`, then set `photo: "img/team/name.jpg"` |
| Add a LinkedIn link | Paste the profile address into `linkedin` |
| Add a client | Follow the example under `clients`. The section appears with the first one |
| Add a booking link | Paste it into `bookingLink` |
| Change prices or plans | Edit the blocks under `pricing`. Leave `price` as `""` to show "Priced to fit your team" and a "Get a quote" button |
| Change the clocks | Edit the cities under `clocks` |
| Change the contact email | Edit `email` |

Use square photos, about 600 by 600 pixels. Get each client's permission before you name them.

The two sample Briefs are in `index.html` under "The two sample Briefs", with their PDFs in `briefs`. They are dated, so refresh them when the facts move.

Other wording, such as services, is in `index.html`. Colours are at the top of `css/site.css`.

## Editing on GitHub, in the browser

1. Open `content/site-content.js` and click the pencil.
2. Make the change and click **Commit changes**.
3. Once a host is connected to the repository, the live site updates by itself.

## Editing in VS Code

1. Open this folder and edit `content/site-content.js`. Red underlines mean a quote mark or comma is missing.
2. Save, then open or refresh `index.html` in your browser to check.
3. In Source Control, write a short note, then click **Commit** and **Sync**.

## If the team disappears from the page

A quote mark, comma or bracket is missing in `content/site-content.js`. On GitHub, open the file's **History** to see your last change and restore the earlier text.
