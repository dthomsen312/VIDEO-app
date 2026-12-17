from PIL import Image
import sys
out,cols,w,*names=sys.argv[1:]; cols=int(cols); w=int(w)
ims=[Image.open('/home/claude/rs/shots/'+n+'.png').convert('RGB') for n in names]; h=int(w*ims[0].height/ims[0].width); rows=-(-len(ims)//cols)
S=Image.new('RGB',(w*cols,h*rows))
for i,im in enumerate(ims): S.paste(im.resize((w,h),Image.LANCZOS),((i%cols)*w,(i//cols)*h))
S.save('/home/claude/rs/shots/'+out+'.jpg',quality=88)
