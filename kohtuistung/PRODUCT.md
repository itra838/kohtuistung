# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
The owner and their circle of friends (young adults, mixed group with couples) playing at a New Year's Eve party. Everyone holds their own phone in a dim living room, often after a few drinks; one person may test the game alone beforehand.

## Product Purpose
Kohtuistung is a bold 18+ "who is most likely" party game run as a mock court session for 3–15 players. The point is not to convict but to listen: everyone votes anonymously, the accused explains why people chose them and then defends themselves, and the jury decides whether it convinced them. Tasks leave no trace. Success: the group laughs, gets to know each other, nobody gets stuck on the UI, and nothing is kept after the night.

## Positioning
Every courtroom function happens on the phones: two sliders (craziness and length, median of all), anonymous voting, a two-part testimony, a jury, face-offs on ties, honor cards with praise between attacks, and a deck whose intensity rises in waves.

## Operating Context
One shared courtroom (single room, no room codes) at kohtuistung.maxonoptics.workers.dev. Played in Estonian. Phones only; people read cards aloud. A moment game: nothing is saved.

## Capabilities and Constraints
- Cards with heat 1–10; Ülemkohus = heat 7–10 (honest yes/no answer; a conviction gives a 2x harder task).
- Honor cards (aukaardid): positive questions, the honored one gets no task and becomes the next judge.
- Task packages: Draamakool, Rahvuslik kohus, Füüsiline kohus, Seltskonnakohus, Segakohus. No messages, posts, calls, drinking or marks.
- One right to silence per player.
- Solo play allowed for testing.
- Card game mode at /kaardimang, no accounts or shared room: either one phone passed around as an automatic deck (voting by pointing on the count of three), or a printable deck (A4, 63 × 88 mm, with backs, also as a ready PDF).
- Every card and task has its own coat of arms. Icons are mapped in kaardi_ikoonid.mjs; after changing cards rerun it and kaardi_pdf.mjs.
- Cloudflare Worker + Durable Object; static assets in public/.

## Brand Commitments
- Name: Kohtuistung. Voice: playful, cheeky Estonian, short sentences.
- Inspiration (user's words): Estonian coat of arms and the Estonian Tax and Customs Board website, but the game itself youthful and clean. No official state or court symbols or logos may be used — original emblem only.

## Product Principles
- Readable in one glance on a phone in a dark room.
- Every action is one big tap.
- Drama at the verdict, calm everywhere else.
- Anonymity is sacred.
- Listen first, judge second.
