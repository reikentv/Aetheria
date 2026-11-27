from PIL import Image, ImageDraw, ImageFilter
import struct, io
def icon(S):
    k=4; W=S*k
    im=Image.new("RGBA",(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
    # fond dégradé violet sombre dans un carré arrondi
    bg=Image.new("RGBA",(W,W)); px=bg.load()
    for y in range(W):
        for x in range(W):
            t=(x+y)/(2*W); px[x,y]=(int(26+30*t),int(14+10*t),int(58+50*t),255)
    mask=Image.new("L",(W,W),0); ImageDraw.Draw(mask).rounded_rectangle([0,0,W-1,W-1],radius=W//5,fill=255)
    im.paste(bg,(0,0),mask)
    # halo
    g=Image.new("RGBA",(W,W),(0,0,0,0)); gd=ImageDraw.Draw(g)
    gd.ellipse([W*.18,W*.18,W*.82,W*.82],fill=(127,90,240,110)); g=g.filter(ImageFilter.GaussianBlur(W*.08))
    im=Image.alpha_composite(im,g); d=ImageDraw.Draw(im)
    # éclair doré
    pts=[(.56,.10),(.28,.54),(.46,.54),(.40,.90),(.72,.42),(.53,.42),(.64,.10)]
    d.polygon([(x*W,y*W) for x,y in pts],fill=(250,204,21,255),outline=(255,240,160,255))
    d.ellipse([W*.06,W*.06,W*.94,W*.94],outline=(127,90,240,200),width=max(2,W//40))
    return im.resize((S,S),Image.LANCZOS)
sizes=[16,32,48,64,128,256]
pngs=[]
for s in sizes:
    b=io.BytesIO(); icon(s).save(b,"PNG"); pngs.append(b.getvalue())
icon(256).save("/home/claude/aeth-go/icone.png")
# .ico
hdr=struct.pack("<HHH",0,1,len(sizes)); off=6+16*len(sizes); ent=b""; data=b""
for s,p in zip(sizes,pngs):
    ent+=struct.pack("<BBBBHHII",s%256,s%256,0,0,1,32,len(p),off+len(data)); data+=p
open("/home/claude/aeth-go/icone.ico","wb").write(hdr+ent+data)
# .syso
def align(n,a=4): return (n+a-1)//a*a
n=len(sizes)
group=struct.pack("<HHH",0,1,n)+b"".join(struct.pack("<BBBBHHIH",s%256,s%256,0,0,1,32,len(p),i+1) for i,(s,p) in enumerate(zip(sizes,pngs)))
blobs=pngs+[group]   # data entries : icônes 1..n puis groupe
root=16+2*8; sub_icon=16+n*8; sub_grp=16+8; lang=24*(n+1); dent=16*(n+1)
o_root=0; o_subi=root; o_subg=o_subi+sub_icon; o_lang=o_subg+sub_grp; o_dent=o_lang+lang; o_data=align(o_dent+dent)
offs=[];cur=o_data
for b in blobs: offs.append(cur); cur=align(cur+len(b))
total=cur
res=bytearray(total)
def dirhdr(nid): return struct.pack("<IIHHHH",0,0,0,0,0,nid)
p=0
res[p:p+16]=dirhdr(2); p+=16
res[p:p+8]=struct.pack("<II",3,0x80000000|o_subi); p+=8
res[p:p+8]=struct.pack("<II",14,0x80000000|o_subg); p+=8
p=o_subi; res[p:p+16]=dirhdr(n); p+=16
for i in range(n): res[p:p+8]=struct.pack("<II",i+1,0x80000000|(o_lang+24*i)); p+=8
p=o_subg; res[p:p+16]=dirhdr(1); p+=16
res[p:p+8]=struct.pack("<II",1,0x80000000|(o_lang+24*n)); p+=8
relocs=[]
for i in range(n+1):
    p=o_lang+24*i; res[p:p+16]=dirhdr(1); res[p+16:p+24]=struct.pack("<II",0x409,o_dent+16*i)
    q=o_dent+16*i; res[q:q+16]=struct.pack("<IIII",offs[i],len(blobs[i]),0,0); relocs.append(q)
    res[offs[i]:offs[i]+len(blobs[i])]=blobs[i]
raw_ptr=20+40
rel_ptr=raw_ptr+len(res)
relb=b"".join(struct.pack("<IIH",r,0,3) for r in relocs)
sym_ptr=rel_ptr+len(relb)
coff=struct.pack("<HHIIIHH",0x8664,1,0,sym_ptr,1+1,0,0)
sec=struct.pack("<8sIIIIIIHHI",b".rsrc",0,0,len(res),raw_ptr,rel_ptr,0,len(relocs),0,0x40000040)
sym=struct.pack("<8sIhHBB",b".rsrc",0,1,0,3,1)+struct.pack("<IHHIHBBH",len(res),len(relocs),0,0,0,0,0,0)
open("/home/claude/aeth-go/rsrc_windows_amd64.syso","wb").write(coff+sec+bytes(res)+relb+sym+struct.pack("<I",4))
print("ok",len(res),n)
