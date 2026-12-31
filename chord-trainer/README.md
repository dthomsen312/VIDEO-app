# Chord trainer

A web app for learning guitar chords. It draws the guitar the way you see it
looking down at your own lap, listens through the microphone, and only moves on
when it hears the right chord.

## Using it

Open it in Safari or Chrome, prop it up where you can see it, and press **Start
listening**. After that your hands can stay on the guitar.

- **Lessons**: ten levels, from Em and E to barre chords. Each one goes: place
  the fingers one string at a time, strum, play from memory, switch between two
  chords, mix with older chords, name chords by ear, one-minute changes, then a
  short progression.
- **Voice**: says each chord's name as you play it, plays the chords back while
  you rest, and plays the pattern back when a level ends. Say the names with it.
- **Songs**: built-in easy versions with a strum pattern, or type any song and
  Claude works out the chords. "Wait until I get each bar" holds the song until
  the right chord is heard.
- **Tuner**: runs at the start of a session. The listening depends on it.
- **Left-handed**: mirrors every picture.

The microphone can't be used inside the Claude phone app.

## The view

Headstock left, body right, thin strings at the top (by your knees), thick low E
at the bottom (nearest you). Most printed chord charts are drawn standing up and
seen from the front, so they won't line up with this.

Everything a lesson asks for is shown on the guitar, not only written:

- Strings light up over the sound hole in the order the pick reaches them. Strings
  to leave out get a red cross.
- In a change, fingers that stay put glow, a finger that slides gets a rail, and
  fingers that move together travel in one outline. Then the strum plays.
- A new chord that grows out of one you know starts with that shape turning into
  the new one. That covers 12 of the 17 lesson chords. `kin()` in `chords.js`
  works it out from the shapes.
- From memory, a question mark replaces the dots and its ring runs down until the
  picture comes back.
- White is the app showing you, green is you getting it right, red is a mistake,
  and gold rings from the sound hole mean the app is making the sound.

With a capo song, the capo is drawn on its fret and every shape moves up with it.
The song is accepted with or without the capo on.

Two things are not to scale, so the fingers stay readable: the neck is drawn
bigger than the body, and it meets the body sooner than on a real guitar.

## Running and testing

```bash
npm start
```

```bash
npm test
```

The voice is [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), recorded ahead of time.

Browsers only allow the microphone on `https://` or `localhost`. There is no
build step and nothing to install.

| File | What it does |
| --- | --- |
| `chords.js` | Chord shapes and the level plan |
| `listen.js` | Chord check, single-string check, tuner, strum detection |
| `coach.js` | What to ask next, when to help, rest, review or move up |
| `songs.js` | Built-in songs, the request to Claude, the play-along clock |
| `guitar.js` | The moving parts: strings, finger dots, pick, corrections |
| `art.js` | The painted guitar behind them |
| `speaker.js` | Says chord names, on the audio clock |
| `voice-clips.js` | The recorded names, made by `tools/make-voice.py` |
| `app.js` | Screens, microphone, sound, saved progress |

## How the listening was checked

The tests mix recordings of single notes from a real steel-string acoustic into
strummed chords, with uneven strums, slight mistuning, a thin phone-style
microphone and background noise. On that material, with full-quality recordings,
it accepted every correct strum and wrongly accepted 1 in 116 wrong chords (Am
as Fmaj7, which differ by one note). It has not been measured on live playing in
a real room. If it feels too fussy or too easy there, change the listening
setting at the bottom of the page.

The microphone also hears the app's own voice. In simulated playing with the
voice up to 2.5 times as loud as the guitar, it never counted the voice as a
strum, and it still caught 97 to 100% of chord changes strummed while it was
talking or just after. If the same chord is wanted twice running, a strum that
lands under the voice can be missed.

When a chord is wrong it names a finger only if the sound points to one. That is
a best guess and is sometimes the wrong finger.

## Why it teaches this way

| Choice | Basis | How strong |
| --- | --- | --- |
| Picture matches the player's view | [Keebler et al. 2014](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.00471/full): finger positions lit on the fretboard beat paper diagrams, including two weeks later | Read as an abstract. It tested lights on the guitar, not a screen |
| Picture hides once a shape is learned | [Sigrist et al. 2013](https://doi.org/10.3758/s13423-012-0333-8), a review: constant feedback can create dependence on it | Read as an abstract and excerpts. Less clear for complex skills |
| Hearing and saying the names | [Forrin & MacLeod 2018](https://doi.org/10.1080/09658211.2017.1383434): 75 students recognised 77% of words they had said aloud, 69% of words they had heard someone else say and 65% of words they had only read | Read in full. Words, not chords, and the gap for only hearing was small |
| Mixed chord order | [Stambaugh 2011](https://digitalcommons.georgiasouthern.edu/music-facpubs/2): 41 beginner clarinettists, no difference on the day, faster at a later test. [Carter & Grahn 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4989027): 10 advanced players, modest and varied | Small studies |
| Short rests | [Bönstrup et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7272649): early gains appeared during rests of seconds | Finger tapping, not music |
| Chords return days later | Spacing helps motor skills in general; a [piano study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5553926) found no effect | Mixed for music |
| One-minute changes | [JustinGuitar](https://justinguitar.com/guitar-lessons/one-minute-changes-exercise-b1-110) | Teaching practice, not a study |
