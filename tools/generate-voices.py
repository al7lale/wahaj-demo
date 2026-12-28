"""Records the 108 hero shouts in assets/ with Microsoft neural voices.

    python tools/generate-voices.py            record all, then check
    python tools/generate-voices.py mage tide  record only these heroes
    python tools/generate-voices.py --check    check the texts and the files, no network

Needs edge-tts (pip install edge-tts). Only the lines below are sent. The game itself never goes online.

Every Arabic line is fully voweled, because an unvoweled word is guessed by the voice. The words of
"call" and "cheer" are the bubbles in assets/hype.js (`lines` there says who has which), the words of "ult"
the power names in assets/marks.js. tests/v141.mjs compares them, so a change there must be made here as well.
A last word that ends in ة is written with ه here, because the voices read ةْ as an audible ت.
"""
import asyncio
import sys
import unicodedata
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
MOODS = ("call", "cheer", "ult")
RATE = "+8%"  # a little quicker than reading aloud: these are shouts

# The shared callouts: [Arabic, English].
KAFU = ("كَفُو!", "Nice!")
YALLA = ("يَلَّا!", "Let's go!")
FIRE = ("أَشْعِلْهَا!", "On fire!")
WOW = ("رَائِعْ!", "Awesome!")
BEAST = ("وَحْشْ!", "Beast!")
CHAMPION = ("بَطَلْ!", "Champion!")
LEGEND = ("كَفُو عَلَيْكْ!", "Legend!")
BOSS = ("زَعِيمْ!", "Boss!")

# hero: (Arabic voice, pitch), (English voice, pitch), call, cheer, ult
# No two heroes share a voice. The five heroines have women's voices.
CAST = {
    "warrior": (("ar-SA-HamedNeural", "-4Hz"), ("en-US-GuyNeural", "-2Hz"), FIRE, CHAMPION, ("تَاجُ الرَّعْدْ!", "Thunder crown!")),
    "ninja": (("ar-EG-ShakirNeural", "+10Hz"), ("en-US-EricNeural", "+8Hz"), YALLA, BEAST, ("غِرْبَانُ اللَّيْلْ!", "Night ravens!")),
    "samurai": (("ar-JO-TaimNeural", "-6Hz"), ("en-US-ChristopherNeural", "-4Hz"), WOW, BOSS, ("أَلْفُ نَصْلْ!", "Thousand blades!")),
    "lancer": (("ar-AE-HamdanNeural", "+2Hz"), ("en-GB-OliverNeural", "+2Hz"), KAFU, LEGEND, ("حِرَابُ الشَّمْسْ!", "Solar lances!")),
    "heavy": (("ar-IQ-BasselNeural", "-16Hz"), ("en-US-RogerNeural", "-16Hz"), FIRE, BEAST, ("جَبَلٌ يَتَصَدَّعْ!", "Mountain breaker!")),
    "archer": (("ar-SY-LaithNeural", "+8Hz"), ("en-IE-ConnorNeural", "+6Hz"), WOW, CHAMPION, ("رِيشُ الْعَاصِفَهْ!", "Storm feathers!")),
    "dragon": (("ar-YE-SalehNeural", "-12Hz"), ("en-AU-WilliamMultilingualNeural", "-12Hz"), YALLA, BOSS, ("اِسْتِدْعَاءُ التِّنِّينْ!", "Dragon awakening!")),
    "shadow": (("ar-LB-RamiNeural", "-10Hz"), ("en-US-SteffanNeural", "-12Hz"), FIRE, BEAST, ("حَصَادُ الظَّلَامْ!", "Night harvest!")),
    "gunner": (("ar-KW-FahedNeural", "-6Hz"), ("en-US-BrianNeural", "-6Hz"), KAFU, LEGEND, ("قَصْفٌ مَدَارِيّْ!", "Orbital bombardment!")),
    "falcon": (("ar-OM-AbdullahNeural", "+10Hz"), ("en-NZ-MitchellNeural", "+8Hz"), YALLA, CHAMPION, ("مَخَالِبُ الْكُسُوفْ!", "Eclipse talons!")),
    "mirror": (("ar-BH-AliNeural", "+2Hz"), ("en-CA-LiamNeural", "+0Hz"), WOW, LEGEND, ("قَصْرُ الزُّجَاجْ!", "Glass palace!")),
    "wameed": (("ar-LY-OmarNeural", "+6Hz"), ("en-US-AndrewNeural", "+6Hz"), FIRE, BOSS, ("عَيْنُ الْعَاصِفَهْ!", "Storm eye!")),
    "madar": (("ar-QA-MoazNeural", "-2Hz"), ("en-ZA-LukeNeural", "-2Hz"), KAFU, CHAMPION, ("مَدَارُ الْخُسُوفْ!", "Lunar orbit!")),
    "mage": (("ar-AE-FatimaNeural", "+6Hz"), ("en-US-AriaNeural", "+4Hz"), WOW, LEGEND, ("قَلْبُ الشِّتَاءْ!", "Winter heart!")),
    "watar": (("ar-KW-NouraNeural", "+2Hz"), ("en-US-JennyNeural", "+2Hz"), KAFU, CHAMPION, ("نَشِيدُ الشَّفَقْ!", "Twilight anthem!")),
    "roots": (("ar-SA-ZariyahNeural", "-8Hz"), ("en-GB-HollieNeural", "-6Hz"), YALLA, BOSS, ("غَابَةُ الْأَشْوَاكْ!", "Thorn forest!")),
    "tide": (("ar-BH-LailaNeural", "-2Hz"), ("en-AU-NatashaNeural", "-2Hz"), FIRE, BEAST, ("مَوْجَةُ اللُّؤْلُؤْ!", "Pearl surge!")),
    "tayf": (("ar-QA-AmalNeural", "+12Hz"), ("en-US-MichelleNeural", "+8Hz"), YALLA, BEAST, ("أَنْيَابُ اللَّيْلْ!", "Night fangs!")),
}


def lines(heroes=CAST):
    """Every clip as (file name, voice, pitch, text)."""
    for hero in heroes:
        *voices, call, cheer, ult = CAST[hero]
        for mood, words in zip(MOODS, (call, cheer, ult)):
            for i, lang in enumerate(("ar", "en")):
                yield f"vc-{hero}-{mood}-{lang}.mp3", *voices[i], words[i]


def bare_letters(text):
    """Arabic letters whose sound is not written out. A fully voweled line has none."""
    marks, letters = "\u064b\u064c\u064d\u064e\u064f\u0650\u0651\u0652", []
    for c in unicodedata.normalize("NFC", text):
        if c in marks:
            letters[-1][1] += c
        else:
            letters.append([c, ""])
    out = []
    for i, (c, own) in enumerate(letters):
        if not "\u0621" <= c <= "\u064a" or set(own) - {"\u0651"}:
            continue
        before = letters[i - 1] if i else ["", ""]
        after = letters[i + 1] if i + 1 < len(letters) else ["", ""]
        # A long vowel is written by the letter itself, and the ل of a sun article is silent.
        long = c in "اىآ" or c == "و" and "\u064f" in before[1] or c == "ي" and "\u0650" in before[1]
        if not long and not (c == "ل" and before[0] == "ا" and "\u0651" in after[1]):
            out.append(c)
    return out


def frames(data):
    """Splits an MP3 without tags into its frames, and gives the seconds of one frame."""
    rates = {3: (44100, 48000, 32000), 2: (22050, 24000, 16000)}
    kbits = {3: (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320),
             2: (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)}
    if data[:3] == b"ID3":
        data = data[10 + (data[6] << 21 | data[7] << 14 | data[8] << 7 | data[9]):]
    out, at, seconds = [], 0, 0
    while at + 4 <= len(data):
        _, b, c, _ = data[at:at + 4]
        kind = b >> 3 & 3
        if data[at] != 255 or b >> 5 != 7 or kind not in rates or b >> 1 & 3 != 1 or c >> 4 == 15 or c >> 2 & 3 == 3:
            raise ValueError(f"not an MP3 frame at byte {at}")
        rate, samples = rates[kind][c >> 2 & 3], 1152 if kind == 3 else 576
        size = samples // 8 * kbits[kind][c >> 4] * 1000 // rate + (c >> 1 & 1)
        if size < 24 or at + size > len(data):
            raise ValueError("cut in the middle of a frame")
        out.append(data[at:at + size])
        at, seconds = at + size, samples / rate
    if not out:
        raise ValueError("empty")
    return out, seconds


def trim(data):
    """Cuts the long silence the service adds after the words, on whole frames, so nothing is encoded twice.

    The front is never cut. A frame may keep part of its sound in the frames before it (the bit reservoir), and
    in these streams only the very first frame starts without such a debt. It costs about a tenth of a second.
    """
    parts, _ = frames(data)
    if parts[0][4]:
        raise ValueError("the first frame needs data from before the file")
    # The gain field of each frame says how loud it is: 4 steps are 6 dB. (MPEG-2, one channel.)
    # A frame that carries no data has a meaningless gain.
    fields = [int.from_bytes(f[4:9], "big") for f in parts]
    gains = [n >> 2 & 255 if n >> 19 & 4095 else 0 for n in fields]
    # Quieter than 60 dB under the loudest frame is silence, and so is the hiss of the service, which stays below 142.
    # The last sound also gets more than a quarter of a second to fade, so no word is ever clipped.
    last = max(i for i, gain in enumerate(gains) if gain > max(max(gains) - 40, 142))
    return b"".join(parts[:last + 13])


def check():
    faults, total = [], 0
    for name, _, _, text in lines():
        if name.endswith("-ar.mp3") and bare_letters(text):
            faults.append(f"{name}: no vowel on {' '.join(bare_letters(text))} in {text}")
        try:
            data = (ASSETS / name).read_bytes()
            total += len(data)
            parts, seconds = frames(data)
            if parts[0][4]:
                faults.append(f"{name}: the first frame needs data from before the file")
            if not .25 < len(parts) * seconds < 2.5:
                faults.append(f"{name}: {len(parts) * seconds:.2f} s long")
        except (OSError, ValueError) as error:
            faults.append(f"{name}: {error}")
    print(f"{len(list(lines()))} clips, {total / 1024:.0f} KB")
    print("\n".join(faults) or "all good")
    return not faults


async def record(gate, name, voice, pitch, text):
    import edge_tts

    async with gate:
        for attempt in range(4):
            try:
                speech = edge_tts.Communicate(text, voice, pitch=pitch, rate=RATE)
                sound = b"".join([part["data"] async for part in speech.stream() if part["type"] == "audio"])
                return name, trim(sound)
            except Exception as error:
                if attempt == 3:
                    raise RuntimeError(f"{name}: {error}") from error
                await asyncio.sleep(2 ** attempt)


async def main(heroes):
    unvoweled = [text for name, _, _, text in lines(heroes) if name.endswith("-ar.mp3") and bare_letters(text)]
    if unvoweled:
        sys.exit("Not fully voweled: " + " ".join(unvoweled))
    gate = asyncio.Semaphore(6)
    clips = await asyncio.gather(*(record(gate, *line) for line in lines(heroes)))
    # Nothing is replaced until every clip has arrived.
    for name, data in clips:
        (ASSETS / name).write_bytes(data)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    chosen = [a for a in sys.argv[1:] if a != "--check"]
    if unknown := [a for a in chosen if a not in CAST]:
        sys.exit("No such hero: " + " ".join(unknown))
    if "--check" not in sys.argv:
        asyncio.run(main(chosen or list(CAST)))
    sys.exit(not check())
