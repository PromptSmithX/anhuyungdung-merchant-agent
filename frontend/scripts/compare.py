"""Ghép ảnh so sánh: vùng crop từ screenshot gốc (trái) cạnh ảnh build (phải), cùng tỉ lệ @2x.

Dùng:
  python -I scripts/compare.py --ref ../screenshot/home/<file>.jpg --box x1,y1,x2,y2 \
      --build docs/shots/T4/home.png [--build-box x1,y1,x2,y2] --out docs/shots/T4/compare_home.png
--ref có thể là đường dẫn file hoặc "<thư mục>:<chỉ số>" (vd "home:0" = ảnh thứ nhất theo tên trong screenshot/home).
Toạ độ tính theo pixel ảnh gốc 828px (= 414pt @2x). Ảnh build từ scripts/shot.mjs cũng là 828px nên đặt cạnh nhau là cùng tỉ lệ.
"""
import argparse
import glob
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.environ.get('SHOTS_DIR') or os.path.normpath(os.path.join(HERE, '..', '..', 'screenshot'))
if not os.path.isdir(SHOTS):  # worktree không có screenshot/ (gitignore) -> dùng bản gốc
    SHOTS = r'D:\momo_contest_tech\screenshot'


def load_ref(spec):
    if ':' in spec and not os.path.exists(spec) and len(spec.split(':')[0]) > 1:
        folder, idx = spec.split(':')
        files = sorted(glob.glob(os.path.join(SHOTS, folder, '*.jpg')))
        return Image.open(files[int(idx)]).convert('RGB')
    return Image.open(spec).convert('RGB')


def box(s):
    return tuple(int(v) for v in s.split(',')) if s else None


p = argparse.ArgumentParser()
p.add_argument('--ref', required=True)
p.add_argument('--box')
p.add_argument('--build', required=True)
p.add_argument('--build-box')
p.add_argument('--out', required=True)
a = p.parse_args()

ref = load_ref(a.ref)
if a.box:
    ref = ref.crop(box(a.box))
build = Image.open(a.build).convert('RGB')
if a.build_box:
    build = build.crop(box(a.build_box))
elif a.box:
    build = build.crop(box(a.box))

gap, label = 24, 36
w = ref.width + build.width + gap * 3
h = max(ref.height, build.height) + label + gap
canvas = Image.new('RGB', (w, h), (246, 246, 248))
d = ImageDraw.Draw(canvas)
d.text((gap, 10), 'GOC (MoMo)', fill=(80, 80, 80))
d.text((ref.width + gap * 2, 10), 'BUILD', fill=(200, 30, 120))
canvas.paste(ref, (gap, label))
canvas.paste(build, (ref.width + gap * 2, label))
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
canvas.save(a.out)
print('saved', a.out)
