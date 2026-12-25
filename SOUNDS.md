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

Four tracks from OpenGameArt, listed there under CC0. Each is cut to a loop of 26 to 32 seconds with the low end reduced.

| Track | Author | Used for |
| --- | --- | --- |
| [Mecha Collection](https://opengameart.org/content/mecha-collection) | Jonathan So | menus |
| [Heavy Battle 2](https://opengameart.org/content/heavy-battle-2) | MintoDog | fights |
| [Urban Battle](https://opengameart.org/content/urban-battle) | MintoDog | fights |
| [Trance Boss Battle](https://opengameart.org/content/trance-boss-battle) | MintoDog | fights |

Files taken from the `zuujis-cc0/opengameart-music` mirrors on GitHub.

# Commentary voice

112 Korean lines written for this game, spoken by synthetic voices generated offline with Supertonic 3 (Supertone Inc., code MIT, model under its own OpenRAIL-M licence) through sherpa-onnx.

# Voice control

The small word recognizer in the game was trained from scratch for it. Training material: synthetic Korean voices (Supertonic 3 and eSpeak NG), synthetic English voices (Piper LibriTTS-R, trained on [LibriTTS-R](http://www.openslr.org/141/), CC BY 4.0), the game's own sounds as background noise, and the Korean part of [FLEURS](https://huggingface.co/datasets/google/fleurs) (Google, CC BY 4.0) for everyday speech. None of those recordings are included. Microphone sound is processed on the device and is never stored or sent. Voice Training keeps only a small table of numbers on the device.
