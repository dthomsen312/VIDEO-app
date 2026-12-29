# The owner, 29 December: "The player should be able to create their own stable. At their stable, they should be able to upgrade, depending on their level and
# resources, their horse's. These upgrades for the horse should include the ability to walk through water or swim, to learn how to swim. And then the player should
# also be able to upgrade how high the horse can jump and how fast the horse can go. The player can also upgrade how much health the horse has and if it has armor or
# not, and what kind. ... If a player loses track of their horse while playing the game and decides to walk away from it, wherever it is, that horse will
# automatically return home. It will start walking on the pathway to get home. If this happens, another player can steal it. ... The owner should be able to upgrade
# how many horses they have the capacity to own to, with the maximum being 3 horses."
# What it is made of and how it all works: parts/stable.js.

# 1. The stable among the buildings you raise: a kind of its own, on level ground of your realm's land; anyone of a realm may, not its ruler alone.
r("function pushOut(e,withObjs){",rd('stable.js')+"\nfunction pushOut(e,withObjs){")
r("pasture:{name:'Farmhouse',hp:220}","pasture:{name:'Farmhouse',hp:220},stable:{name:'Stable',hp:240}")
r("farm:[13,17],pasture:[20,27],","farm:[13,17],pasture:[20,27],stable:[14.6,10],")
r("'claypit','farm','pasture','bakery','icecut','kiln','sawmill'","'claypit','farm','pasture','stable','bakery','icecut','kiln','sawmill'")
r("desc:'A paddock for animals you lead home. Two of a kind breed.'},","desc:'A paddock for animals you lead home. Two of a kind breed.'},\n  {id:'stable',name:'Stable',cost:{wood:40,stone:10},slots:0,desc:'A home for your horse. Here it learns to swim, to leap and to run.'},")
r("  bakery:'<svg viewBox=","  stable:'<svg viewBox=\"0 0 32 32\"><path d=\"M4 15L16 6l12 9v13H4z\" fill=\"#6b4f37\"/><path d=\"M2 16.5L16 5.5l14 11\" fill=\"none\" stroke=\"#b3965a\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M10 28V17h12v11z\" fill=\"#241a12\"/><path d=\"M14.2 26.5c-.6-3-.4-5 .7-6.400l-.5-2.200 1.700 1.200c2.700.7 4.200 2.700 4.600 5l-1.600 1.200-2-.9c-.4.800-.2 1.500.1 2.100z\" fill=\"#a8713f\"/><path d=\"M10 24.500h12\" stroke=\"#8a6744\" stroke-width=\"1.700\"/></svg>',\n  bakery:'<svg viewBox=")
r("['People',['market','school','healer','yard','barracks','warroom']]","['People',['stable','market','school','healer','yard','barracks','warroom']]")
r("    if(!playerRules()){ok=false;why='Only a ruler can build workplaces';}","    if(!playerRules()&&id!=='stable'){ok=false;why='Only a ruler can build workplaces';}\n    else if(id==='stable'&&(why=stableBad(x,z,face))) ok=false;")
r("  if(!player.fac||!playerRules()) return 'Found or rule a realm first';","  if(!player.fac||!playerRules()&&it.id!=='stable') return 'Found or rule a realm first';")
r("case 'build': if(mine&&ALLB.find(","case 'build': if((mine||d.type==='stable'&&fac)&&ALLB.find(")
r("    if(!net.guest()&&DIG_FIRST.has(type)){","    if(type==='stable') s.lvl=stalls(s);\n    if(!net.guest()&&DIG_FIRST.has(type)){")
r("  if(s.lad){ s.lad.live=false;","  if(s.type==='stable') stableDrop(s);\n  if(s.lad){ s.lad.live=false;")
# (trodden earth may have an outline of its own: under the stable's roof and before it)
r("function trod(K,x,z,rx,rz,c){","function trod(K,x,z,rx,rz,c,L){")
r("out=yFill(0,n-1,n-1,i=>{ const a=i/n*6.283185; return K.W(x+Math.cos(a)*rx*w(a),z+Math.sin(a)*rz*w(a)); })","out=L?L.map(p=>K.W(p[0],p[1])):yFill(0,n-1,n-1,i=>{ const a=i/n*6.283185; return K.W(x+Math.cos(a)*rx*w(a),z+Math.sin(a)*rz*w(a)); })")
