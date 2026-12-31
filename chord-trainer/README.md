# Chord trainer

A web app for learning guitar chords. It draws the guitar the way you see it
looking down at your own lap, listens through the microphone, and only moves on
when it hears the right chord.

## Using it

Open it in Safari or Chrome, prop it up where you can see it, and press the gold
button on the sound hole. After that your hands can stay on the guitar.

There is no clock anywhere. Every step waits for you, however long you take, and
missing a chord never moves you on to the next one.

- **Lessons**: ten levels, from Em and E to barre chords. Each one goes: place
  the fingers one string at a time, strum, play from memory, switch between two
  chords, mix with older chords, name chords by ear, then a short
  progression. Rests last until you tap the gold button.
- **Voice**: says each chord's name as you play it, plays the chords back while
  you rest, and plays the pattern back when a level ends. Say the names with it.
- **Songs**: 25 built-in easy versions, or type a title, artist and year and
  Claude looks up the chords. Then it can check them against the record: play the
  song near the device, or open a music file. It finds the beat, the key (as a
  capo) and which bar is sounding when. With no chart to go on, it writes one from
  the sound alone.
- **Teach me** takes a song apart. Any shapes you haven't met come first. Then you
  hear the loop, learn the strum one stroke at a time, then each bar stroke by
  stroke, then bars joined up, then the loop, then from memory, then the
  whole song. It plays each part to you slowly, then waits for each of your strums. When
  a part is done it stays on screen until you strum once more or tap the gold button. It
  keeps your place to the bar, and opens on your song next time. Lessons keep theirs too.
- **How hard** and **Show me after** sit under the buttons in lessons and songs and can be
  changed at any time. Easy keeps the finger picture up and listens forgivingly, Medium hides it
  once you know a shape, Hard listens strictly and gives no hints by itself. You choose whether
  one, three or five strums may go wrong before it shows you what to fix. Until then it only says
  "not yet": small picks on the guitar turn red one by one, and after the last an eye opens and the
  answer appears.
- **Play it all** goes through the whole song, waiting for each strum. Tap a bar in the
  chart to start there. **Play with the
  record** keeps the pictures in step with a record you have played it.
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
- Every chord has an outline of its own round its dots, the same on the neck, on
  the cards and in the lists. Em is a pill, C a slanted bar, D a wedge.
- In a change, fingers that stay put glow, a finger that slides gets a rail, and
  fingers that move together travel in one outline. Then the strum plays.
- A new chord that grows out of one you know starts with that shape turning into
  the new one. That covers 12 of the 17 lesson chords. `kin()` in `chords.js`
  works it out from the shapes.
- From memory, a question mark with an eye replaces the dots. Tap it to see the shape.
  If it stays quiet the outline comes back after 20 seconds and the shape after 40. One
  miss brings the outline back and a second the shape.
- A chord you got right stays on the neck in green for a few seconds, with the next one on
  a small card beside it. Playing it again is fine, and the next one still comes. A string
  that was hardly heard stays unlit.
- After four misses a button on the guitar offers to take that chord one string at a time. It never
  switches by itself.
- A rest shows a steaming cup, and lasts as long as you like.
- In the tuner, chevrons point the way the needle has to go and finished strings
  turn green.
- A mistake is shown where it happened: a red cross on a string that shouldn't ring,
  dashes along strings that weren't heard, rings closing on a finger that isn't down,
  a red dot lifting away where an extra finger sits, and a red patch letting go where a
  finger leans on the string next to it.
- Black and polished gold. Anything you can press is white with black text; the one to
  press next is gold.
- At the sound hole a face marks your end and a shoe the far end. A downstroke goes away
  from you, up the screen, to the shoe. An upstroke comes back down the screen to the face.
- Until you start, the guitar is dark and still with one gold button on it.
- White is the app showing you, green is something the microphone heard you play
  right, red is a mistake, and gold rings from the sound hole mean the app is making
  the sound. Anything passed by without being heard right stays tan.

With a capo song, the capo is drawn on its fret and every shape moves up with it.
The song is accepted with or without the capo on.

Two things are not to scale, so the fingers stay readable: the neck is drawn
bigger than the body, and it meets the body sooner than on a real guitar.

Learning a song adds a few more:

- A badge on the guitar says whose turn it is: a gold speaker, a gold frame and a
  dimmed guitar while the app plays, and a pick that swells with ringing strings,
  not with talking, when it's yours.
- The strum is a row of arrows, each drawn across six small strings. A stroke fills
  in when it is heard, and its card turns green only once the bar's chord is right too.
  Its arrow turns green when the strum was heard going that way. If it plainly went the other
  way, your stroke is drawn over the sound hole in red and crossed out, then the wanted one in gold.
- The loop is one row of cards on a track that runs back to the start.
- On the last stroke before a change, the next shape shows faintly on the neck, with
  a dotted path for each finger that moves. Fingers that stay glow.
- In a song with a capo it works out whether yours is on, draws the guitar to match
  and remembers. If it sounds as if it is on another fret, a red copy slides from
  there to where it belongs. With a capo on fret 2 a C sounds like a D without one, so it won't
  take the neighbouring shape for the right one.
- From memory, every other shape goes first and leaves its outline, then all of
  them go. Each comes back when
  you play it right.
- A path along the top of the guitar fills up as you go and ends in a star, which stays
  until you tap it.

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
| `sweep.js` | Was that a downstroke or an upstroke? |
| `sweep-trees.js` | What `sweep.js` learned, made by `tools/sweep-features.js` and `tools/train-sweep.py` |
| `coach.js` | What to ask next, when to help, rest, review or move up |
| `songs.js` | Built-in songs, the request to Claude, the player that shows a bar |
| `teach.js` | The steps of a song lesson and when each is done |
| `record.js` | Beat, chords and key of a record, and lining it up with a chart |
| `record-worker.js` | Runs `record.js` off the page |
| `guitar.js` | The moving parts: strings, finger dots, pick, corrections |
| `art.js` | The painted guitar behind them |
| `speaker.js` | Says chord names, on the audio clock |
| `voice-clips.js` | The recorded names, made by `tools/make-voice.py` |
| `app.js` | Screens, microphone, sound, saved progress |

## How the listening was checked

The tests mix recordings of single notes from a real steel-string acoustic into
strummed chords, with uneven strums, slight mistuning, a thin phone-style
microphone and background noise. On that material, with full-quality recordings:

| What was played | Accepted |
|---|---|
| The right chord | 232 of 232 |
| The right chord, straight after another one still ringing | 257 of 260 |
| One finger not down | 0 of 228 |
| One finger not down, straight after another chord | 1 of 243 |
| Only the thin strings of the shape | 0 of 51 |

When one finger was up it named the right string every time. Nylon
strings do worse: it accepted 187 of 232 correct strums. None of this has been
measured on live playing in a real room. If it feels too fussy or too easy there,
change the listening setting at the bottom of the page.

After two near misses on a chord it listens a little more kindly to that chord. In
the same tests that let through imperfect but right strums (soft, uneven, slow or
slightly out of tune) by the third try every time, and a different chord never. A
lifted finger got through within five tries 0 times out of 80.

Noise is kept out in three ways:

- The strings must really have been struck again. Most of them have to jump up together,
  each judged by the overtones no other string shares. Knocks, claps and hums right after
  a strum were never counted as another one, and one slow strum counts once.
- It learns how loud you play, first from the tuner and then from your strums, and ignores
  what is far fainter. A made-up band 20 to 32 dB quieter than a strum played for half a
  minute and changed nothing in any of ten runs. Without tuning up or a strum first, the same
  music was called wrong, though never right. Loud music beside the microphone can still fool it.
- Something is only called wrong if strings were ringing and it was more than one note.
  Eight seconds each of talk and room noise in every kind of step gave no green and no red.

The first strum of each chord is judged strictly. Later strums of the same chord in a bar
only have to be strums on its notes, so one plucked string got through about 1 time in 10,
and a related chord (G in place of Em, Em in place of C) often did.

The microphone also hears the app's own voice. In simulated playing with the
voice up to 2.5 times as loud as the guitar, it never counted the voice as a
strum, and it still caught 97 to 100% of chord changes strummed while it was
talking or just after. If the same chord is wanted twice running, a strum that
lands under the voice can be missed.

When a chord is wrong it names a finger only if the sound points to one.

## How the record listening was checked

On 12 made-up songs played by software instruments (drums, bass, guitar, melody):

- With the right chart it found the right key 12 times out of 12, clean or with
  the sound of a phone speaker in a room added. The bars landed in the right place
  in 11 of 12 clean and 10 of 12 with the room added. If they land a beat out, the
  two **beat** buttons shift them.
- It turned down 21 of 24 wrong charts. The other three share most of their chords
  with the right one.
- Writing a chart with nothing to go on, the chord was right 88 to 100% of the time.
- Silence, hiss, a hum and 40 seconds of talking were all refused.

On 30 real solo guitar recordings (GuitarSet) it named the plain major or minor
chord right about two thirds of the time: over 80% on rock, less on jazz and funk.
**It has not been tried on commercial records**, so expect it to be weaker on
dense mixes, songs that change speed, and anything with unusual chords.

It can't hear a strumming pattern in a record. The strum comes from the chart or is
a suggestion, and the page says so.

### Down or up

A downstroke meets the thick strings first, an upstroke the thin ones. `sweep.js` follows
each string of the chord on show by overtones no other string shares, notes when each one came
alive, and lets a small set of decision trees weigh that. The trees learned from real acoustic
strumming in [GuitarSet](https://guitarset.weebly.com) (CC BY 4.0) and from strums built from
single notes, some as slow as a sixth of a second from first string to last.

Tested on 1,253 strums that plainly went one way, by three players it had not learned from,
each at least 0.2 s after the last, with the app's own strum detector finding them. (The
version in the app then learned from those players as well.)

| | |
| --- | --- |
| Right stroke, ticked | 82% |
| Right stroke, no comment | 17% |
| Right stroke, wrongly questioned | 0.6% |
| Wrong stroke, asked for again | 67% |
| Wrong stroke, wrongly ticked | about 2.5% |

When it isn't sure it says nothing and the strum counts. It asks again only while you learn the
strum or a single bar (on Hard, in joined bars too), and only as often as you gave yourself
tries, twice at least, in case it is the one that's wrong. After that the strum passes in tan, not
green. In longer parts it marks the arrow and lets you play on. It has not been tried on the guitar it was made for.

In simulated playing it counted all 80
strums 0.6 seconds apart, and 76 of 80 at twice that speed, missing only soft upstrokes.

## Why it teaches this way

| Choice | Basis | How strong |
| --- | --- | --- |
| Picture matches the player's view | [Keebler et al. 2014](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.00471/full): finger positions lit on the fretboard beat paper diagrams, including two weeks later | Read as an abstract. It tested lights on the guitar, not a screen |
| Picture hides once a shape is learned | [Sigrist et al. 2013](https://doi.org/10.3758/s13423-012-0333-8), a review: constant feedback can create dependence on it | Read as an abstract and excerpts. Less clear for complex skills |
| Hearing and saying the names | [Forrin & MacLeod 2018](https://doi.org/10.1080/09658211.2017.1383434): 75 students recognised 77% of words they had said aloud, 69% of words they had heard someone else say and 65% of words they had only read | Read in full. Words, not chords, and the gap for only hearing was small |
| Mixed chord order | [Stambaugh 2011](https://digitalcommons.georgiasouthern.edu/music-facpubs/2): 41 beginner clarinettists, no difference on the day, faster at a later test. [Carter & Grahn 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4989027): 10 advanced players, modest and varied | Small studies |
| Short rests | [Bönstrup et al. 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7272649): early gains appeared during rests of seconds | Finger tapping, not music |
| Chords return days later | Spacing helps motor skills in general; a [piano study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5553926) found no effect | Mixed for music |
| No time limits | Asked for by the person it was made for | Their own experience of learning |
