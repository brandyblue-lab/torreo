import cv2,numpy as np,glob,sys
def hx(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (4,2,0)],np.float32)
OI,OB=hx('#173F33'),hx('#E7DFD0');NI=hx('#3B2418')
SW=[('#EFE8DB','#F1E7D6'),('#D5E0C6','#DDD5B8'),('#B7D3CF','#BCCFCB'),('#FFFDF8','#FFFBF4')]
for f in glob.glob(sys.argv[1]+'/**/*.jpg',recursive=True):
  im=cv2.imread(f).astype(np.float32);out=im.copy()
  d=OB-OI;t=((im-OI)@d)/(d@d);t=np.clip(t,0,1)[...,None]
  proj=OI+t*d;err=np.linalg.norm(im-proj,axis=-1)
  ramp=(err<14)
  out[ramp]=(NI+(t*(OB-NI)))[ramp]+(im-proj)[ramp]
  for a,b in SW:
    A,B=hx(a),hx(b);m=np.linalg.norm(im-A,axis=-1)<10
    out[m]=im[m]+(B-A)
  cv2.imwrite(f,out.clip(0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
print('ok')
