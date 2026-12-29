"""Generate original alpine height fields and sky textures. Run from project root."""
import numpy as np
from PIL import Image,ImageDraw
rng=np.random.default_rng(819)
w,h=2400,1350
x=np.arange(w)/w
y=np.arange(h)[:,None]/h
def noise(nx,ny,H=h):
    return np.asarray(Image.fromarray(rng.normal(size=(ny,nx)).astype('f')).resize((w,H),Image.Resampling.BICUBIC))
def fb(n,m,H=h,k=7,a=.55):
    return sum(noise(n*2**i,m*2**i,H)*a**i for i in range(k))
def save(img,name):
    img.save('public/'+name+'.webp',quality=92)
cloud=fb(4,16)+.5*fb(6,65,k=5)
sky=np.zeros((h,w,3))
for i,c in enumerate([[21,81,205,255,255],[31,60,90,133,181],[48,76,75,74,93]]):
    sky[:,:,i]=np.interp(y,[0,.18,.36,.48,.62],c)
sky+=np.clip(cloud[:,:,None]-.1,0,3)*np.array([30,14,6])*np.sin(y[:,:,None]*5)
sky+=np.minimum(cloud[:,:,None],0)*[10,7,6]
sky+=rng.normal(size=(h,w,1))*2
save(Image.fromarray(sky.clip(0,255).astype('uint8')),'sky')
img=Image.new('RGBA',(w,h))
# Render parallel ridges from back to front, shading by normals and aerial distance.
for j,(level,peaks,base,lit) in enumerate([
(.52,[.12,.06,.09,.13,.07,.03,.088,.03,.025,.08,.15],[186,88,69],[255,172,103]),
(.58,[.08,.18,.07,.085,.17,.10,.05,.025,.014,.14,.12],[114,58,63],[250,130,77]),
(.635,[.23,.16,.25,.12,.08,.035,.065,.012,0,.095,.22],[61,43,54],[202,94,63]),
(.67,[.18,.21,.19,.14,.10,.073,.04,0,0,.05,.12],[35,33,44],[101,58,55])]):
    H=420
    z=np.linspace(-1,1,H)[:,None]
    amplitude=np.interp(x,np.arange(11)/10,peaks)
    f=fb(12,4,H,7,.53)
    field=amplitude*(1-abs(z)*1.15+f*.17-abs(fb(21,5,H,6,.55))*.16)
    top=((level-field+.143*np.maximum(0,z-.38)**1.3*4)*h).astype(int)
    dz,dx=np.gradient(field*h)
    sunlight=np.clip((dx*np.sign(x-.76)+.23+dz*.12)/np.sqrt(dx*dx+dz*dz+1),0,1)**2
    layer=np.zeros((h,w,4),dtype='uint8')
    xx=np.arange(w)
    for k in range(H-1):
        rows=top[k]
        color=np.array(base)+sunlight[k,:,None]*(np.array(lit)-base)
        glow=np.exp(-((x-.76)**2*24+(rows/h-.445)**2*22))*(.93-j*.15)
        color=color*(1-glow[:,None])+np.array([255,154,77])*glow[:,None]
        color+=np.clip((rows/h-level+.06)*6,0,1)[:,None]*[39,23,16]
        for d in range(max(1,min(26,(top[k+1]-rows).max()+1))):
            mask=(rows+d<=top[k+1])&(rows+d<h)
            layer[rows[mask]+d,xx[mask],:3]=color[mask].clip(0,255)
            layer[rows[mask]+d,xx[mask],3]=255
    # close isolated gaps beneath the skyline
    start=layer[:,:,3].argmax(0)
    ok=(y*h>=start)&(start>0)&(y<.69)
    layer[ok&(layer[:,:,3]==0)]=[*base,255]

    img.alpha_composite(Image.fromarray(layer))
save(img,'peaks')
# Lake, broken copper glints, conifer-covered headlands
ripples=fb(80,640,k=3)
lake=np.zeros((h,w,4),dtype='uint8')
g=np.exp(-np.abs(x-.76)*(12+ripples*2))*np.clip(1-(y-.67)*3,0,1)
lake[:,:,:3]=((1-g[:,:,None])*[37,35,47]+g[:,:,None]*[252,117,54]+ripples[:,:,None]*[11,7,4]+np.clip((g+ripples*.18-.8)*5,0,1)[:,:,None]*[119,122,94]).clip(0,255)
lake[int(.665*h):,:,3]=255
img=Image.fromarray(lake)
draw=ImageDraw.Draw(img)
for j in range(4):
    path=np.interp(x,[0,.2,.45,.59,.72,.79,.87,1],[
    [.52,.57,.61,.65,.68,.69,.635,.53],
    [.55,.66,.69,.73,.76,.77,.7,.63],
    [.65,.72,.78,.81,.86,.85,.81,.69],
    [.72,.78,.85,.94,.98,.96,.91,.75]][j])+fb(14,1,1)[0]*.013
    floor=[.694,.75,.834,1.1][j]
    color=[(35,32,41),(24,24,32),(16,18,25),(8,11,16)][j]
    for i in range(w):
        if j<3 and (.715-j*.038<x[i]<.81+j*.027): continue
        a=int(path[i]*h)
        if j<3:
            dist=max(.715-j*.038-x[i],x[i]-(.81+j*.027))
            a=int(floor*h-(floor*h-a)*min(1,dist*14))
        if a>=floor*h:continue
        draw.line((i,a,i,int(floor*h)),color)
        if rng.random()<.28:
            height=int((5+j*j*8)*rng.uniform(.15,1.4))
            if j<3: height=int(height*min(1,dist*30))
            for t in range(height):
                b=int(t*rng.uniform(.035,.19))
                draw.line((i-b,a-height+t,i+b,a-height+t),color)
save(img,'lake')
