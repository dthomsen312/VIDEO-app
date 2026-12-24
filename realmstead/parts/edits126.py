# edits126: the imperial capital keeps a garrison (#87, the critic's war survey A1)
# The garrison table named a great city, a city, a town and a village, but not the imperial capital ('empire'), so the
# realm that holds one (the Ashen Dominion) began with its garrison undefined: no soldier at its posts or on its wall
# towers (the ruler and the knights alone held it), no regrowth (the most it may hold came out as no number) and no army
# ever sent out. Now it keeps 90, the next step above a great city's 70. A saved or shared world has no number saved for
# it (an undefined garrison is not saved), so the realm takes 90 at its next economy tick or on load.

r("const GARRISON_OF={grand:70,city:50,town:32,village:18};",
  "const GARRISON_OF={empire:90,grand:70,city:50,town:32,village:18};   // (edits126) the imperial capital too")
r("${Object.entries(GARRISON_OF).map(([k,v])=>v+' in a '+({grand:'great city',city:'city',town:'town',village:'village'})[k]).join(', ')}",
  "${Object.entries(GARRISON_OF).map(([k,v])=>v+' in '+({empire:'the imperial capital',grand:'a great city',city:'a city',town:'a town',village:'a village'})[k]).join(', ')}")
