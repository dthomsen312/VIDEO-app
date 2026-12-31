"""Makes voice-clips.js: the spoken chord names and the few phrases the app uses.

Only needed if you add a chord or change the wording. Uses the Kokoro voice
model (Apache 2.0): pip install kokoro-onnx soundfile, then download
kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx releases page.

    python tools/make-voice.py <folder with the two model files>
"""
import base64, json, re, subprocess, sys, tempfile, pathlib
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

here, model = pathlib.Path(__file__).resolve().parent.parent, pathlib.Path(sys.argv[1])
names = json.loads(subprocess.check_output(
    ["node", "-e", "const C=require('./chords.js').CHORDS;console.log(JSON.stringify(Object.fromEntries(Object.values(C).map(c=>[c.id,c.say]))))"], cwd=here))
phrases = {"_next": "Next,", "_played": "You just played:", "_which": "Which chord is this?", "_pattern": "Your pattern was:",
           "_down": "Strum down.", "_up": "Strum up.", "_turn": "Your turn.", "_loop": "Here is the loop.", "_strum": "Here is the strum.",
           "_faster": "A little faster.", "_slower": "A little slower.", "_memory": "Now from memory.", "_whole": "Now the whole song.",
           "_listening": "I'm listening. Play the song."}

kokoro = Kokoro(str(model / "kokoro-v1.0.onnx"), str(model / "voices-v1.0.bin"))
RATE, GAP = 24000, 0.12
sound, index, at = [np.zeros(int(RATE * GAP), np.float32)], {}, GAP
for key, text in {**names, **phrases}.items():
    ph = kokoro.tokenizer.phonemize(text + ("" if key[0] == "_" else "."), "en-us")
    if key[0] != "_" and text.startswith("A "):                      # the letter, not the word "a"
        ph = re.sub(r"^\S+", "ˈeɪ", ph)
    wav, rate = kokoro.create(ph, voice="af_heart", speed=0.95, is_phonemes=True)
    assert rate == RATE
    loud = np.flatnonzero(np.abs(wav) > 0.012)
    wav = wav[max(0, loud[0] - 480): loud[-1] + 1200].astype(np.float32)
    wav *= 0.09 / np.sqrt(np.mean(wav ** 2))       # every clip equally loud
    wav = np.clip(wav, -0.98, 0.98)
    wav[-600:] *= np.linspace(1, 0, 600)
    index[key] = [round(at, 3), round(len(wav) / RATE, 3)]
    sound += [wav, np.zeros(int(RATE * GAP), np.float32)]
    at += len(wav) / RATE + GAP
    print(f"{key:8} {len(wav) / RATE:.2f}s  {text:20} {ph}")

with tempfile.TemporaryDirectory() as tmp:
    sf.write(f"{tmp}/all.wav", np.concatenate(sound), RATE)
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", f"{tmp}/all.wav", "-ac", "1", "-b:a", "48k", f"{tmp}/all.mp3"], check=True)
    data = pathlib.Path(f"{tmp}/all.mp3").read_bytes()
(here / "voice-clips.js").write_text(
    "// Made by tools/make-voice.py. One MP3 holding every clip, and where each starts and how long it lasts, in seconds.\n"
    f"globalThis.VoiceClips = {{ at: {json.dumps(index)},\n  mp3: '{base64.b64encode(data).decode()}' }};\n")
print(f"{at:.1f}s, {len(data) / 1024:.0f} KB")
