"""제미나이 흰 배경 시트 → 투명 PNG 조각 (위→아래, 왼→오 순서).
python3 tools/cut_sheet.py <sheet> <out_prefix> name1 name2 ... [--rows 3] [--h 360]
흰 배경은 가장자리에서 이어진 흰색만 지워서, 그림 안의 흰 부분(눈·하이라이트)은 남긴다."""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage

args = sys.argv[1:]
def opt(k, d):
    if k in args:
        i = args.index(k); v = args[i + 1]; del args[i:i + 2]; return type(d)(v)
    return d
rows, maxh = opt('--rows', 3), opt('--h', 360)
src, prefix, names = args[0], args[1], args[2:]
img = Image.open(src).convert('RGB')
a = np.array(img).astype(int)
H, W = a.shape[:2]
white = (a.min(axis=2) > 232) & ((a.max(axis=2) - a.min(axis=2)) < 18)
# 테두리와 이어진 흰 영역 = 배경
lab_w, _ = ndimage.label(white)
edge = set(np.unique(np.concatenate([lab_w[0], lab_w[-1], lab_w[:, 0], lab_w[:, -1]]))) - {0}
bg = np.isin(lab_w, list(edge))
fg = ~bg
fg = ndimage.binary_opening(fg, iterations=2)
grp = ndimage.binary_dilation(fg, iterations=8)
lab, n = ndimage.label(grp)
sizes = ndimage.sum(grp, lab, range(1, n + 1))
ids = [i + 1 for i in np.argsort(sizes)[::-1][:len(names)]]
cents = {i: ndimage.center_of_mass(grp, lab, i) for i in ids}
ids.sort(key=lambda i: (int(cents[i][0] / (H / rows)), cents[i][1]))
# 가장자리 부드럽게
alpha_full = ndimage.gaussian_filter(fg.astype(float), 0.8)
for nm, i in zip(names, ids):
    m = lab == i
    alpha = np.where(m, alpha_full, 0)
    out = Image.fromarray(np.dstack([a.astype('uint8'), (alpha * 255).clip(0, 255).astype('uint8')]), 'RGBA')
    out = out.crop(out.getbbox())
    if out.height > maxh:
        out = out.resize((round(out.width * maxh / out.height), maxh), Image.LANCZOS)
    out.save(f'{prefix}{nm}.png', optimize=True)
    print(nm, out.size)
