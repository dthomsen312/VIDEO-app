# Working on the chord trainer

This app is for someone who learns through pictures and patterns, not text.

- After any change to what the player sees or does, send agents to review it
  before calling it done: at least one that uses the app with the words hidden
  and reports where the pictures alone aren't enough. Fix what blocks learning.
- Prefer showing it on the guitar (light, motion, colour) over adding a sentence.
- No time limits, countdowns or speeds to keep up with, and nothing moves on by itself:
  every step waits until the chord is right or the player taps. Missing never skips a
  chord. (A timed version may come later, only if asked for.)
- Noise must never count as a chord or be called a mistake, and a good try at the right
  chord must not get stuck. Measure both when `listen.js` changes.
- No drawn hand. Fingers are numbered, coloured dots.
- The guitar is drawn as it sits in the player's lap: neck left, body right, low
  E at the bottom. Left-handed is a mirror image. `art.js` is traced from a real
  dreadnought, so check changes against photos of one.
- Plucking and strumming are shown over the sound hole, never on the neck.
- A downstroke goes away from the player, which is up the screen. An upstroke comes back
  towards their face, down the screen. The shoe and the face mark the two ends.
- A strum is only called the wrong way when `sweep.js` is sure. Otherwise it counts and nothing
  is said. Robot tests must really reverse the strings for an upstroke (`up` in `guitar-sim.js`).
- The player picks how many strums may go wrong (one, three or five) before the app shows the
  answer. Until `clue` is true, nothing on screen, in words or in sound may give it away.
- Black and polished, metallic gold, never flat yellow. Buttons are white with black text; the
  one to press next, or the one chosen, is gold.
- Anything the app plays through the speaker in a lesson goes through `tell()`
  in `app.js`, so the microphone doesn't mistake it for playing.
- In a song lesson the current stroke, the current bar and what comes next must all
  be visible without scrolling, and the guitar must not move when they change.
- Say where chords came from: looked up, checked against a record, or worked out by
  listening. Never claim to have heard a strum pattern in a record.
- Green only for something the microphone heard and judged right. A strum heard
  without a right chord fills in with a neutral colour.
- Check any layout change at 1200x900, 390x844, 360x740 and 844x390 (a phone on its
  side), in every step of a few songs.
