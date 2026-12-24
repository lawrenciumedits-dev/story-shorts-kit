"""How calm is the picture? Second difference in time (a glide cancels out, a flicker does not), per region, frame by frame."""
import subprocess,sys,numpy as np
f=sys.argv[1]; w,h=270,480
r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(float)
d=abs(r[2:]-2*r[1:-1]+r[:-2])
for n,(a,b) in {'sky/roofs':(0,130),'figures':(150,340),'ground':(385,480)}.items():
    m=d[:,a:b].mean((1,2)); k=np.argsort(m)[-4:][::-1]; print(f'{n:10} mean {m.mean():.2f} p95 {np.percentile(m,95):.2f} worst',[(int(i)+1,round(float(m[i]),2)) for i in k])
s=abs(np.diff(r,axis=0)).mean((1,2)); print('frames',len(r),'identical neighbours',int((s<.05).sum()),'min change',round(float(s.min()),2),'max',round(float(s.max()),2),'at',int(s.argmax()))
# torn or broken pictures: a frame that differs a lot from BOTH neighbours while the neighbours agree
bad=[i for i in range(1,len(r)-1) if min(s[i-1],s[i])>1.8*abs(r[i+1]-r[i-1]).mean()]
print('broken frames',bad or 'none')
