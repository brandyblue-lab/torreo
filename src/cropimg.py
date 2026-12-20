# usage: python3 cropimg.py <screenshot.jpg> <out.jpg>
# Crops a product photo shown alone on Chrome's dark image-viewer background, saves a 480px square JPEG.
import sys
from PIL import Image, ImageChops
im=Image.open(sys.argv[1]).convert('RGB')
bg=Image.new('RGB',im.size,im.getpixel((2,2)))
diff=ImageChops.difference(im,bg).convert('L').point(lambda v:255 if v>18 else 0)
box=diff.getbbox()
if not box: sys.exit('no image found')
im=im.crop(box)
w,h=im.size; s=max(w,h)
sq=Image.new('RGB',(s,s),im.getpixel((1,1)))
sq.paste(im,((s-w)//2,(s-h)//2))
sq.resize((480,480),Image.LANCZOS).save(sys.argv[2],quality=84,optimize=True)
print('ok',box)
