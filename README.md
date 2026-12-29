# Starweaver

Swap stars above a mountain observatory to untangle 24 constellations. Find the fewest swaps to earn a perfect weave.

[Play in browser](https://raresportan.github.io/starweaver/)

![Starweaver gameplay screenshot](The-Crown.png)

## Install for offline play

Open [the game](https://raresportan.github.io/starweaver/) online and wait for **Ready to play offline**. You can install it from Chrome or Edge, or choose **File → Add to Dock** in Safari on Mac. Open the installed game once online to cache its files. Progress is saved on your device.

## How to play

Click two stars or drag one onto another. Clear every red knot by untangling the threads and keeping them away from unrelated stars. Stars in diamond frames are fixed. Match the target for a perfect weave.

Use H for a hint, Z to undo, R to reset, A for the atlas, M for sound and Control-Command-F for full screen. Your current puzzle and best scores save locally. Switching puzzles starts a fresh attempt.

## Building

Run `./build.sh` with the macOS command line tools. The included levels are generated deterministically by `node generate.cjs`. The generator enumerates valid embeddings, then computes optimal swap counts from permutation cycles.

For a separate preferences domain and automated playthrough run `./build.sh -D TEST` followed by `./Starweaver.app/Contents/MacOS/Starweaver` from this folder. Run `./build.sh` again to restore the playable build.

## Browser build

Run `./build-web.sh` with Python 3 installed, then `python3 -m http.server 8000 --directory dist`. Open [the local game](http://localhost:8000/). Pushes to `main` deploy the browser build to GitHub Pages.

For the native Mac version, run `./build.sh` and open **Starweaver.app**.
