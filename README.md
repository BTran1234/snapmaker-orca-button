<div align="center">

<img src="docs/icon.png" width="120" alt="">

# Open in Snapmaker Orca

**One click from Printables, MakerWorld or Thingiverse to your Snapmaker Orca build plate.**

![Chrome extension](https://img.shields.io/badge/Chrome-extension-0a8f8c)
![Manifest V3](https://img.shields.io/badge/Manifest-V3-0a8f8c)
![No tracking](https://img.shields.io/badge/tracking-none-ff8a20)

<img src="docs/demo.gif" width="800" alt="Choosing Open in Snapmaker Orca on a Printables model, then the model appearing on the build plate in Snapmaker Orca">

</div>

Model sites have one-click buttons for PrusaSlicer and Bambu Studio, but not for Snapmaker Orca. This extension fixes that, so you can skip downloading the file and importing it by hand.

## What it does

| Site | What you get |
| --- | --- |
| **Printables** | The **Slice** button and its menu open Snapmaker Orca |
| **MakerWorld** | **Open in Bambu Studio** becomes **Open in Snapmaker Orca** (log in to MakerWorld first) |
| **Thingiverse** | A new **Snapmaker Orca** button next to each file, and next to "Download all files" |

<table>
<tr>
<td width="50%"><img src="docs/makerworld.png" alt="MakerWorld button reading Open in Snapmaker Orca"></td>
<td width="50%"><img src="docs/thingiverse.png" alt="Thingiverse page with a Snapmaker Orca button"></td>
</tr>
<tr>
<td align="center">MakerWorld</td>
<td align="center">Thingiverse</td>
</tr>
</table>

## Install

1. Click **Code > Download ZIP** above and unzip it somewhere permanent. Chrome runs the extension from that folder, so don't move or delete it afterwards.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder (the one containing `manifest.json`).
4. Reload any model pages you already had open.

The first time you use it, Chrome asks whether to open Snapmaker Orca. Tick **Always allow** to skip that next time.

**Updating:** replace the files in that folder with the new ones, then click the reload arrow on the extension's card in `chrome://extensions`.

## Good to know

- **Want PrusaSlicer or Bambu Studio back?** Click the extension's icon and untick the box. The original buttons return.
- **A new Orca window opens every time?** Turn on the option in Orca's Preferences that allows only one instance.
- **Where do files go?** Orca saves them in its own download folder, which you can change in its Preferences.
- Tested on Windows 10 with Snapmaker Orca 2.4.0.

## How it works

Snapmaker Orca registers `snapmaker-orca://open?file=<url>` links and downloads the file itself. The extension catches the link a site makes for another slicer and turns it into one of those. On Thingiverse it adds its own button, which looks up the file's address and builds the link.

It runs only on these three sites, and it doesn't collect or send any data about you.

## Problems?

Model sites change their pages from time to time. If a button stops working, [open an issue](../../issues) with the site and a link to the model.

---

<sub>Unofficial community project, not affiliated with Snapmaker, Printables, MakerWorld or Thingiverse. The demo shows the <a href="https://www.printables.com/model/157338-tesla-wall-charger-plug-holder-with-cable-hook">Tesla Wall Charger Plug Holder with Cable Hook</a> by cptskippy.</sub>
