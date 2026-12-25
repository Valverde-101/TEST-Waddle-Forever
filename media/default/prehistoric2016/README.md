# Prehistoric Party 2016

The timeline in `src/server/updates/prehistoric-2016.ts` starts preparation
January 13. The party runs January 20 through February 3. The February 4
update removes its temporary routes. The January client uses feature selector
20151100 and day locks 64, 66, 68, 70, 72 and 73. The day-index epoch is
inferred from the archived client and historical dates.

## Assets and compatibility

- `sources.json` records the archive URL, relative path and SHA-256 of each
  original SWF. Audio files are not included.
- The main folders contain the archived party assets. The concurrent UFO
  engine rooms and character dialogues live under
  `related/operation-crustacean`.
- `compat` contains derived assets. The January feature JSON supplies the
  January quest definitions in the archived client. The archived Features
  SWF contains another party's maze tasks. The client patch initializes a
  missing debug-only collection, and the island-map patch lets the January
  map note handle its own Go There button.
- The dino-puffle selector uses the January adoption list and existing puffle
  paper art. Native membership checks run on selection. The five adapted
  engine rooms keep the concurrent UFO maze flags in slots 11–15, separate
  from the January tasks.
- English dialogue strings are explanatory paraphrases. The archived
  character dialogue clips and their original item IDs are retained.
- `compat/sha256.json` pins the checked-in derived SWFs. Original files
  remain unchanged.

## Verification

Run from the repository root

```sh
python scripts/verify-prehistoric-2016.py
NODE_ENV=dev node --import tsx scripts/waddle-prehistoric-2016-test.cjs
node node_modules/typescript-7/bin/tsc --noEmit --pretty false
```

Rebuild compatibility assets with Java and JPEXS Free Flash Decompiler
26.6.0

```sh
python scripts/build-prehistoric-2016-compat.py --ffdec-jar /path/to/ffdec-cli.jar --output /tmp/prehistoric-compat
```

Review rebuilt assets before replacing the checked-in copies and update their
hashes deliberately. The tests cover server behavior and file integrity.
Interactive Flash/Electron playthroughs are still needed to verify the
complete visual and input experience.
