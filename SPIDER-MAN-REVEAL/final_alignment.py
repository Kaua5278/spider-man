"""Re-register Peter Parker over Spider-Man while keeping the suit pixel-perfect.
The source photos use different head angles. A measured rotation, scale and
soft-edged head-shaped matte reduce the mismatch without altering the suit.
Re-run this script any time the aligned portrait needs to be regenerated.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import math
import shutil
import numpy as np

root = Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\assets")
N = 1600
base = Image.open(root / "spiderman-mask.webp").convert("RGB").resize((N,N),Image.Resampling.LANCZOS)
face = Image.open(root / "peter-source.jpg").convert("RGB").resize((N,N),Image.Resampling.LANCZOS)
face = ImageEnhance.Color(face).enhance(.91)
face = ImageEnhance.Contrast(face).enhance(1.09)
face = ImageEnhance.Brightness(face).enhance(.85)
face = ImageEnhance.Sharpness(face).enhance(1.06)

# Coordinates in the 800x800 artwork: source eyes/nose to target head.
source_anchor=(408,352)
target_anchor=(442,225)  # eyes and jaw follow the same head pose as the mask
scale=.98
angle=0.0  # Peter olhando de frente, sem inclinação artificial
a=math.radians(angle)
co,si=math.cos(a),math.sin(a)
ax,ay=(2*source_anchor[0],2*source_anchor[1])
bx,by=(2*target_anchor[0],2*target_anchor[1])
A,B=co/scale,-si/scale
D,E=si/scale,co/scale
C=ax-A*bx-B*by
F=ay-D*bx-E*by
head=face.transform(
    (N,N),Image.Transform.AFFINE,(A,B,C,D,E,F),
    resample=Image.Resampling.BICUBIC,fillcolor=(5,7,10)
)

# Suppress the source teal studio background in low-light edge pixels.
arr=np.asarray(head,dtype=np.float32).copy()
r,g,b=arr[:,:,0],arr[:,:,1],arr[:,:,2]
teal=np.clip((g-r-2)/16,0,1)*np.clip((b-r-3)/13,0,1)*np.clip((78-r)/35,0,1)
arr*= (1.0-.90*teal)[:,:,None]
head=Image.fromarray(np.uint8(np.clip(arr,0,255)),"RGB")

# Match the actual outline of Spider-Man's masked head. Feather the outline
# so the same shoulders, neck and emblem remain identical in both portraits.
outline=[
    (300,-80),(550,-65),(596,30),(620,140),(624,238),(612,324),
    (584,413),(540,470),(502,509),(438,524),(389,507),(342,477),
    (300,417),(273,339),(260,248),(270,160),(284,45)
]
alpha=Image.new("L",(N,N),0)
ImageDraw.Draw(alpha).polygon([(x*2,y*2) for x,y in outline],fill=255)
alpha=alpha.filter(ImageFilter.GaussianBlur(44))
aligned=Image.composite(head,base,alpha)

output=root/"peter-reveal.webp"
backup=root/"peter-v6-backup.webp"
if output.exists() and not backup.exists():
    shutil.copy2(output,backup)
aligned.save(output,"WEBP",lossless=True,method=6)

# No changes to the suit below the neck.
suit_base=np.asarray(base.crop((0,1200,N,N)),dtype=np.int16)
suit_face=np.asarray(aligned.crop((0,1200,N,N)),dtype=np.int16)
difference=int(np.max(np.abs(suit_base-suit_face)))
print("ASSET",output.name,"BYTES",output.stat().st_size)
print("ANCHOR",source_anchor,"TO",target_anchor,"SCALE",scale,"ROTATION",angle)
print("SUIT_PIXEL_MAX_DIFFERENCE",difference)
assert difference==0,"The suit changed!"
