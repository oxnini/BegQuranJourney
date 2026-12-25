# Surahs tab: memorising, verse by verse

**Why.** One place to open every day: hear and learn the surah in hand, keep the memorised ones alive, and see what was done.
Asked for 24 Dec 2026, with quran411's surah page as the model (previous / next verse, full transliteration, current verse lit).

## Decisions
- **Third tab, first in line.** It opens there the first time; after that on whichever tab was used last.
- **38 surahs**: al-Fatihah and 78–114, 571 verses. Starting list: learning 111, 110; memorised 114, 113, 112, 109, 108.
- **Text** is Hafs, and must agree letter for letter in quran.com, the King Fahd Complex text and Tanzil or the build stops.
- **Audio** is Husary's teaching recitation, one file per verse. 114:6 had a spoken closing formula after the verse; it is cut.
- **Transliteration** comes from the lessons' own spelling engine, read joined up and stopped at the verse end.
- **Review dates**: smooth 1, 3, 7, 14, 30 days; a few slips 2 days and one step back; needs work tomorrow, from the start.
  Reciting early is logged but does not push the date out. The person judges how it went; the page never listens or marks.
- **The list, log and notes stay on the device** (localStorage `nq-hifz`). Back up = copy or file; restore merges, newest copy of each surah wins.
- **"My turn"** puts the pause inside the clip, because a locked phone stops timers.

## Files
- `surahs.js`, `surahs.css`: the tab. `surah-data.js`, `audio/q/`: made by `tools/build_surahs.py` (`--verify` re-checks the text).
- `sw.js`: page files are compared with the live site at every opening, so there is no version number to bump.
  After adding or changing audio, run `python3 tools/build_sw.py`; `tools/check.sh` fails if it was forgotten.
- `tools/checks-surahs.js`: this tab's checks, loaded only with `?check`, on a separate saved key.
