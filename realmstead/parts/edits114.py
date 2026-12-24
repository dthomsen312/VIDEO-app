# edits114: a household's craft is a fitting (24 December). The saved-world checks (land, river, hill: a world of
# version 25, 23 and 24 loads exactly as it was) count each town's colliders but its fittings, the things in and by its
# homes that are worked out again from code rather than saved (19 December: the anvil, the tub, the cathedral door's
# shafts, the things by the walls). Since 20 December (edits35) a loom, wheel, quern or larder is left out of a home where
# it does not stand clear of the furniture, and three towns of each saved world counted one or two colliders fewer though
# nothing saved had moved: the craft's collider is marked a fitting, like the others. Nothing in the game reads the mark.
r("""    { const C=homeCraft(h); if(C) out.push([C.x,C.z,0.55,0.6,C.y>0?C.y-0.3:undefined,C.y+1.0]); }""",
  """    { const C=homeCraft(h); if(C) out.push([C.x,C.z,0.55,0.6,C.y>0?C.y-0.3:undefined,C.y+1.0,1]); }""")
