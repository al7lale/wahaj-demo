"""Records the hero shouts and the boss lines in assets/ with Microsoft neural voices.

    python tools/generate-voices.py            record all, then check
    python tools/generate-voices.py --missing  record only the files that are not there yet
    python tools/generate-voices.py mage tide  record only these heroes ("boss" is the boss)
    python tools/generate-voices.py --check    check the texts and the files, no network

Files are named vc-<speaker>-<mood>-<lang>.mp3. A second or third line of the same mood ends in -2 or -3.
Heroes speak in the moods call, cheer, ult and hype, the boss in enter, low and fall.

Needs edge-tts (pip install edge-tts). The boss also needs numpy, miniaudio and lameenc, because its lines are
lowered, layered and encoded again on this computer. Only the lines below are sent. The game itself never goes online.

Every Arabic line is fully voweled, because an unvoweled word is guessed by the voice. The words of "call",
"cheer", "hype" and the boss are the ones in assets/hype.js (`lines` there says who has which), the words of "ult"
the power names in assets/marks.js. tests/v141.mjs compares them, so a change there must be made here as well.
A last word that ends in ة is written with ه here, because the voices read ةْ as an audible ت.
"""
import asyncio
import sys
import unicodedata
from pathlib import Path

ASSETS = Path(__file__).resolve().parent.parent / "assets"
MOODS = ("call", "cheer", "hype", "ult")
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
BRAVO = ("عَاشْ!", "Way to go!")
EXCELLENT = ("مُمْتَازْ!", "Excellent!")
WELL = ("أَحْسَنْتْ!", "Well done!")
ABLE = ("قَدَّهَا!", "You got this!")
BRILLIANT = ("إِبْدَاعْ!", "Brilliant!")
ONWARD = ("اِسْتَمِرّْ!", "Keep going!")
MYTH = ("أُسْطُورَهْ!", "Unstoppable!")
GREAT = ("مَا قَصَّرْتْ!", "Great job!")
WON = ("فُزْنَا!", "We won!")
AMAZING = ("يَا سَلَامْ!", "Amazing!")
VICTORY = ("اِنْتَصَرْنَا!", "Victory!")
STAR = ("مُبْدِعْ!", "Superstar!")
# Said by a teammate the game plays, right after their own ultimate.
WATCH = ("شُوفُوا قُوَّتِي!", "Watch this!")
TURN = ("دَوْرِي الْآنْ!", "My turn!")
MINE = ("خَلُّوهَا عَلَيّْ!", "I got this!")
POWER = ("وَهَجُ الْقُوَّهْ!", "Full power!")
STOP = ("مَا أَحَدْ يُوَقِّفْنِي!", "Can't stop me!")
ALLWAY = ("مَعَاكُمْ لِلْأَخِيرْ!", "All the way!")
CHARGE = ("هُجُومْ!", "Charge!")
CLUTCH = ("لَحْظَةُ الْحَسْمْ!", "Game time!")

# hero: (Arabic voice, pitch), (English voice, pitch), calls, cheers, hype lines, ult
# No two heroes share a voice. The five heroines have women's voices.
CAST = {
    "warrior": (("ar-SA-HamedNeural", "-4Hz"), ("en-US-GuyNeural", "-2Hz"),
        (FIRE, BRAVO, WELL), (CHAMPION, AMAZING, STAR), (WATCH, POWER),
        ("تَاجُ الرَّعْدْ!", "Thunder crown!")),
    "ninja": (("ar-EG-ShakirNeural", "+10Hz"), ("en-US-EricNeural", "+8Hz"),
        (YALLA, EXCELLENT, ABLE), (BEAST, VICTORY, MYTH), (TURN, STOP),
        ("غِرْبَانُ اللَّيْلْ!", "Night ravens!")),
    "samurai": (("ar-JO-TaimNeural", "-6Hz"), ("en-US-ChristopherNeural", "-4Hz"),
        (WOW, WELL, BRILLIANT), (BOSS, STAR, GREAT), (MINE, ALLWAY),
        ("أَلْفُ نَصْلْ!", "Thousand blades!")),
    "lancer": (("ar-AE-HamdanNeural", "+2Hz"), ("en-GB-OliverNeural", "+2Hz"),
        (KAFU, ABLE, ONWARD), (LEGEND, MYTH, WON), (POWER, CHARGE),
        ("حِرَابُ الشَّمْسْ!", "Solar lances!")),
    "heavy": (("ar-IQ-BasselNeural", "-16Hz"), ("en-US-RogerNeural", "-16Hz"),
        (FIRE, BRILLIANT, BRAVO), (BEAST, GREAT, AMAZING), (STOP, CLUTCH),
        ("جَبَلٌ يَتَصَدَّعْ!", "Mountain breaker!")),
    "archer": (("ar-SY-LaithNeural", "+8Hz"), ("en-IE-ConnorNeural", "+6Hz"),
        (WOW, ONWARD, EXCELLENT), (CHAMPION, WON, VICTORY), (ALLWAY, WATCH),
        ("رِيشُ الْعَاصِفَهْ!", "Storm feathers!")),
    "dragon": (("ar-YE-SalehNeural", "-12Hz"), ("en-AU-WilliamMultilingualNeural", "-12Hz"),
        (YALLA, BRAVO, ABLE), (BOSS, AMAZING, MYTH), (CHARGE, TURN),
        ("اِسْتِدْعَاءُ التِّنِّينْ!", "Dragon awakening!")),
    "shadow": (("ar-LB-RamiNeural", "-10Hz"), ("en-US-SteffanNeural", "-12Hz"),
        (FIRE, EXCELLENT, BRILLIANT), (BEAST, VICTORY, GREAT), (CLUTCH, MINE),
        ("حَصَادُ الظَّلَامْ!", "Night harvest!")),
    "gunner": (("ar-KW-FahedNeural", "-6Hz"), ("en-US-BrianNeural", "-6Hz"),
        (KAFU, WELL, ONWARD), (LEGEND, STAR, WON), (WATCH, STOP),
        ("قَصْفٌ مَدَارِيّْ!", "Orbital bombardment!")),
    "falcon": (("ar-OM-AbdullahNeural", "+10Hz"), ("en-NZ-MitchellNeural", "+8Hz"),
        (YALLA, ABLE, BRAVO), (CHAMPION, MYTH, AMAZING), (TURN, ALLWAY),
        ("مَخَالِبُ الْكُسُوفْ!", "Eclipse talons!")),
    "mirror": (("ar-BH-AliNeural", "+2Hz"), ("en-CA-LiamNeural", "+0Hz"),
        (WOW, BRILLIANT, EXCELLENT), (LEGEND, GREAT, VICTORY), (MINE, CHARGE),
        ("قَصْرُ الزُّجَاجْ!", "Glass palace!")),
    "wameed": (("ar-LY-OmarNeural", "+6Hz"), ("en-US-AndrewNeural", "+6Hz"),
        (FIRE, ONWARD, WELL), (BOSS, WON, STAR), (POWER, CLUTCH),
        ("عَيْنُ الْعَاصِفَهْ!", "Storm eye!")),
    "madar": (("ar-QA-MoazNeural", "-2Hz"), ("en-ZA-LukeNeural", "-2Hz"),
        (KAFU, BRAVO, BRILLIANT), (CHAMPION, AMAZING, GREAT), (STOP, WATCH),
        ("مَدَارُ الْخُسُوفْ!", "Lunar orbit!")),
    "mage": (("ar-AE-FatimaNeural", "+6Hz"), ("en-US-AriaNeural", "+4Hz"),
        (WOW, EXCELLENT, ONWARD), (LEGEND, VICTORY, WON), (ALLWAY, TURN),
        ("قَلْبُ الشِّتَاءْ!", "Winter heart!")),
    "watar": (("ar-KW-NouraNeural", "+2Hz"), ("en-US-JennyNeural", "+2Hz"),
        (KAFU, WELL, BRAVO), (CHAMPION, STAR, AMAZING), (CHARGE, MINE),
        ("نَشِيدُ الشَّفَقْ!", "Twilight anthem!")),
    "roots": (("ar-SA-ZariyahNeural", "-8Hz"), ("en-GB-HollieNeural", "-6Hz"),
        (YALLA, ABLE, EXCELLENT), (BOSS, MYTH, VICTORY), (CLUTCH, POWER),
        ("غَابَةُ الْأَشْوَاكْ!", "Thorn forest!")),
    "tide": (("ar-BH-LailaNeural", "-2Hz"), ("en-AU-NatashaNeural", "-2Hz"),
        (FIRE, BRILLIANT, WELL), (BEAST, GREAT, STAR), (WATCH, ALLWAY),
        ("مَوْجَةُ اللُّؤْلُؤْ!", "Pearl surge!")),
    "tayf": (("ar-QA-AmalNeural", "+12Hz"), ("en-US-MichelleNeural", "+8Hz"),
        (YALLA, ONWARD, ABLE), (BEAST, WON, MYTH), (TURN, CHARGE),
        ("أَنْيَابُ اللَّيْلْ!", "Night fangs!")),
}


# The boss has a voice no hero has. A scream before a line is its own recording and is only used in "fall".
BOSS_VOICES = (("ar-DZ-IsmaelNeural", "-22Hz"), ("en-TZ-ElimuNeural", "-22Hz"))
BOSS_LINES = {
    "enter": (
        ("هَاهَاهَا! اُهْجُمُوا!", "Hahaha! Attack!"),
        ("هَاهَاهَا! اِسْحَقُوهُمْ!", "Hahaha! Crush them!"),
        ("هَاهَاهَا! إِلَى الْمَعْرَكَهْ!", "Hahaha! To battle!"),
    ),
    "low": (
        ("لَا يُمْكِنُ أَنْ أَخْسَرْ!", "I cannot lose!"),
        ("لَنْ أَسْتَسْلِمْ!", "I won't give up!"),
    ),
    "fall": (
        ("لَااا! كَيْفَ خَسِرْتْ!", "Nooo! How did I lose!"),
        ("لَااا! ضَاعَتْ قُوَّتِي!", "Nooo! My power is gone!"),
    ),
}


def name_of(speaker, mood, lang, take):
    return f"vc-{speaker}-{mood}-{lang}{f'-{take + 1}' if take else ''}.mp3"


def lines(speakers=(*CAST, "boss")):
    """Every clip as (file name, voice, pitch, text)."""
    for speaker in speakers:
        if speaker == "boss":
            voices, table = BOSS_VOICES, BOSS_LINES
        else:
            *voices, call, cheer, hype, ult = CAST[speaker]
            table = dict(zip(MOODS, (call, cheer, hype, (ult,))))
        for mood, takes in table.items():
            for take, words in enumerate(takes):
                for i, lang in enumerate(("ar", "en")):
                    yield name_of(speaker, mood, lang, take), *voices[i], words[i]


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


def boss_mix(name, words, scream=None):
    """The boss: the neural voice lowered, with a second throat under it. A scream glides down and shakes."""
    import lameenc
    import miniaudio
    import numpy as np

    rate = 24000

    def pcm(data):
        sound = miniaudio.decode(data, nchannels=1, sample_rate=rate, output_format=miniaudio.SampleFormat.FLOAT32)
        wave = np.array(sound.samples, dtype=np.float64)
        loud = np.flatnonzero(np.abs(wave) > .02 * np.abs(wave).max())
        return wave[max(0, loud[0] - 240):loud[-1] + 1200]

    def play(wave, speed):
        """Reads the wave at a speed that may change, so its pitch follows."""
        at = np.cumsum(speed if np.ndim(speed) else np.full(int(len(wave) / speed) + 1, speed))
        return np.interp(at[at < len(wave) - 1], np.arange(len(wave)), wave)

    def layer(*parts):
        out = np.zeros(max(map(len, parts)))
        for part in parts:
            out[:len(part)] += part
        return out

    def level(wave, peak):
        return wave * peak / np.abs(wave).max()

    def faded(wave, end):
        n = min(len(wave), int(end * rate))
        wave = wave.copy()
        wave[-n:] *= np.linspace(1, 0, n) ** 1.5
        return wave

    def close(wave, longest=.09):
        """Shortens the pauses between two words."""
        block = 240
        quiet, kept, run = .03 * np.abs(wave).max(), [], 0
        for i in range(0, len(wave), block):
            part = wave[i:i + block]
            run = run + block if np.abs(part).max() < quiet else 0
            if run <= longest * rate:
                kept.append(part)
        return np.concatenate(kept)

    speech = close(pcm(words))
    # A slightly late, deeper copy is the second throat. Soft clipping gives both a growl.
    speech = level(speech, 1)
    speech = layer(play(speech, .9), .55 * np.concatenate([np.zeros(300), play(speech, .8)]))
    speech = level(np.tanh(1.7 * level(speech, 1)), .92)
    if scream is not None:
        cry = level(pcm(scream), 1)
        t = np.arange(int(1.9 * rate)) / rate
        shake = 1 + .035 * np.sin(2 * np.pi * 7 * t)
        fall = np.interp(t, [0, .18, 1.0, 1.9], [1, 1.2, .8, .55]) * shake
        cry = layer(play(cry, fall), .6 * play(cry, fall * .75), .35 * play(cry, fall * 1.26))
        cry = faded(level(np.tanh(2 * level(cry, 1)), .97)[:int(1.05 * rate)], .3)
        speech = np.concatenate([cry, .8 * speech])
    speech = faded(speech, .08)
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(48)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    encoder.silence()
    data = bytes(encoder.encode((speech * 32767).astype("<i2").tobytes()) + encoder.flush())
    return trim(data)


def check():
    faults, total = [], 0
    for name, _, _, text in lines():
        if "-ar" in name and bare_letters(text):
            faults.append(f"{name}: no vowel on {' '.join(bare_letters(text))} in {text}")
        try:
            data = (ASSETS / name).read_bytes()
            total += len(data)
            parts, seconds = frames(data)
            if parts[0][4]:
                faults.append(f"{name}: the first frame needs data from before the file")
            if not .25 < len(parts) * seconds < (2.6 if "-boss-" in name else 2.1):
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
                spoken = text.split("! ", 1)[1] if "-fall-" in name else text  # the first word is the scream
                speech = edge_tts.Communicate(spoken, voice, pitch=pitch, rate="+28%" if "-boss-" in name else RATE)
                sound = b"".join([part["data"] async for part in speech.stream() if part["type"] == "audio"])
                if "-boss-" not in name:
                    return name, trim(sound)
                scream = None
                if "-fall-" in name:
                    cry = "لَاااااا!" if "-ar" in name else "Noooooo!"
                    shout = edge_tts.Communicate(cry, voice, pitch="+10Hz", rate="-20%", volume="+20%")
                    scream = b"".join([part["data"] async for part in shout.stream() if part["type"] == "audio"])
                return name, boss_mix(name, sound, scream)
            except Exception as error:
                if attempt == 3:
                    raise RuntimeError(f"{name}: {error}") from error
                await asyncio.sleep(2 ** attempt)


async def main(heroes, missing):
    todo = [line for line in lines(heroes) if not (missing and (ASSETS / line[0]).exists())]
    unvoweled = [text for name, _, _, text in todo if "-ar" in name and bare_letters(text)]
    if unvoweled:
        sys.exit("Not fully voweled: " + " ".join(unvoweled))
    gate = asyncio.Semaphore(12)
    clips = await asyncio.gather(*(record(gate, *line) for line in todo))
    # Nothing is replaced until every clip has arrived.
    for name, data in clips:
        (ASSETS / name).write_bytes(data)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    chosen = [a for a in sys.argv[1:] if not a.startswith("--")]
    if unknown := [a for a in chosen if a not in CAST and a != "boss"]:
        sys.exit("No such speaker: " + " ".join(unknown))
    if "--check" not in sys.argv:
        asyncio.run(main(chosen or [*CAST, "boss"], "--missing" in sys.argv))
    sys.exit(not check())
