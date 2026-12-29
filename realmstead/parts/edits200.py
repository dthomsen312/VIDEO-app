# TOOLS OUT IN THE WORLD (parts/tools.js). The owner, 28 December: "I don't like the way the anvils look, the hammers. I want you to find
# resource packs or assets that look like tools that I need in medieval kingdoms and stuff like that, so we can decorate the world and make
# it look a lot better."
r("function goodsTick(P){", rd('tools.js')+"function goodsTick(P){")
r("  if(g) all(g); for(const s of S0)", "  if(g){ all(g); tlNear(g,P,see); } for(const s of S0)")
