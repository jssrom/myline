# The voices

Each file holds about a hundred short sentences in one language: every day of the week with every shift, five places, and 1 to 60 hours. The page joins the ones it needs into one MP3. They were made with [Piper](https://github.com/OHF-Voice/piper1-gpl) by [tools/make-sound.py](../tools/make-sound.py).

These recordings are not part of the site that people open: the voice is switched off in `src/config.js`, and `npm run build` leaves this folder out. Read the terms below before you switch it on, because the product is sold. Each recording keeps the terms of its voice:

| File | Voice | Terms |
|---|---|---|
| `ar.js` | [ar_JO-clartts-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/clartts/medium), from the [ClArTTS](https://www.clartts.com/) recordings | CC BY 4.0 |
| `en.js` | [en_GB-alba-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/alba/medium), from [recordings of the University of Edinburgh](https://datashare.ed.ac.uk/handle/10283/3270) | CC BY 4.0 |
| `ur.js` | [ur_PK-aegis_female-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/ur/ur_PK/aegis_female/medium) | MIT |
| `hi.js` | [hi_IN-rohan-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/hi/hi_IN/rohan/medium), from [IndicTTS](https://www.iitm.ac.in/donlab/indictts) | [Licence of IIT Madras](https://www.iitm.ac.in/donlab/indictts/downloads/license.pdf). Copyright 2016 TTS Consortium, TDIL, Meity, represented by Hema A Murthy & S Umesh, IIT Madras. All rights reserved. |
| `bn.js` | [bn_BD-google-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/bn/bn_BD/google/medium), speaker 11, from [OpenSLR 37](http://www.openslr.org/37/) and [CMU Indic](http://festvox.org/cmu_indic/index.html) | CC BY-SA 4.0. The recordings here are under the same licence. |

They are machine voices. We played every sentence to a speech recogniser, which understood the days, the shifts and almost every number, but no native speaker has listened to them yet. If one sounds wrong to you, please open an issue and say which day and shift it was.
