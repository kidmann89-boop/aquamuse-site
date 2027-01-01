const notes = require('./fit-notes.json');

// An edited admin description or renamed product supersedes the reviewed copy.
function publicFit({code,name,fit}) {
  const note = notes[code];
  if (!note || note.name !== name || note.original !== fit) return fit;
  return (note.body || fit) + '\n\n' + note.tip;
}
module.exports = {publicFit};
