# Working on the chord trainer

This app is for someone who learns through pictures and patterns, not text.

- After any change to what the player sees or does, send agents to review it
  before calling it done: at least one that uses the app with the words hidden
  and reports where the pictures alone aren't enough. Fix what blocks learning.
- Prefer showing it on the guitar (light, motion, colour) over adding a sentence.
- No drawn hand. Fingers are numbered, coloured dots.
- The guitar is drawn as it sits in the player's lap: neck left, body right, low
  E at the bottom. Left-handed is a mirror image. `art.js` is traced from a real
  dreadnought, so check changes against photos of one.
- Plucking and strumming are shown over the sound hole, never on the neck.
- Anything the app plays through the speaker in a lesson goes through `tell()`
  in `app.js`, so the microphone doesn't mistake it for playing.
