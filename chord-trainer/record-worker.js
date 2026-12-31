// Runs record.js away from the page, so the picture keeps moving while it listens.
importScripts('chords.js', 'listen.js', 'songs.js', 'record.js');
onmessage = async ({ data: { raw, rate, song, known } }) => {
  try { postMessage({ done: await Record.study(raw, rate, { song, known, tell: (part) => postMessage({ part }) }) }); } catch (e) { postMessage({ error: String(e) }); }
};
