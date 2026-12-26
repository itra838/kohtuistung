# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
The owner and their circle of friends (young adults, mixed group with couples) playing at a New Year's Eve party. Everyone holds their own phone in a dim living room, often after a few drinks; one person may test the game alone beforehand.

## Product Purpose
Kohtuistung is a bold 18+ "who is most likely" party game run as a mock court session. Each card is a case; everyone votes anonymously for the guilty one, the app appoints an impartial judge, and hands out themed creative penalties. Success: the group laughs, nobody gets stuck on the UI, and the game never feels too serious.

## Positioning
Every courtroom function happens on the phones — anonymous voting, statistically impartial judge, a constitution vote choosing the penalty package, limited reveals, appeals by vote — with a deck whose intensity rises in waves.

## Operating Context
One shared courtroom (single room, no room codes) at kohtuistung.maxonoptics.workers.dev. Played in Estonian. Phones only; rounds of ~45 seconds; people read cards aloud.

## Capabilities and Constraints
- 71 cards with heat 1–10; Ülemkohus = heat 7–10 (interrogation or a 2x harder penalty).
- Penalty packages: Draamakool, Rahvuslik kohus, Füüsiline kohus, Digikohus, Segakohus. No drinking penalties.
- Max 2 reveals per player, usable only by the convicted player on their own conviction card.
- Solo play allowed for testing.
- Cloudflare Worker + Durable Object; static assets in public/.

## Brand Commitments
- Name: Kohtuistung. Voice: playful, cheeky Estonian, short sentences.
- Inspiration (user's words): Estonian coat of arms and the Estonian Tax and Customs Board website, but the game itself youthful and clean. No official state or court symbols or logos may be used — original emblem only.

## Product Principles
- Readable in one glance on a phone in a dark room.
- Every action is one big tap.
- Drama at the verdict, calm everywhere else.
- Anonymity is sacred; only reveals break it.
