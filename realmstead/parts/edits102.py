# edits102: steel and clay at every trading post (the owner, 23 December: "they should never feel stumped, like they need an
# item they can't receive or find anywhere in the world"). Every town's trading post sells its goods without limit, the price
# rising as one buys and easing back over the days after; but steel, which every fire from the Grand Beacon up asks for, and
# clay, which a kiln is built of and fires, were sold nowhere: only a riverside forge made steel, and only red clay flats gave
# clay. Both are sold now, after the rest in the list (a town's price for a good is hashed from its place in the list, so every
# good sold before keeps its price), steel dear (its worth 9: about 7 to 20 coins) and clay cheap, so the river forge and the
# clay pit stay the way to make them in quantity.

r("""const GOODS=['wood','stone','iron','coal','grain','fiber','meat','bread','planks','bricks','silver','gold','fish'];""",
  """const GOODS=['wood','stone','iron','coal','grain','fiber','meat','bread','planks','bricks','silver','gold','fish','steel','clay'];""")
r("""silver:'🥈',gold:'🥇',coins:'🪙'};""", """silver:'🥈',gold:'🥇',coins:'🪙',steel:'🔩',clay:'🏺'};""")
r("""silver:'#d6dade',gold:'#e8c440',fish:'#7fb2c9'""", """silver:'#d6dade',gold:'#e8c440',fish:'#7fb2c9',steel:'#8ea2b8',clay:'#b06a48'""")
