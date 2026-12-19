# edits22.py — a soldier's helm the same near and far (looks only). The artist's model wears a deep helm, 0.22 m across,
# down over the ears, the hair tucked away under it (pplHelmGeo, 0.72 of its size). The old jointed figure (makeRig) wore
# a shallow cap 0.2 m across on top of its head with a band of hair showing under it, and the far glimpse a cap 1.22 times
# its hair: a soldier's helm changed as the twelve nearest people changed and the model took over (seed 4242, the Ashen
# Dominion's spike helms: the head 0.22 m wide as the model, 0.16 as the old figure and the glimpse).
# The old figure's helm: as deep and as broad as the model's, worn down to the brows, its crests raised with its top,
# no hair under it, a guard over the nape as the model's (`PPL_NAPE`).
r("""dome=(c,sl)=>{ B.add('head',uDome(),H1(0,1.855,-0.01,0.218,0.22,0.228),c,sl||'helm'); B.add('head',uCyl(14),H1(0,1.86,-0.01,0.225,0.025,0.235),shade(c,0.8),sl||'helm'); };""",
  """dome=(c,sl)=>{ B.add('head',uDome(),H1(0,1.8,-0.02,0.25,0.33,0.27),c,sl||'helm'); B.add('head',uCyl(14),H1(0,1.805,-0.02,0.258,0.03,0.278),shade(c,0.8),sl||'helm');
      B.add('head',PPL_NAPE||(PPL_NAPE=new THREE.CylinderGeometry(1,1.12,1,16,1,true,Math.PI*0.55,Math.PI*0.9)),H1(0,1.726,-0.03,0.231,0.154,0.253),shade(c,0.85),sl||'helm'); };""")
r("""B.add('head',uCone(6),H1(0,2.12,-0.01,0.035,0.14,0.035),'#4a4c52','helm');""","""B.add('head',uCone(6),H1(0,2.175,-0.01,0.035,0.14,0.035),'#4a4c52','helm');""")
r("""B.add('head',uSph(10,8),H1(0,2.1,-0.06,0.035,0.1,0.2,-0.3),o.plume||'#6a3fa6','plume'); B.add('head',uCone(6),H1(0,2.04,-0.25,0.05,0.28,0.05,-2.2),""",
  """B.add('head',uSph(10,8),H1(0,2.155,-0.06,0.035,0.1,0.2,-0.3),o.plume||'#6a3fa6','plume'); B.add('head',uCone(6),H1(0,2.095,-0.28,0.05,0.28,0.05,-2.2),""")
r("""B.add('head',uBox(),H1(0,2.07,-0.01,0.025,0.06,0.36),'#c99a2e','helm'); for(const s of [1,-1]) B.add('head',uBox(),H1(s*0.17,1.79,""",
  """B.add('head',uBox(),H1(0,2.125,-0.01,0.025,0.06,0.4),'#c99a2e','helm'); for(const s of [1,-1]) B.add('head',uBox(),H1(s*0.22,1.77,""")
r("""B.add('head',uBox(),H1(0,1.87,0.2,0.26,0.02,0.1,0.2),'#5a4030','helm');""","""B.add('head',uBox(),H1(0,1.81,0.27,0.28,0.02,0.11,0.2),'#5a4030','helm');""")
r("""    else dome('#a9aeb6');
    helmHair();""","""    else dome('#a9aeb6');""")
# the far glimpse's helm: its top as broad and as deep as the model's helm, down over the ears
r("""const folkHelm=new THREE.Matrix4().makeTranslation(0,1.77,-0.02).multiply(new THREE.Matrix4().makeScale(1.22,1.12,1.16))""",
  """const folkHelm=new THREE.Matrix4().makeTranslation(0,1.71,-0.02).multiply(new THREE.Matrix4().makeScale(1.48,1.5,1.4))""")
