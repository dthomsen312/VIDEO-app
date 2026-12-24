# edits101: a friend told of their kill of a villager at work (found reading the economy for the owner's 23 December request:
# workers out at work, whom an enemy can kill). In a shared world the host tells a friend of each kill of theirs ({t:'kill'},
# so the friend's page can say what it earned), and the message carried the dead one's job: a townsperson's job is a name, but
# a villager's is the workplace they work at, a building with its workers and its mesh, and a message goes as text (`emit` in
# online.js), so the host's page threw ("Converting circular structure to JSON") in the middle of the friend's blow, and the
# friend heard nothing. The job goes as its name, and only if it is one.

r("""  if(byPlayer&&byPlayer!==true){ net.toPeer(byPlayer,{t:'kill',kind:m.kind,fac:m.fac,job:m.job}); return; }""",
  """  if(byPlayer&&byPlayer!==true){ net.toPeer(byPlayer,{t:'kill',kind:m.kind,fac:m.fac,job:typeof m.job==='string'?m.job:undefined}); return; }""")
