# edits68: the people's pictures sent to the graphics card behind the loading card (the owner, 20 December: "It's literally
# unplayable because it's so choppy and so laggy ... It needs to play smooth as possible"). A picture is sent to the graphics card
# the first time something is drawn with it, and the frame waits while it is unpacked and sent. The artist's people wear 512 and
# 256 pixel pictures (22 of them over four bodies), and only the player's were sent at the start: the first townsfolk, the first
# woman and the first soldier one came near cost a frame 2.3 to 7.3 ms more per picture (software graphics, seed 4242: eleven at
# the nearest town, more at the next). And six of the pictures are the same in two or three bodies, each body with its own copy,
# sent once for each. Now a picture worn by several bodies is one picture (PPL_TEX, by its source: 13 in place of 22), and
# prewarm sends every one of them (renderer.initTexture) before the two unseen frames.

# one picture for each source, however many bodies wear it
r("function pplTex(url){ const img=new Image(), t=new THREE.Texture(img);",
  "const PPL_TEX=new Map();   // (edits68) a picture several bodies wear is one picture, sent to the graphics card once\n"
  "function pplTex(url){ if(PPL_TEX.has(url)) return PPL_TEX.get(url); const img=new Image(), t=new THREE.Texture(img); PPL_TEX.set(url,t);")

# prewarm sends them all behind the loading card (a picture still loading is sent the first time it is drawn, as before)
r("renderer.setRenderTarget(rt); render(0.001); render(0.001); }",
  "renderer.setRenderTarget(rt); if(pplInit()) for(const t of PPL_TEX.values()) if(t.version>0) renderer.initTexture(t);\n"
  "    render(0.001); render(0.001); }")
