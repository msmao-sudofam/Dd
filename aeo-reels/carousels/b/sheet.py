# python3 carousels/b/sheet.py <id> [cols] [width]   tiles the slides into one contact sheet for checking (written to the path in SHEET_DIR)
import sys, os, glob
from PIL import Image
i=sys.argv[1]; cols=int(sys.argv[2]) if len(sys.argv)>2 else 5; w=int(sys.argv[3]) if len(sys.argv)>3 else 400
here=os.path.dirname(os.path.abspath(__file__)); fs=sorted(glob.glob(os.path.join(here,'..','out',i,'*.png'))); h=w*1350//1080; g=int(os.environ.get('GAP','10'))
rows=-(-len(fs)//cols); im=Image.new('RGB',(cols*w+(cols+1)*g,rows*h+(rows+1)*g),(120,120,120))
for k,f in enumerate(fs): im.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),(g+(k%cols)*(w+g),g+(k//cols)*(h+g)))
o=os.path.join(os.environ.get('SHEET_DIR','.'),f'sheet-{i}.png'); im.save(o); print(o,im.size)
