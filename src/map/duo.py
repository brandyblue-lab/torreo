import cv2,numpy as np
def hx(h):h=h.lstrip('#');return np.array([int(h[i:i+2],16) for i in (4,2,0)],np.float32)
def duo(img):
    f=img.astype(np.float32);b,g,r=f[...,0],f[...,1],f[...,2]
    lum=(.114*b+.587*g+.299*r)/255
    # classes from original OSM colours
    water=(np.abs(r-170)<22)&(np.abs(g-211)<18)&(np.abs(b-223)<18)
    green=(g>r+12)&(g>b+8)&(lum>.6)
    road=(lum>.93)|((r>235)&(g>200)&(b<210)&(lum>.8))   # white + yellow/orange roads
    t=np.clip((lum-.28)/.52,0,1)[...,None]**0.8
    ink=hx('#173F33');paper=hx('#F6F1E7');bld=hx('#E7DFD0')
    out=ink*(1-t)+bld*t                       # buildings / text ramp
    out[lum>.86]=hx('#EFE8DB')                # land
    out[green]=hx('#D5E0C6');out[water]=hx('#B7D3CF');out[road]=hx('#FFFDF8')
    return cv2.GaussianBlur(out,(0,0),.35).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    M=cv2.imread('/home/claude/mosaic.jpg');c=M[1500:2000,1600:2400]
    up=cv2.resize(duo(c),None,fx=1.5,fy=1.5,interpolation=cv2.INTER_CUBIC)
    cv2.imwrite('/tmp/duo.jpg',up,[cv2.IMWRITE_JPEG_QUALITY,90])
