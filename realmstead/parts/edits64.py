# edits64: the scene's matrices worked out only for what can be drawn (the owner, 20 December: "It's literally unplayable
# because it's so choppy and so laggy ... It needs to play smooth as possible"). Before each picture three.js works out every
# object's matrix and its place in the world, from the scene down (`updateMatrixWorld`): some 6,100 objects in a town on seed
# 4242, three quarters of them hidden (the people out of sight, the details of far town tiles, the models' pool, the far
# squares' undergrowth), 1.9 to 2.8 ms of every frame, work a smaller drawing size cannot take off. three.js draws nothing
# under a hidden object, in the picture or the shadow picture (both stop at `visible === false`), so while the scene is
# worked out for a picture (`Scene.updateMatrixWorld`, `MWSKIP`) the matrices under a hidden object are left as they were:
# 0.5 ms. Everything visited is worked out exactly as three.js does, so whatever is shown again is worked out in the frame
# it shows. Anything else (an object's own `updateMatrixWorld`, as the game calls before binding a model's skeleton or
# fitting a saddle; `getWorldPosition` and the like, which work out their own chain) visits hidden objects as before.
r("""const renderer=new THREE.WebGLRenderer({canvas:cvs,""", """let MWSKIP=false;
{ const P=THREE.Object3D.prototype;
  P.updateMatrixWorld=function(force){
    if(this.matrixAutoUpdate) this.updateMatrix();
    if(this.matrixWorldNeedsUpdate||force){ if(this.parent===null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix); this.matrixWorldNeedsUpdate=false; force=true; }
    const ch=this.children;
    if(MWSKIP){ for(let i=0,l=ch.length;i<l;i++){ const c=ch[i]; if(c.visible!==false) c.updateMatrixWorld(force); } }
    else for(let i=0,l=ch.length;i<l;i++) ch[i].updateMatrixWorld(force);
  };
  THREE.Scene.prototype.updateMatrixWorld=function(force){ if(MWSKIP) return P.updateMatrixWorld.call(this,force); MWSKIP=true; try{ P.updateMatrixWorld.call(this,force); } finally { MWSKIP=false; } }; }
const renderer=new THREE.WebGLRenderer({canvas:cvs,""")
