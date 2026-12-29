# Pizzico

An attempt to preserve and spread love for the Ligurian tarot game: learn and play tarocchi a pizzico, for two. A sister of [Cirulla](https://github.com/Mpenja/cirulla) and [Cicera](https://github.com/Mpenja/cicera). There are seven lessons, a guided first hand, whole matches, and a page about each of the 78 cards.

It speaks English and Italian, following the phone’s language, with a switch on the title screen.

**Play:** open https://mpenja.github.io/pizzico/ on your phone. On an iPhone, tap Share in Safari, then Add to Home Screen.

- `src/engine.ts` the rules, `src/ai.ts` the computer player (it never sees hidden cards), `src/ending.ts` its exact search of the last 15 tricks
- `src/cards-data.ts` everything the card pages and stories say, each piece of history with its sources; `src/meet.ts` shows it
- `src/lessons.ts` the seven lessons as plain text and cards, `src/learn.ts` and `src/main.ts` the screens
- `src/lang.ts` the two languages; `src/lessons-it.ts` and `src/cards-it.ts` the long Italian texts, the short ones sit beside the English
- `npm run dev` to try it, `npm test` checks the rules and the player, `npm run build && CHROME=/path/to/chrome npm run e2e` plays whole matches in a browser
- `tools/` how the 1865 scans were trimmed and restored

Rules follow [sbiro.eu](https://sbiro-eu.pages.dev/ita/tarocchi-a-pizzico.html), with thanks to the players who shared them.
Cards: F. F. Solesio, Genoa, 1865. Scans: Bibliothèque nationale de France, via Wikimedia Commons, restored for this app; worn letters on 14 cards were replaced with the same letter from other cards in the pack.

## Card backs

Twenty-four, chosen in Options. `tools/backs.py` makes the re-inked 1865 backs and the ones built from the cards; `tools/backs_liguria.py` and `tools/backs_paint.mjs` make the ones about Genoa, Liguria and the Cinque Terre.

## In italiano

Pizzico insegna e fa giocare i tarocchi a pizzico, il gioco ligure di tarocchi per due, con le carte genovesi di F. F. Solesio del 1865. È gratuito e funziona anche senza connessione: apri https://mpenja.github.io/pizzico/ sul telefono. Se conosci il gioco e trovi un errore, nelle regole o nell’italiano, [scrivilo qui](https://github.com/Mpenja/pizzico/issues).

## License

The code is GPL-3.0, see `LICENSE`. The typefaces are under the SIL Open Font License. The 1865 cards are in the public domain; the BnF asks for a credit and allows free non-commercial use of its scans.
