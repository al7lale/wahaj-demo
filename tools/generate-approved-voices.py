"""Records the approved extra lines in assets/: calls for help, encouragement, the 12 bosses and every ultimate name.

    python tools/generate-approved-voices.py               record what is missing, then check
    python tools/generate-approved-voices.py mage g3       only these speakers (g0-g7, m0-m3 are the bosses)
    python tools/generate-approved-voices.py --check       check the texts and the files, no network

A file that exists is never recorded again: to redo one, delete it first. Each clip is written as soon as it is whole,
so an interrupted run goes on where it stopped.

    vc-<hero>-down-<lang>[-2].mp3        a fallen teammate calls
    vc-<hero>-encourage-<lang>[-2..4].mp3  a teammate encourages a player in the red
    vc-<hero>-ult-<power>-<lang>.mp3     the plain name of one of the eight powers
    vc-<boss>-enter|fall-<lang>[-2].mp3  the entrance and the defeat of one boss

The words on the screen are those of docs/proposals/voice-lines.json and missing-ultimate-voices.md. SPOKEN holds the same
Arabic with every vowel, for the voices only. Heroes keep the voice, pitch and pace of generate-voices.py, which this
file reads and never changes. Needs edge-tts; the bosses also need numpy, miniaudio and lameenc.
"""
import asyncio
import importlib.util
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("voices", HERE / "generate-voices.py")
base = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(base)
ASSETS, CAST = base.ASSETS, base.CAST
APPROVED = json.loads((HERE.parent / "docs/proposals/voice-lines.json").read_text(encoding="utf-8"))

DOWN = ("أَنْعِشْنِي!", "سَاعِدْنِي!")
ENCOURAGE = {
    "warrior": ("لَا تَرَاجُعَ الْيَوْمْ!", "دِرْعِي فِي الْمُقَدِّمَهْ!", "نَقِفُ مِنْ جَدِيدْ!", "اَلْقَلْبُ الشُّجَاعُ لَا يَقَعْ!"),
    "ninja": ("هُدُوءْ... ثُمَّ ضَرْبَهْ!", "اَلظِّلَالُ تُغَطِّينَا!", "خَطْوَةٌ خَفِيفَةٌ وَنَنْجُو!", "لَمْ يَنْتَهِ الْأَمْرُ بَعْدْ!"),
    "samurai": ("نَفَسٌ عَمِيقْ، ثُمَّ نَعُودْ!", "اَلثَّبَاتُ نِصْفُ النَّصْرْ!", "اَلسَّيْفُ لَا يَنْحَنِي!", "اَلشَّرَفُ فِي الصُّمُودْ!"),
    "mage": ("بُرُودُ أَعْصَابْ!", "اَلشِّتَاءُ يَمُرُّ دَائِمًا!", "سِحْرِي يُغَطِّي الطَّرِيقْ!", "عَقْلٌ هَادِئٌ يَفُوزْ!"),
    "lancer": ("رَايَةُ الْفَرِيقِ عَالِيَهْ!", "اَلشَّمْسُ تُشْرِقُ مِنْ جَدِيدْ!", "رُمْحِي يَفْتَحُ الطَّرِيقْ!", "لِلْأَمَامِ بِلَا خَوْفْ!"),
    "heavy": ("اَلْجَبَلُ لَا يَسْقُطْ!", "خَلْفَ ظَهْرِي أَمَانْ!", "عَلَى مَهْلٍ وَنَفُوزْ!", "اَلْعَاصِفَةُ تَعْبُرُ وَالْجَبَلُ بَاقٍ!"),
    "archer": ("عَيْنِي عَلَى الْخَطَرْ!", "سَهْمٌ وَاحِدٌ يَقْلِبُ الْمَعْرَكَهْ!", "نَفَسٌ هَادِئْ... وَإِصَابَهْ!", "فُرْصَةٌ وَاحِدَةٌ تَكْفِي!"),
    "dragon": ("نَارُ التِّنِّينْ مَا تِنْطَفِي!", "اَلْمَوْجُ الْعَالِي لُعْبَتُنَا!", "اَلْقُبْطَانْ مَا يَتْرُكْ طَاقَمَهْ!", "اَلْكَنْزُ قُدَّامَنَا!"),
    "shadow": ("اَلظَّلَامُ فِي صَفِّنَا!", "ظِلِّي دِرْعٌ لِلْفَرِيقْ!", "كُلُّ لَيْلَةٍ لَهَا فَجْرْ!", "صَمْتْ... ثُمَّ نَصْرْ!"),
    "gunner": ("اَلدَّعْمُ وَصَلْ!", "عِنْدِي صَوَارِيخْ تَكْفِي!", "نَرْجَعُ بِقُوَّهْ... بُومْ!", "اِبْتِسَامَةٌ وَنُكْمِلْ!"),
    "falcon": ("مِنَ السَّمَاءِ أُرَاقِبْ!", "اَلصَّقْرُ يَعْلُو بَعْدَ الْعَاصِفَهْ!", "اَلرِّيحُ تَتَغَيَّرُ لِصَالِحِنَا!", "جَنَاحِي فَوْقَ الْفَرِيقْ!"),
    "roots": ("جُذُورُنَا قَوِيَّهْ!", "بَعْدَ الْمَطَرِ زُهُورْ!", "اَلْغَابَةُ كُلُّهَا مَعَنَا!", "نَنْمُو مِنْ جَدِيدْ!"),
    "tide": ("اَلْمَدُّ رَاجِعٌ لَنَا!", "كُلُّ مَوْجَةٍ تَقُومْ!", "هُدُوءُ الْبَحْرِ مَعَنَا!", "نَنْسَابُ وَنَعُودْ!"),
    "mirror": ("اَلْقُوَّةُ تَنْعَكِسُ هُنَا!", "خُدْعَةٌ صَغِيرَةٌ وَنَنْجُو!", "اَلْمِرْآةُ لَا تَنْكَسِرْ!", "صُورَتُنَا صُورَةُ أَبْطَالْ!"),
    "tayf": ("اَلسَّرَابُ يُخْفِينَا!", "اَلرَّمْلُ يَمْحُو التَّعَبْ!", "أَعْرِفُ طَرِيقَ النَّجَاهْ!", "اَلصَّحْرَاءُ تُعَلِّمُ الصَّبْرْ!"),
    "wameed": ("اَلشَّحْنُ بَدَأْ!", "شَرَارَةٌ وَاحِدَةٌ تَكْفِي!", "اَلطَّاقَةُ رَاجِعَهْ!", "اَلْبَرْقُ يَضْرِبُ مَرَّتَيْنْ!"),
    "madar": ("اَلْقَمَرُ يَدُورُ وَيَعُودْ!", "اَلنُّجُومُ فِي صَفِّنَا!", "اَلْجَاذِبِيَّةُ مَعَنَا!", "اَلْمَدَارُ ثَابِتْ!"),
    "watar": ("اَللَّحْنُ مَا خَلَصْ!", "نَغْمَةُ أَمَلٍ لِلْجَمِيعْ!", "اَلْإِيقَاعُ يَرْجَعُ أَقْوَى!", "نَعْزِفُ لِلنَّصْرْ!"),
}
# boss: entrance lines, defeat lines
BOSS = {
    "g0": (("أَنَا الصَّخْرُ الَّذِي لَا يَلِينْ.", "اِضْرِبُونِي... وَسَتَنْكَسِرُونْ."), ("اَلصَّخْرْ... تَشَقَّقَ أَخِيرًا.", "جَبَلٌ سَقَطْ... فَاحْذَرُوا مَا تَحْتَهْ.")),
    "g1": (("مِنَ الرَّمَادِ نَهَضْتُ، فَاحْذَرُوا نَارِي.", "كُلُّ نُورٍ هُنَا سَيَصِيرُ رَمَادًا."), ("اِنْطَفَأَتْ نَارِي...", "تَحْتَ الرَّمَادِ جَمْرَهْ... لَا تَنْسَوْا.")),
    "g2": (("اَلْعَاصِفَةُ لَا تَسْتَأْذِنُ أَحَدًا.", "سَأَمْحُو آثَارَكُمْ بِالرِّيحْ."), ("هَدَأَتِ الرِّيحْ... اَلْآنْ.", "حَتَّى الْعَاصِفَهْ... تَتْعَبْ.")),
    "g3": (("اِنْحَنُوا أَمَامَ نَصْلِ الشَّمْسْ.", "لَمْ يَصْمُدْ أَحَدٌ أَمَامَ سَيْفِي."), ("سَيْفِي... سَقَطَ مِنْ يَدِي.", "اَلْغُرُوبْ... جَاءَ لِي أَنَا.")),
    "g4": (("اَلْبَرْدُ وَصَلْ. وَلَنْ يَرْحَلْ.", "سَيَصْمُتُ كُلُّ شَيْءٍ تَحْتَ جَلِيدِي."), ("اَلْجَلِيدْ... يَذُوبْ...", "سَيَعُودُ الشِّتَاءُ يَوْمًا.")),
    "g5": (("اِنْتَهَى نَهَارُكُمْ. هَذَا لَيْلِي.", "اَلْهِلَالُ يُرَاقِبُكُمْ."), ("طَلَعَ الْفَجْرْ... فَخَسِرْتُ.", "يَخْتَفِي الظِّلّْ... وَلَا يَنْتَهِي.")),
    "g6": (("نُورِي يَحْرِقُ مَنْ يَتَحَدَّاهْ.", "لَا ظِلَّ يُخْفِيكُمْ عَنِّي."), ("خَفَتَ النُّورْ...", "مَنْ يَحْرُسُ النُّورَ بَعْدِي؟")),
    "g7": (("أَجْنِحَةُ الْحَدِيدِ تُغْلِقُ السَّمَاءْ.", "فَأْسِي لَا تَعْرِفُ التَّرَدُّدْ."), ("اِنْكَسَرَ الْجَنَاحْ...", "حَتَّى الْحَدِيدْ... يَصْدَأْ.")),
    "m0": (("دَخَلْتُمْ مَمْلَكَتِي بِلَا إِذْنْ.", "اَلرِّمَالُ تَبْتَلِعُ كُلَّ غُرُورْ."), ("عَرْشِي... يَبْتَلِعُهُ الرَّمْلْ.", "اِنْتَهَى حُكْمِي... وَالصَّحْرَاءُ بَاقِيَهْ.")),
    "m1": (("أَسْمَعُ خَوْفَكُمْ... يَتَرَدَّدْ.", "كُلُّ خُطْوَةٍ تَقُودُكُمْ إِلَيّْ."), ("صَوْتِي... يَتَلَاشَى...", "اَلصَّمْتْ... هَزَمَنِي.")),
    "m2": (("هَذَا الطَّرِيقُ مُغْلَقٌ إِلَى الْأَبَدْ.", "اَلشَّظِيَّةُ لِي، وَأَنَا ظِلُّهَا."), ("اِنْتَهَتْ حِرَاسَتِي...", "خُذُوا الشَّظِيَّهْ... وَاحْذَرُوهَا.")),
    "m3": (("اَلْيَوْمَ تَنْطَفِئُ الشَّمْسْ.", "لَا فَجْرَ بَعْدَ هَذَا اللَّيْلْ."), ("اَلنُّورْ... عَادْ...", "كُلُّ كُسُوفٍ يَنْتَهِي... حَتَّى أَنَا.")),
}
# power: (Arabic as spoken, Arabic as shown, English)
ULT = {
    "bolt": ("صَاعِقَةُ الْبَرْقْ!", "صاعقة البرق", "Lightning"),
    "fire": ("عَاصِفَةُ النَّارْ!", "عاصفة النار", "Firestorm"),
    "ice": ("إِعْصَارُ الْجَلِيدْ!", "إعصار الجليد", "Blizzard"),
    "wind": ("زَوْبَعَةُ الرِّيَاحْ!", "زوبعة الرياح", "Cyclone"),
    "dark": ("خُسُوفُ الظَّلَامْ!", "خسوف الظلام", "Eclipse"),
    "quake": ("اِنْفِجَارُ الْأَرْضْ!", "انفجار الأرض", "Earthquake"),
    "volcano": ("مَطَرُ الْحُمَمْ!", "مطر الحمم", "Lava Rain"),
    "gravity": ("ثُقْبُ الْجَاذِبِيَّهْ!", "ثقب الجاذبية", "Gravity Well"),
}

# Twelve dark voices. No hero has any of these speakers. Arabic has three free ones, so pitch, body and colour tell the
# bosses apart; in English every boss also has a speaker of its own.
# down: how far the whole voice is lowered. throat: [pitch of the second throat, loudness]. drive: growl.
# air: breath over the words. ring: [Hz, share] iron. comb: [seconds, share] hollow body. shake: [Hz, depth].
# echo: [(seconds, loudness), ...] the room behind the voice.
BOSS_CAST = {
    # Stone: the heaviest body, slow and dry.
    "g0": dict(ar="ar-DZ-IsmaelNeural", en="en-TZ-ElimuNeural", pitch="-24Hz", rate="+14%", down=.80, throat=(.72, .75), drive=2.4),
    # Ember: hoarse, with a crackle in the breath.
    "g1": dict(ar="ar-MA-JamalNeural", en="en-KE-ChilembaNeural", pitch="-14Hz", rate="+12%", down=.88, throat=(.80, .45), drive=3.2, air=.16, shake=(23, .22)),
    # Storm: quick and full of wind.
    "g2": dict(ar="ar-TN-HediNeural", en="en-NG-AbeoNeural", pitch="-12Hz", rate="+14%", down=.90, throat=(.84, .28), drive=1.4, air=.2, echo=((.09, .16),)),
    # Blade: the clearest of them, with an edge of steel.
    "g3": dict(ar="ar-DZ-IsmaelNeural", en="en-IN-PrabhatNeural", pitch="-8Hz", rate="+14%", down=.93, throat=(.86, .30), drive=1.4, comb=(.0042, .38)),
    # Frost: slow, thin and glassy above a low body.
    "g4": dict(ar="ar-MA-JamalNeural", en="en-SG-WayneNeural", pitch="-18Hz", rate="+8%", down=.86, throat=(1.5, .20), drive=1.3, air=.10, comb=(.0023, .45), echo=((.12, .25), (.23, .12))),
    # Night: soft and close, two shadows speaking together.
    "g5": dict(ar="ar-TN-HediNeural", en="en-PH-JamesNeural", pitch="-22Hz", rate="+12%", down=.86, throat=(.93, .70), drive=1.2, air=.22),
    # Light: solemn, in a high hall.
    "g6": dict(ar="ar-DZ-IsmaelNeural", en="en-HK-SamNeural", pitch="-12Hz", rate="+14%", down=.88, throat=(1.26, .24), drive=1.3, echo=((.07, .32), (.15, .22), (.24, .13))),
    # Iron: a ringing metal shell.
    "g7": dict(ar="ar-MA-JamalNeural", en="en-US-AndrewMultilingualNeural", pitch="-20Hz", rate="+14%", down=.84, throat=(.76, .50), drive=1.9, ring=(62, .42), comb=(.0061, .30)),
    # Sultan: broad and proud.
    "m0": dict(ar="ar-TN-HediNeural", en="en-NG-AbeoNeural", pitch="-20Hz", rate="+8%", down=.83, throat=(.75, .30), drive=1.5, echo=((.11, .14),)),
    # Echo: every word comes back.
    "m1": dict(ar="ar-DZ-IsmaelNeural", en="en-SG-WayneNeural", pitch="-16Hz", rate="+16%", down=.84, throat=(.88, .30), drive=1.4, echo=((.19, .48), (.38, .25), (.57, .12))),
    # Warden: hollow, a voice inside empty armour.
    "m2": dict(ar="ar-MA-JamalNeural", en="en-TZ-ElimuNeural", pitch="-10Hz", rate="+14%", down=.90, throat=(.955, .65), drive=1.5, comb=(.0095, .48), shake=(5.5, .16)),
    # King: three throats and the deepest hall.
    "m3": dict(ar="ar-TN-HediNeural", en="en-US-BrianMultilingualNeural", pitch="-26Hz", rate="+6%", down=.79, throat=(.70, .38), third=(1.34, .10), drive=1.6, echo=((.10, .16), (.21, .09))),
}
HERO_MOODS = ("down", "encourage", "ult")
# The longest turn of each kind in seconds, the same as extraTalk in assets/voice-extra.js.
SHORTEST, LONGEST = .25, {"down": 1.35, "encourage": 2.75, "ult": 1.8, "enter": 3.0, "fall": 3.0}


def plain(text):
    """The bare words, so the spoken and the shown Arabic can be compared."""
    text = re.sub("[\u064b-\u0652]", "", text)
    text = re.sub("[^\u0621-\u064a ]", "", text).translate(str.maketrans("أإآ", "ااا")).strip()
    text = re.sub("و{2,}", "و", text)
    return re.sub("ة(?= |$)", "ه", text)


def unvoweled(text):
    """bare_letters() of the first tool, which does not know the silent ل of لِلنَّصر."""
    return base.bare_letters(re.sub("لِل(?=[\u0621-\u064a]\u0651)", "لِ", re.sub("([\u0621-\u064a])([\u064b-\u0650\u0652])\u0651", "\\1\u0651\\2", text)))


def lines(speakers=(*CAST, *BOSS)):
    """Every clip as (file name, speaker, mood, language, text to speak, Arabic shown)."""
    for who in speakers:
        if who in BOSS:
            own = APPROVED["boss"][who]
            table = {m: list(zip(BOSS[who][i], own[m], strict=True)) for i, m in enumerate(("enter", "fall"))}
        else:
            table = {"down": list(zip(DOWN, APPROVED["down"], strict=True)),
                     "encourage": list(zip(ENCOURAGE[who], APPROVED["encourage"][who], strict=True)),
                     **{f"ult-{kind}": [(said, (shown, en + "!"))] for kind, (said, shown, en) in ULT.items()}}
        for mood, takes in table.items():
            for take, (said, (shown, en)) in enumerate(takes):
                yield base.name_of(who, mood, "ar", take), who, mood, "ar", said, shown
                yield base.name_of(who, mood, "en", take), who, mood, "en", en, en


def boss_wave(data, style, seed):
    """One boss line: the neural voice lowered and coloured, 24 kHz, as an array from -1 to 1. The same input always gives the same sound."""
    import miniaudio
    import numpy as np

    rate = 24000

    def level(wave, peak=1.):
        return wave * peak / max(1e-9, np.abs(wave).max())

    def play(wave, speed):
        return np.interp(np.arange(0, len(wave) - 1, speed), np.arange(len(wave)), wave)

    def stretch(wave, factor):
        """Changes the length and keeps the pitch: overlapping pieces, each moved to where it fits the last one best."""
        size, hop, reach = 960, 480, 200
        window = np.hanning(size)
        out = np.zeros(int(len(wave) * factor) + 2 * size)
        weight = np.zeros(len(out))
        padded = np.concatenate([wave, np.zeros(2 * size + reach)])
        at, follow = 0, None
        for k in range(int(len(wave) * factor / hop)):
            want = int(k * hop / factor)
            if follow is not None:
                low = max(0, want - reach)
                near = np.correlate(padded[low:want + reach + hop], follow, "valid")
                want = low + int(near.argmax())
            if want + size > len(padded):
                break
            out[at:at + size] += window * padded[want:want + size]
            weight[at:at + size] += window
            follow = padded[want + hop:want + 2 * hop]
            at += hop
        return (out / np.maximum(weight, .1))[:int(len(wave) * factor)]

    def shift(wave, ratio):
        """Another pitch in the same time, so a second throat keeps every syllable."""
        return play(stretch(wave, ratio), ratio)

    def late(wave, seconds):
        return np.concatenate([np.zeros(int(seconds * rate)), wave])

    def layer(*parts):
        out = np.zeros(max(map(len, parts)))
        for part in parts:
            out[:len(part)] += part
        return out

    sound = miniaudio.decode(data, nchannels=1, sample_rate=rate, output_format=miniaudio.SampleFormat.FLOAT32)
    wave = np.array(sound.samples, dtype=np.float64)
    loud = np.flatnonzero(np.abs(wave) > .02 * np.abs(wave).max())
    wave = wave[max(0, loud[0] - 240):loud[-1] + 1200]
    # A dramatic pause stays, but never longer than this.
    block, longest, kept, run = 240, .2, [], 0
    quiet = .03 * np.abs(wave).max()
    for i in range(0, len(wave), block):
        part = wave[i:i + block]
        run = run + block if np.abs(part).max() < quiet else 0
        if run <= longest * rate:
            kept.append(part)
    voice = level(play(np.concatenate(kept), style["down"]))
    parts = [voice]
    for (pitch, loudness), delay in zip([style["throat"], style.get("third", (0, 0))], (.011, .006)):
        if loudness:
            parts.append(loudness * late(shift(voice, pitch), delay))
    voice = level(layer(*parts))
    if comb := style.get("comb"):
        voice = level(layer(voice, comb[1] * late(voice, comb[0]), comb[1] ** 2 * late(voice, 2 * comb[0])))
    t = np.arange(len(voice)) / rate
    if ring := style.get("ring"):
        voice = level(voice * (1 - ring[1] + ring[1] * np.sin(2 * np.pi * ring[0] * t)))
    if shake := style.get("shake"):
        voice = voice * (1 - shake[1] * (.5 + .5 * np.sin(2 * np.pi * shake[0] * t)))
    if air := style.get("air"):
        # Breath: noise without its lowest part, as loud as the voice is at that moment.
        noise = np.random.default_rng(seed).standard_normal(len(voice))
        noise = level(np.diff(np.convolve(noise, np.ones(5) / 5, "same"), prepend=0))
        body = np.convolve(np.abs(voice), np.ones(480) / 480, "same")
        voice = level(voice + air * 3 * noise * body)
    voice = level(np.tanh(style["drive"] * level(voice)))
    if echo := style.get("echo"):
        # The room is darker than the voice.
        soft = np.convolve(voice, np.ones(7) / 7, "same")
        voice = level(layer(voice, *(gain * late(soft, delay) for delay, gain in echo)))
    n = min(len(voice), int(.1 * rate))
    voice[-n:] *= np.linspace(1, 0, n) ** 1.5
    return level(voice, .93)


def encode(wave):
    """The encoding of the recordings of the first tool: 24 kHz, 48 kbit/s, one channel."""
    import lameenc

    encoder = lameenc.Encoder()
    encoder.set_bit_rate(48)
    encoder.set_in_sample_rate(24000)
    encoder.set_channels(1)
    encoder.set_quality(2)
    encoder.silence()
    return base.trim(bytes(encoder.encode((wave * 32767).astype("<i2").tobytes()) + encoder.flush()))


def fault_of(data, mood):
    """What is wrong with a clip, or nothing."""
    try:
        parts, seconds = base.frames(data)
    except ValueError as error:
        return str(error)
    if any(len(f) != 144 or f[:2] != b"\xff\xf3" for f in parts):
        return "not 24 kHz, 48 kbit/s, one channel"
    if parts[0][4]:
        return "the first frame needs data from before the file"
    limit = LONGEST[mood.split("-")[0]]
    if not SHORTEST < len(parts) * seconds <= limit:
        return f"{len(parts) * seconds:.2f} s long, the limit is {limit}"


async def record(gate, name, who, mood, lang, text, _shown):
    import edge_tts

    if who in BOSS:
        style = BOSS_CAST[who]
        voice, pitch, rate = style[lang], style["pitch"], style["rate"]
    else:
        voice, pitch = CAST[who][0 if lang == "ar" else 1]
        rate = base.RATE
    async with gate:
        for attempt in range(5):
            try:
                speech = edge_tts.Communicate(text, voice, pitch=pitch, rate=rate)
                sound = b"".join([part["data"] async for part in speech.stream() if part["type"] == "audio"])
                break
            except Exception as error:
                if attempt == 4:
                    return f"{name}: {type(error).__name__} {error}"
                await asyncio.sleep(2 ** attempt)
    if who in BOSS:
        seed = int.from_bytes(name.encode()[:32], "big") % 2 ** 32
        data = await asyncio.to_thread(lambda: encode(boss_wave(sound, style, seed)))
    else:
        data = base.trim(sound)
    if fault := fault_of(data, mood):
        return f"{name}: {fault}"
    # Whole or not there at all, and never in the place of an older one.
    draft = ASSETS / (name + ".part")
    draft.write_bytes(data)
    if (ASSETS / name).exists():
        draft.unlink()
    else:
        draft.rename(ASSETS / name)


def check_texts(rows):
    faults = []
    for name, _, _, lang, said, shown in rows:
        if lang == "ar":
            if letters := unvoweled(said):
                faults.append(f"{name}: no vowel on {' '.join(letters)} in {said}")
            if plain(said) != plain(shown):
                faults.append(f"{name}: speaks {plain(said)}, shows {plain(shown)}")
    return faults


def check(rows):
    faults, total = check_texts(rows), 0
    for name, _, mood, *_ in rows:
        try:
            data = (ASSETS / name).read_bytes()
        except OSError:
            faults.append(f"{name}: missing")
            continue
        total += len(data)
        if fault := fault_of(data, mood):
            faults.append(f"{name}: {fault}")
    print(f"{len(rows)} clips, {total / 1024:.0f} KB")
    print("\n".join(faults) or "all good")
    return not faults


async def main(rows):
    if faults := check_texts(rows):
        sys.exit("\n".join(faults))
    todo = [row for row in rows if not (ASSETS / row[0]).exists()]
    gate = asyncio.Semaphore(8)
    failed = [x for x in await asyncio.gather(*(record(gate, *row) for row in todo)) if x]
    print(f"{len(todo) - len(failed)} recorded, {len(rows) - len(todo)} were there")
    print("\n".join(failed), end="\n" if failed else "")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    chosen = [a for a in sys.argv[1:] if not a.startswith("--")]
    if unknown := [a for a in chosen if a not in CAST and a not in BOSS]:
        sys.exit("No such speaker: " + " ".join(unknown))
    clips = list(lines(chosen or (*CAST, *BOSS)))
    if "--check" not in sys.argv:
        asyncio.run(main(clips))
    sys.exit(not check(clips))
