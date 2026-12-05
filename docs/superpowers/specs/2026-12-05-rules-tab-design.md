# Rules & notes tab: design

Date: 2026-12-05 · Status: draft, builder check done, waiting for approval

## Why

The Nooraniyah Companion (`nooraniyah-companion.html`) started as a retyped copy of the book. The user's teacher now teaches rules that go beyond the book, and the user wants all of it in one place. The page is already long: 17 lessons plus a Symbols section and a "Key rules" list, so it takes a lot of scrolling. The user will use the new part **mid-recitation**. They are reading the Quran, they see a mark or are about to stop, and they need the answer in one or two taps.

The reading is **Hafs ʿan ʿĀṣim**. The teacher said it is the one most people use. The Madani-print mushaf and quran.com's Uthmani text both follow it.

## Goals

- Add a second tab, **Rules & notes**, next to the book. The user chose two tabs.
- The tab opens on a **"What do you see?" grid** of big tappable marks and word endings (approach A, chosen by the user). Tapping a tile opens a short card: what to do in one line, then 2–3 Quran examples you can tap to hear, then the teacher's note.
- Rules that have no mark to look at (heavy letters, qalqala, noon rules, counting the stretch…) go in folded topic sections below the grid.
- Each new thing the teacher covers can be added as a tile or a topic without changing the layout.
- First content: the two zeros on the alif, and stopping (waqf). Details are below.

## Non-goals

- No search box. Typing on a phone mid-recitation is awkward, and Arabic marks are hard to type.
- No sorting by class date. The user wants to look things up, not revise in order. Each card still says when the teacher covered it.
- No rules from other readings (Warsh and so on).
- Rawm and ishmām (finer ways of stopping) are left out for now, unless the teacher covers them.

## Anti-goals (what would count as failure)

- Paragraphs to read before reaching the answer. The one-line answer must come first on every card.
- Any rule presented as certain when it isn't. Open questions go to the teacher and are marked as such on the page (see below).
- Changing book content without checking it against the PDF ([[book-fidelity]]).
- Breaking offline use of the iPhone home-screen app, or the Safari fixes already made.

## Approaches considered

| | Approach | Trade-off | |
|---|---|---|---|
| A | "What do you see?" grid first, grouped by where the mark sits; folded topics below | Fastest when you can see the mark; markless rules are one scroll down | **Chosen** |
| B | Topic list only | Tidy, but you must know which topic a mark belongs to: slow mid-recitation | |
| C | Search box plus topics | Typing on a phone mid-recitation is awkward | |

## How it is built (decided)

- **Same file, two views.** Both tabs live in `nooraniyah-companion.html` and switch by URL hash (`#book` / `#rules`) so a tab can be bookmarked. Rules reuse the existing tap-to-spell breakdown (`breakdownHTML`), `stopForm`, the audio clip engine and the styles. The service worker needs no new page; only new audio files are added to its list and `VERSION` is bumped.
- **Tab bar** at the very top of the sticky nav: `Book | Rules & notes`. In the Book view the nav shows what it shows now (lesson links, Jump menu, With notes / Book only). In the Rules view it shows the grid groups to jump to.
- **What moves:** the "Key rules to keep in mind" section moves out of the Book view into Rules (as topics, or as tiles where a rule has a mark). The **Symbols** section stays in the Book view because the lessons refer to it and its colours. The "Small marks above the line" rule is split up: each mark becomes its own tile in Rules.

### The grid (first version)

```
ON A LETTER      ۟ round zero · ۠ oval zero · ٱ joining alif · ـۢ small meem
WHEN YOU STOP    ـَ ـُ ـِ (vowel) · ـًا · ـٌ ـٍ · ة / ةً · long vowel (ا و ى)
BETWEEN WORDS    ۘ · ۙ · ۚ · ۖ · ۗ · ۛ …ۛ · ۝ verse end
```

Each tile shows the mark large on a letter (the way Symbols shows marks on بـ) and a 1–3 word label. Tapping a tile opens its card in place: one tile open at a time, and the page scrolls so the card is in view. On phones the grid is 3–4 tiles per row, and tiles are big enough to tap with a thumb.

### A card

1. **What to do**, in one line (for example "Skip it when reading on. Say it when you stop.").
2. **Examples**, 2–3 Quran words with their surah:ayah. Tapping a word plays Sheikh al-Husary (al-Muʿallim), cut the same way the Lesson 17 written-vs-read table is cut (`RASM` / `RASMA`). Where it helps, show the word **read on vs stopped on** side by side, both audible.
3. **From my teacher · 5 Dec 2026**: their wording, kept short.
4. **Check with teacher** line, only when something is open.
5. Small source line (mushaf notes, quran.com).

### Content: the two zeros

- **Round zero ۟:** the letter is never read, whether you stop or carry on. Examples: قَالُوا۟, يَتۡلُوا۟, قَوَارِيرَا۟ (76:16).
- **Oval zero ۠:** skip the alif when reading on, say it when you stop. It is seven words. أَنَا comes up very often, which is why the mark looks common. The words, checked against quran.com's Uthmani text on 2026-12-05:
  - أَنَا۠ (everywhere, for example 2:258 and 26:20)
  - لَّـٰكِنَّا۠ (18:38)
  - ٱلظُّنُونَا۠ (33:10)
  - ٱلرَّسُولَا۠ (33:66)
  - ٱلسَّبِيلَا۠ (33:67)
  - قَوَارِيرَا۠ (76:15, the first of the two)
  - سَلَـٰسِلَا (76:4)
- **Audio contrast:** أَنَا mid-verse (alif dropped) against a verse that ends on one of these words, such as ٱلظُّنُونَا (33:10), where Husary stops and says the alif. The builder confirms in the audio that he does.
- **سَلَـٰسِلَا:** the card prints it with the **oval** zero, as the book does (the site's Lesson 17 table, `RASM`, 76:4). It counts toward the seven. A note says that some prints, quran.com among them, show it with the round zero, and that in Hafs you may stop on it with or without the alif. **Check with teacher:** which way she wants you to stop.

### Content: stopping (waqf)

| You stop on | You say | Example |
|---|---|---|
| a fatha, damma or kasra | sukoon (for example وَ → just "w") | teacher's rule |
| ـًا (double fatha) | a 2-count "aa" | teacher's exception 1 |
| ة (or ةً, ةٌ, ةٍ) | ه with a sukoon: "h" | teacher's exception 2; tanween on ة does **not** become aa |
| ـٌ or ـٍ (double damma or kasra) | sukoon, and the "n" goes | added (the user asked for it) |
| a long vowel (ا و ى) | unchanged | added (the user asked for it) |

Each stopping row is a tile under "When you stop". Tanween on hamza with no alif after it (جَزَآءً) is also stopped with "aa", and it goes in the ـًا card. Examples are verse-final words Husary stops on, so the audio really is the stopping form. Reuse `stopForm` to show the written word → how you say it. *Builder's call:* `stopForm` currently turns a final ءً with no alif after it (جَزَآءً) into a sukoon. Fix it to give "aa". This also corrects Lesson 17's stopping notes, which is wanted.

### First version scope (builder's call)

- **Every tile in the grid ships tappable.** The zeros and stopping cards are complete, with teacher notes and Husary audio. The joining alif, small meem, stop signs and verse end use the existing Key rules / "Small marks" text, with no audio for now, and one example word each in text. Audio for those comes later. They get no teacher block until the teacher covers them.

### Teacher blocks

- The teacher covered the zeros and stopping in class on 5 Dec 2026. The user's own account of what she said is the source. Keep it close to their wording:
  - **Round zero:** "the alif is never pronounced."
  - **Oval zero:** "it comes on seven words. If you stop on the word you pronounce it; if you connect to the next word you don't. Usually it isn't pronounced, because you wouldn't stop in those places."
  - **Stopping:** "you pause on the sukoon. You wouldn't say the fatha, damma or kasra. A final waw with a fatha ends on just the w sound." Exceptions: "double fatha becomes one fatha with a stretch, like an alif" and "a closed taa (taa marbūṭa) changes to a haa with a sukoon."
- The ـٌ/ـٍ and long-vowel rows have **no** teacher block. They carry "Added: standard tajweed, not from class."

## Also to do

- **Lesson 6 أَنَا:** the site writes أَنَا۟ (round zero) in Lesson 6's notes and its p.9 row. The mushaf uses the oval ۠. Check the book PDF (p.9, at the quranclasses.net link in the page header; fetch it into the scratchpad): if the book prints the oval, fix the site; if it prints the round zero, keep it and add a note.
- Save the new decisions to memory: two tabs, lookup-first grid, Hafs.

## Left to the builder

- Exact tile sizes, colours, and how the open card is styled, within the existing vintage-but-clean look: no pills, aligned cards ([[nooraniyah-design-direction]]).
- Which example verses to use, as long as each is checked against quran.com and the audio.
- How the Key rules that move into Rules are split between tiles and topics.
- Remapping everything that points at `#rules` today (nav, Jump menu, saved scroll position, the "See Key rules" links in lesson notes) once that id moves.
- Adding the new audio files to `sw.js` and bumping `VERSION`.
