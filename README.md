# Open in Snapmaker Orca

Chrome extension that sends models from Printables, Thingiverse and MakerWorld straight to Snapmaker Orca.

## Install

1. On GitHub, click **Code > Download ZIP** and unzip it somewhere permanent. Chrome runs the extension from that folder, so it stops working if the folder moves.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder (the one containing `manifest.json`).
4. Reload any model pages you already had open.

The first time, Chrome asks whether to open Snapmaker Orca. Tick "Always allow" to skip that on later clicks.

## Use

| Site | What to click |
| --- | --- |
| Printables | The site's own **Slice** button, with PrusaSlicer selected |
| MakerWorld | The site's own **Open in Bambu Studio** button (you must be logged in) |
| Thingiverse | The green **Snapmaker Orca** button next to a file or "Download all files" |

On Printables and MakerWorld the extension changes the slicer link to a Snapmaker Orca link. To use PrusaSlicer or Bambu Studio again, click the extension's icon and untick the box.

Each click opens a new Orca window unless Orca's preference to allow only one instance is on.

## How it works

Snapmaker Orca registers `snapmaker-orca://open?file=<url>` links with Windows and downloads the file itself. The extension only builds that link. It collects no data.
