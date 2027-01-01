import os
HERE=os.path.dirname(os.path.abspath(__file__))
import re
src=open(HERE+'/parts/orig.html',encoding='utf8',newline='').read()
L=src.split('\n'); pack=L[401]; assert pack.startswith('<script id="people-pack">'); L[401]='@@PACK@@'; s='\n'.join(L)
def r(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:110])
    s=s.replace(a,b)
def cut(a,b,new):   # replace from a up to (not including) b
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
import io
READ=[]
def open(p,*a,**k): READ.append(p); return io.open(p,*a,**k)   # (what a file of edits reads is written down: go())
rd=lambda f:open(HERE+'/parts/'+f,encoding='utf8').read()
STEPS=[]; ed=STEPS.append   # the edits files in their order; go() below runs them
ed('edits.py')
ed('edits2.py')
ed('edits3.py')
ed('edits4.py')
ed('edits5.py')
ed('edits6.py')
ed('edits7.py')
ed('edits8.py')
ed('edits9.py')
ed('edits10.py')
ed('edits11.py')
ed('edits12.py')
ed('edits13.py')
ed('edits14.py')
ed('edits15.py')
ed('edits16.py')
ed('edits17.py')
ed('edits18.py')
ed('edits19.py')
ed('edits20.py')
ed('edits21.py')
ed('edits22.py')
ed('edits23.py')
ed('edits24.py')
ed('edits25.py')
ed('edits26.py')
ed('edits27.py')
ed('edits28.py')
ed('edits29.py')
ed('edits30.py')
ed('edits31.py')
ed('edits32.py')
ed('edits33.py')
ed('edits34.py')
ed('edits35.py')
ed('edits45.py')
ed('edits46.py')
ed('edits47.py')
ed('edits48.py')
ed('edits49.py')
ed('edits50.py')
ed('edits51.py')
ed('edits52.py')
ed('edits53.py')
ed('edits54.py')
ed('edits55.py')
ed('edits56.py')
ed('edits57.py')
ed('edits58.py')
ed('edits59.py')
ed('edits60.py')
ed('edits61.py')
ed('edits62.py')
ed('edits63.py')
ed('edits64.py')
ed('edits65.py')
ed('edits66.py')
ed('edits67.py')
ed('edits68.py')
ed('edits69.py')
ed('edits70.py')
ed('edits71.py')
ed('edits72.py')
ed('edits73.py')
ed('edits74.py')
ed('edits75.py')
ed('edits76.py')
ed('edits77.py')
ed('edits78.py')
ed('edits79.py')
ed('edits80.py')
ed('edits81.py')
ed('edits82.py')
ed('edits83.py')
ed('edits84.py')
ed('edits85.py')
ed('edits86.py')
ed('edits87.py')
ed('edits88.py')
ed('edits89.py')
ed('edits90.py')
ed('edits91.py')
ed('edits92.py')
ed('edits93.py')
ed('edits94.py')
ed('edits95.py')
ed('edits96.py')
ed('edits97.py')
ed('edits98.py')
ed('edits99.py')
ed('edits100.py')
ed('edits101.py')
ed('edits102.py')
ed('edits103.py')
ed('edits104.py')
ed('edits105.py')
ed('edits106.py')
ed('edits107.py')
ed('edits108.py')
ed('edits110.py')
ed('edits111.py')
ed('edits112.py')
ed('edits113.py')
ed('edits114.py')
ed('edits115.py')
ed('edits116.py')
ed('edits117.py')
ed('edits118.py')
ed('edits119.py')
ed('edits120.py')
ed('edits121.py')
ed('edits122.py')
ed('edits123.py')
ed('edits124.py')
ed('edits125.py')
ed('edits126.py')
ed('edits127.py')
ed('edits128.py')
ed('edits129.py')
ed('edits130.py')
ed('edits131.py')
ed('edits132.py')
ed('edits133.py')
ed('edits134.py')
ed('edits135.py')
ed('edits136.py')
ed('edits137.py')
ed('edits138.py')
ed('edits139.py')
ed('edits140.py')
ed('edits141.py')
ed('edits142.py')
ed('edits143.py')
ed('edits144.py')
ed('edits145.py')
ed('edits146.py')   # the clouds: heaps of real depth, a map of the sky drawn a strip a frame (clouds.glsl, clouds.js)
ed('edits147.py')   # what stands near you: towns made as you come, shapes handed to the card a little a frame (nearby.js)
ed('edits148.py')
ed('edits149.py')   # the way up never waits: goals passed over while they wait, selling, shops, workshops, an army; the pouch rolls to your reach
ed('edits150.py')   # what things are made of, from photographs
ed('edits151.py')   # the air: haze, mist and the sun's light in it
ed('edits152.py')   # real furniture, a chimney that runs floor to roof, a chest that opens
ed('edits153.py')   # dry holes: water only where the land was made low or a way leads from there
ed('edits154.py')   # everyone a real figure, near and far
ed('edits155.py')   # crowns, helms, weapons and tools made to measure
ed('edits156.py')   # your own hands and what they hold, seen through your own eyes
ed('edits157.py')   # windows you see through, both ways; the light in others' rooms; who sees you through a window
ed('edits158.py')   # nothing lies level with anything else, or shares its corner: homes, shops, halls, stalls, town walls (walls.js) and the great wall round a realm, with arched gateways
ed('edits159.py')   # what shops, stalls and workshops hold: real bread, fish, cloth, tools, and a carved sign over each shop
ed('edits160.py')   # nothing cuts through: closed roofs with eaves, one post a corner, real roof windows, things by walls clear of them
ed('edits161.py')   # the great wall's meetings; what stands round a town (yard.js): hay, carts, fences, tents, seats, targets, statues, a mill that turns
ed('edits162.py')   # what you build yourself is as real as the towns (build.js), first group: campfire, fuel store, hut, farm, lumber camp, mines, pasture, market, bakery
ed('edits163.py')   # what you build, second group (build2.js): shops, school, healer, mint, mills, workshops, windmill, statue; the towns' smithies and chapels made the same way
ed('edits164.py')   # towers and walls you can climb (towers.js): rooms and decks, ladders from the ground to the top, flags and cloths instead of peaks
ed('edits165.py')   # rivers through towns (river2.js): iron grates under the walls, a bridge along them, landings at the steps, posts and chains; no white rim on the water, wet stone
ed('edits166.py')   # soldiers' helms in their land's colour, and only theirs; as many of a garrison to be seen as it has, from outside the wall too; clean coats; a man pushed under a siege ladder goes back to its foot
ed('edits167.py')   # a picture for a quarter to a third less, and its sharpness set by the graphics card's own clock
ed('edits168.py')   # doors that open and close
ed('edits169.py')   # taverns of two floors, rooms to rent for the night; everyone sits on their seat
ed('edits170.py')   # the picture's size chosen by whether the screen has its pictures in time, not by the card's own clock
ed('edits171.py')   # what you hold is gripped (parts/hands.js); E on a beast that follows you: it stays
ed('edits172.py')   # the inns along the roads are real houses of two floors: a bar with its keeper and travellers, rooms to let, a stable with its horses
ed('edits173.py')   # the picture's size judged by half seconds, a sharper canvas and surfaces for a laptop's screen
ed('edits174.py')   # a wider view, a shorter sword, goals put away; stones and logs hold you by their shape (hold.js); doors swing away from you; ceilings end a jump
ed('edits182.py')   # a joiner's bench with a hammer and its tools on the wall, at home, in the workshops, hut and barracks
ed('edits175.py')   # fires of real logs and coals, by the wood that is left (logs.js)
ed('edits176.py')   # real lanterns, and the light they throw on walls and ground (lamps.js, lamps.glsl)
ed('edits177.py')   # a well one looks down, barrels, stacked wood, haystacks, thatch from below (yard2.js)
ed('edits178.py')   # garden beds with real plants to steal from; a warning, then out for half an hour (beds.js)
ed('edits179.py')   # real horses with saddle and bridle, feet on the ground, riders in the saddle, prints (horse.js, gait.js, rider.js, tracks.js, fur.js)
ed('edits180.py')   # scanned rock, ore, clay and dripstone; no beams, crystals or tall flowers (rocks.js)
ed('edits181.py')   # one place for each thing in a town, one line on E, panels of cards (cards.js)
ed('edits184.py')   # homes open to their roofs: rafters, tie beams, boards or straw, roof windows (rooms.js)
ed('edits187.py')   # one E for what you look straight at, a soft light on it, one menu on Tab (aim.js)
ed('edits190.py')   # shelves and stalls that empty: what you steal or buy is gone from where it lay, till it is laid out again; stumps, bare bushes
ed('edits183.py')   # your own stable: up to three horses, their levels and armour, their coats, what a horse does when you leave it
ed('edits185.py')   # the tycoon side: investing in work sites and their people, hours, restlessness, feasts, the market
ed('edits191.py')   # caravans keep to the roads between towns (first slice)
ed('edits186.py')   # the castle as one building to walk through: rooms, galleries, towers with stairs up and down, walks on the walls
ed('edits193.py')   # real wagons on the roads: teams, drivers, loads one sees, guarded treasure, upgrades for your own caravans
ed('edits188.py')   # larger homes, long houses, the land inside the walls put to use; world version 27
ed('edits189.py')   # the castle's second step: rooms given a use, the vault in steps, trophies, rare finds in the world
ed('edits194.py')   # rare finds on treasure wagons, lanterns on wagons, people jog without sliding
ed('edits195.py')   # the market square made real: notice board, trading post, bank, stable stand, stalls
ed('edits196.py')   # the market hall made real: posts, trusses, flagstones, lanterns; its stands are shops
ed('edits197.py')   # the guild hall made real: brick and stone, cross windows one sees through, a framed roof, a fire
ed('edits198.py')   # someone behind every counter, the same people every day, people who stop and talk (folk.js)
ed('edits199.py')   # the lowest rung: the weakest realm waits for a ruler behind it, a goal always in reach, investments count as power
ed('edits200.py')   # real tools out in the world: by doors, on walls, in gardens (parts/tools.js)
ed('edits201.py')   # the towns' light, ground, plaster and roofs: grey shade, trodden earth, slate
ed('edits202.py')   # one town, one day: the bell, work, noon at the benches, children, the tavern's regulars, lanterns, the watch (parts/day.js)
ed('edits203.py')   # full streets: people for a town's size, those near you about, drawn to 150 m; castle towers stand on the ground (parts/street.js)
ed('edits204.py')   # dressed for what they do: real clothes on townspeople and settlers, by trade, in many colours (parts/wear.js)
ed('edits205.py')   # lighter towns: only what can be seen of a block is drawn, still things' shadows a quarter a frame, the far land in slices
ed('edits206.py')   # what stands hidden behind houses and walls, or beside the picture, is not drawn
ed('edits207.py')   # names one can read, laid on the finished picture; edges without teeth; lamplight in pools
ed('edits208.py')   # no long frames: searches for a way, the realms' clock, founding and growing towns, the compass, the save, all a little a frame
ed('edits209.py')   # people who know you by face, a town's square put up a part at a time
ed('edits210.py')   # the picture no larger than the card has time for, however long the game's own work takes
ed('edits212.py')   # a frame's own work made lighter: what is out of the picture is not posed, walls asked for by the point, the sun asked of a few people a frame
ed('edits213.py')   # the woods' shadows dealt out over four frames, drawn with the trees' own plainer shapes
ed('edits217.py')   # rain and snow, what is wet; a horse's jump; the mouse held while you play; one convoy at a time; thick grass in its ground's tone
ed('edits218.py')   # a browser that shows only thirty pictures a second (a battery saver): told from a slow card, the picture kept sharp, the land made as fast, one line on the screen
ed('edits214.py')   # a town's stable made whole: horses inside their boxes, straw, doors and thatch; washing that hangs on its line (parts/mews.js)
ed('edits215.py')   # the light lies on the thing you look at and nothing else; a felled trunk fits its stump; no trunk dissolving before your eyes (parts/aimlight.js)
ed('edits216.py')   # small bridges that meet their path at both ends, real stairs up a realm's wall, signposts, willows (parts/bridgeway.js, wallstair.js, signpost.js, willow.js)
ed('edits221.py')   # shops you buy and set down where you look, turned as you like, that sell and earn; your houses, bakery, school ... the same way (parts/setdown.js)
ed('edits224.py')   # builders raise what you set down, piece by piece, and you may hammer along (parts/raise.js)
ed('edits219.py')   # the bank, a building of its own kind (parts/bank.js)
ed('edits220.py')   # the hanging signs of the trades (parts/signs.js)
ed('edits222.py')   # ways worn by feet (parts/wearpath.js)
ed('edits223.py')   # hitching rails, horses tied, led and packed (parts/tether.js)
ed('edits225.py')   # the open land round your own Town Square, the great fire (parts/ownland.js)
ed('edits211.py')   # somebody in the town asks you for help (parts/lend.js)
ed('edits229.py')   # honey, grapes, hops, beer and wine: hives, vineyard, hop garden, brewery (parts/brew.js)
ed('edits230.py')   # posts, lamps and rails of real timber (parts/posts.js)
ed('edits232.py')   # level ground first, stamped with a rammer (parts/rammer.js)
ed('edits233.py')   # real walls in timber, stone and iron-bound stone, and the choice for your land (parts/walls2.js)
ed('edits241.py')   # the bank's men after an unpaid loan (parts/debt.js)
ed('edits242.py')   # your bag: one card for each thing you carry, with how many of it (parts/bag.js)
ed('edits245.py')   # each tool its own work; the shovel digs (left) and lays dirt down (right), stumps come out (parts/spade.js)
ed('edits235.py')   # a second pack of real things in homes, taverns, churches, castles (parts/props.js, public/art/props*)
ed('edits231.py')   # the bank after pictures of real ones, its iron grille (parts/bank2.js)
ed('edits243.py')   # one can rob the bank, if one is very good (parts/heist.js)
ed('edits246.py')   # flowers and plants picked by hand, kept, planted again (parts/flowers.js)
ed('edits247.py')   # the repair hammer; buildings show their damage (parts/mend.js)
ed('edits251.py')   # no two faces on one level: what flush.test.mjs found on older buildings
ed('edits252.py')   # each part of a frame runs on its own: no fault can stop the picture (stays LAST: it puts a guard round the steps of all before it)
# (new edits files go above this line) RS_EXTRA=edits113.py,edits114.py: apply new edits files after the last, for a
# side build that leaves this file as it is (with RS_OUT, to test a new edit without touching public/)
for f in [x.strip() for x in os.environ.get('RS_EXTRA','').split(',') if x.strip()]:
    if f not in STEPS: STEPS.insert(STEPS.index('edits252.py'),f)   # (before the guard round all steps, which stays last)

# What each file made of the page is kept (in .build/, not in git; RS_CACHE=0: not), under a name made of all it was made from: a build goes on after the last file
# before which nothing has changed, in a second or two instead of half a minute. Kept: the page's text, the edits files' own names, their functions as text.
def go():
    import hashlib,pickle,ast,types,json
    G=globals(); K=os.environ.get('RS_CACHE') or HERE+'/.build'; use=K!='0'; sha=lambda b:hashlib.sha1(b).hexdigest(); raw=lambda f:io.open(os.path.join(HERE,'parts',f),'rb').read()
    base=dict(G); defs=[]; at=-1; ks=[]; k=sha(src.encode()+io.open(HERE+'/build.py','rb').read().split(b'# the edits files in their order')[0])
    if use:
        os.makedirs(K,exist_ok=True)
        for i,f in enumerate(STEPS):
            k0=sha((k+f).encode()+raw(f)); d=K+'/'+k0+'.d'
            if not os.path.exists(d): break
            try: k=sha((k0+''.join(sha(raw(x)) for x in json.load(io.open(d)))).encode())
            except (OSError,ValueError): break
            ks.append(k)
            if os.path.exists(K+'/'+k+'.p'): at=i
        if at>=0:
            p=K+'/'+ks[at]+'.p'; o=pickle.load(io.open(p,'rb')); os.utime(p); G.update(o['v']); defs=o['f']
            for t in defs: exec(t,G)
            G['s']=o['s']
    k=ks[at] if at>=0 else sha(src.encode()+io.open(HERE+'/build.py','rb').read().split(b'# the edits files in their order')[0])
    def keep(p,b):
        t=p+'.'+str(os.getpid()); io.open(t,'wb').write(b); os.replace(t,p)
    for i in range(at+1,len(STEPS)):
        f=STEPS[i]; del READ[:]; t=rd(f); exec(compile(t,f,'exec'),G)
        if not use: continue
        defs+=[ast.get_source_segment(t,n) for n in ast.parse(t).body if isinstance(n,(ast.FunctionDef,ast.Import,ast.ImportFrom))]
        k0=sha((k+f).encode()+raw(f)); keep(K+'/'+k0+'.d',json.dumps(READ[1:]).encode()); k=sha((k0+''.join(sha(raw(x)) for x in READ[1:])).encode())
        if i>=len(STEPS)-24 or i%12==11:
            v={n:x for n,x in G.items() if n not in ('s','READ','STEPS','__builtins__') and base.get(n) is not x and not isinstance(x,(types.FunctionType,types.ModuleType))}
            keep(K+'/'+k+'.p',pickle.dumps({'s':G['s'],'v':v,'f':defs},4))
    if use:
        for old in sorted((x for x in os.scandir(K) if x.name.endswith('.p')),key=lambda x:-x.stat().st_mtime)[70:]:
            try: os.remove(old.path)
            except OSError: pass
    return len(STEPS)-1-at
ran=go()
s=s.replace('@@PACK@@',pack)
# (edits141) the frame reports say which build they come from: the newest edits file applied
s=s.replace('@@BUILD@@',str(max(int(x) for x in re.findall(r'edits(\d+)\.py',open(HERE+'/build.py',encoding='utf8').read().split('# (new edits files')[0]+os.environ.get('RS_EXTRA','')))))
OUT=os.environ.get('RS_OUT',HERE+'/public/index.html')   # RS_OUT: build somewhere else (to test without touching public/)
open(OUT,'w',encoding='utf8',newline='').write(s); print('built',len(s.encode()),'(',ran,'files run )')
