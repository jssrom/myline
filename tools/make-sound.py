"""
Makes the spoken sentences in sound/*.js. You need it only to change them.

  pip install piper-tts numpy      and ffmpeg on the computer
  python3 tools/make-sound.py FOLDER-WITH-THE-VOICES          all of them
  python3 tools/make-sound.py FOLDER-WITH-THE-VOICES hi bn    only these
  KEEP=folder python3 tools/make-sound.py ...                 also keep each sentence as a WAV

The voices are listed in sound/README.md. Each sentence is made whole, because these voices
read a short sentence much better than a word alone. Every sentence is one MP3 whose frames
stand alone, so the page can join them by putting one after another.
"""
import base64, json, os, subprocess, sys, wave, io, pathlib
import numpy as np
from piper import PiperVoice, SynthesisConfig

VOICES = {'ar': ('ar_JO-clartts-medium', 1.15, None), 'en': ('en_GB-alba-medium', 1.1, None), 'ur': ('ur_PK-aegis_female-medium', 1.2, None), 'hi': ('hi_IN-rohan-medium', 1.1, None), 'bn': ('bn_BD-google-medium', 1.15, 11)}
DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
D = {'ar': ['الْأَحَدِ', 'الِاثْنَيْنِ', 'الثُّلَاثَاءِ', 'الْأَرْبِعَاءِ', 'الْخَمِيسِ', 'الْجُمُعَةِ', 'السَّبْتِ'],
     'en': ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
     'ur': ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'],
     'hi': ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
     'bn': ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার']}
SHIFT = {'ar': {'morning': 'يَوْمُ {}، صَبَاحًا.', 'evening': 'يَوْمُ {}، مَسَاءً.', 'night': 'يَوْمُ {}، لَيْلًا.', 'day off': 'يَوْمُ {}، رَاحَة.', 'leave': 'يَوْمُ {}، إِجَازَة.'},
         'en': {'morning': '{}, morning shift.', 'evening': '{}, evening shift.', 'night': '{}, night shift.', 'day off': '{}, day off.', 'leave': '{}, on leave.'},
         'ur': {'morning': '{} کے دن، صبح کی شفٹ۔', 'evening': '{} کے دن، شام کی شفٹ۔', 'night': '{} کے دن، رات کی شفٹ۔', 'day off': '{} کو چھٹی ہے۔'},
         'hi': {'morning': '{} को सुबह की शिफ्ट है।', 'evening': '{} को शाम की शिफ्ट है।', 'night': '{} को रात की शिफ्ट है।', 'day off': '{} को छुट्टी है।'},
         'bn': {'morning': '{} সকালের শিফ্ট।', 'evening': '{} সন্ধ্যার শিফ্ট।', 'night': '{} রাতের শিফ্ট।', 'day off': '{} ছুটি।'}}
PLACE = {'ar': ('اَلْمَكَانُ: {}.', {'warehouse': 'الْمَخْزَنْ', 'kitchen': 'الْمَطْبَخْ', 'shop': 'الْمَحَلّْ', 'site': 'الْمَوْقِعْ', 'branch': 'الْفَرْعْ'}),
         'en': ('Place: the {}.', {k: k for k in ('warehouse', 'kitchen', 'shop', 'site', 'branch')}),
         'ur': ('کام کی جگہ: {}۔', {'warehouse': 'گودام', 'kitchen': 'باورچی خانہ', 'shop': 'دکان', 'site': 'سائٹ', 'branch': 'شاخ'}),
         'hi': ('काम की जगह: {}।', {'warehouse': 'गोदाम', 'kitchen': 'रसोई', 'shop': 'दुकान', 'site': 'साइट', 'branch': 'शाखा'}),
         'bn': ('কাজের জায়গা {}।', {'warehouse': 'গুদাম', 'kitchen': 'রান্নাঘর', 'shop': 'দোকান', 'site': 'সাইট', 'branch': 'শাখা'})}
HOURS = {'ar': 'عَدَدُ السَّاعَاتِ: {}.', 'en': 'Total hours: {}.', 'ur': 'کل گھنٹے: {}۔', 'hi': 'कुल {} घंटे।', 'bn': 'মোট {} ঘণ্টা।'}
TITLE = {'ar': 'مُنَاوَبَاتُكَ هَذَا الْأُسْبُوعْ.', 'en': 'Your shifts this week.', 'ur': 'اس ہفتے آپ کی شفٹیں۔', 'hi': 'इस सप्ताह आपकी शिफ्ट यह है।', 'bn': 'এই সপ্তাহে আপনার শিফ্ট।'}

# Written out, because from the digits the voice says 23 (teis) almost like 30 (tis)
HINDI = 'एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चौवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ'.split()

def sentences(l):
    out = {'title': TITLE[l]}
    for k, name in PLACE[l][1].items(): out['place|' + k] = PLACE[l][0].format(name)
    for i, d in enumerate(DAYS):
        for k, t in SHIFT[l].items(): out[f'{d}|{k}'] = t.format(D[l][i])
    for n in range(1, 61): out[f'hours|{n}'] = HOURS[l].format(HINDI[n - 1] if l == 'hi' else 'ষাট' if l == 'bn' and n == 60 else n)
    if l == 'hi': out['hours|1'] = 'कुल एक घंटा।'
    return out

def speak(v, text, slow, who):
    a = np.concatenate([c.audio_int16_array for c in v.synthesize(text, syn_config=SynthesisConfig(noise_scale=.4, noise_w_scale=.3, length_scale=slow, speaker_id=who))]).astype(np.float32)
    on = np.flatnonzero(np.abs(a) > np.abs(a).max() * .02); r = v.config.sample_rate
    a = a[max(0, on[0] - r // 20):on[-1] + r // 8]; a *= 27000 / np.abs(a).max()
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes(a.astype(np.int16).tobytes())
    return b.getvalue()

def mp3(wav):
    return subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ar', '22050', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '32k', '-reservoir', '0', '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=wav, capture_output=True, check=True).stdout

if __name__ == '__main__':
    here = pathlib.Path(__file__).resolve().parent.parent / 'sound'; keep = pathlib.Path(os.environ['KEEP']) if 'KEEP' in os.environ else None
    for l in sys.argv[2:] or VOICES:
        name, slow, who = VOICES[l]
        v = PiperVoice.load(f'{sys.argv[1]}/{name}.onnx'); at, data = {}, b''
        for k, t in sentences(l).items():
            w = speak(v, t, slow, who); m = mp3(w); at[k] = [len(data), len(m)]; data += m
            if keep: (keep / f'{l}_{k.replace("|", "_").replace(" ", "-")}.wav').write_bytes(w)
        (here / f'{l}.js').write_text('// Made by tools/make-sound.py. Voice and licence: sound/README.md\nTD.sound(' + json.dumps(l) + ',' + json.dumps(at, separators=(',', ':')) + ',"' + base64.b64encode(data).decode() + '");\n')
        print(l, len(at), 'sentences', len(data) // 1024, 'KB')
