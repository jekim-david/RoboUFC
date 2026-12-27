# Sounds

The game mixes these recordings into one file. The two collections used as sources list every pack below as CC0 (public domain, no attribution required).

| Pack | Used for |
| --- | --- |
| Kenney "Impact Sounds" | punches, kicks, guard, steps, bell |
| Kenney "Voiceover Pack: Fighter" | Round 1, Round 2, Final Round, Fight, result calls |
| 100 CC0 wood / metal SFX | metal sheets, slams, falling parts |
| 75 CC0 breaking / falling / hit SFX | breaking armour, clanks, glass |
| 100 CC0 SFX #2 | steam |
| "bb - Smol Mechanisms (May 2021)" | motors |
| "Micro Pack - Organic Wooshes", sfx-kit | swings |
| SoundKit | arena crowd, clapping |
| Warfork (CC0 sounds) | electric arcs |

Sources: `Boyquotes/kenney-impact-sounds-for-godot`, `Robj1925/free-sfx-library` on GitHub.

# Music

The menu track is [Racing Game Menu](https://opengameart.org/content/racing-game-menu) by MintoDog. The three fight tracks are from the [Retro Wave (Collection)](https://opengameart.org/content/retro-wave-collection) by HoliznaCC0. Both are listed under CC0 on OpenGameArt. Each is cut to a seamless loop of 31 to 42 seconds with the lowest and highest sounds softened.

| Track | Used for |
| --- | --- |
| Racing Game Menu | menus |
| Night Life | fights |
| Mutant Club | fights |
| 50 Over The Speed Limit | fights |

Files taken from the `zuujis-cc0/opengameart-music-22` and `opengameart-music-23` mirrors on GitHub.

# Commentary voice

116 Korean lines written for this game, spoken by synthetic voices generated offline with Supertonic 3 (Supertone Inc., code MIT, model under its own OpenRAIL-M licence) through sherpa-onnx.

# Voice control

The small word recognizer in the game was trained from scratch for it. Training material: synthetic Korean voices (Supertonic 3 and eSpeak NG), synthetic English voices (Piper LibriTTS-R, trained on [LibriTTS-R](http://www.openslr.org/141/), CC BY 4.0), the game's own sounds as background noise, and the Korean part of [FLEURS](https://huggingface.co/datasets/google/fleurs) (Google, CC BY 4.0) for everyday speech. None of those recordings are included. Microphone sound is processed on the device and is never stored or sent. Voice Training keeps only a small table of numbers on the device.
