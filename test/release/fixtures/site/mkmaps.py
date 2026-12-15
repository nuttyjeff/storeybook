"""Make Google-Maps-like test images with a plot outlined in red. Scale: 4 px per metre (50 m = 200 px)."""
import math, random, json, sys
from PIL import Image, ImageDraw, ImageFont
OUT = sys.argv[1]
W, H, PX = 1600, 1100, 4.0
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)

def base():
    im = Image.new('RGB', (W, H), '#f1efe9')
    d = ImageDraw.Draw(im)
    # park and water
    d.polygon([(0, 760), (380, 700), (460, 1100), (0, 1100)], fill='#c5e8c5')
    d.polygon([(1180, 0), (1600, 0), (1600, 300), (1350, 260), (1230, 120)], fill='#aadaff')
    d.ellipse((1250, 700, 1500, 900), fill='#c5e8c5')
    # building blocks around the plot
    rnd = random.Random(3)
    for bx in range(0, W, 150):
        for by in range(0, H, 130):
            if 380 < bx < 1050 and 230 < by < 760: continue
            if rnd.random() < .55:
                w, h = rnd.randint(50, 110), rnd.randint(40, 90)
                d.rectangle((bx + 15, by + 20, bx + 15 + w, by + 20 + h), fill='#e3dfd8', outline='#d6d1c8')
    # roads: a major road (yellowish) and minor roads (white)
    d.line([(0, 200), (700, 185), (1600, 230)], fill='#fde293', width=34); d.line([(0, 200), (700, 185), (1600, 230)], fill='#f7d26a', width=2)
    d.line([(330, 0), (350, 1100)], fill='#ffffff', width=22)
    d.line([(1100, 185), (1080, 1100)], fill='#ffffff', width=22)
    d.line([(350, 820), (1080, 830)], fill='#ffffff', width=18)
    d.line([(0, 560), (340, 540)], fill='#ffffff', width=14)
    d.line([(1090, 520), (1600, 560)], fill='#ffffff', width=14)
    # labels
    d.text((760, 150), 'Depot Rd', font=F(22, True), fill='#7a6a3a')
    d.text((360, 980), 'Alpha Ave', font=F(18), fill='#5f6368')
    d.text((1095, 640), 'Telok Blangah St 31', font=F(18), fill='#5f6368')
    d.text((560, 838), 'Kampong Link', font=F(17), fill='#5f6368')
    d.text((60, 900), 'Mount Faber Park', font=F(20, True), fill='#2e7d32')
    d.text((1300, 120), 'Reservoir', font=F(20), fill='#1a73e8')
    d.text((1270, 780), 'Playground', font=F(16), fill='#2e7d32')
    # pin-like markers
    for (x, y, t) in [(200, 330, 'Bus Stop'), (1250, 400, 'Food Centre'), (180, 650, 'Clinic')]:
        d.ellipse((x - 9, y - 9, x + 9, y + 9), fill='#e8710a'); d.text((x + 14, y - 10), t, font=F(15), fill='#b06000')
    return im, d

def scalebar(d):
    x, y = W - 290, H - 60
    d.rectangle((x - 12, y - 32, x + 240, y + 18), fill='#ffffffcc')
    d.line([(x, y), (x + 200, y)], fill='#3c4043', width=3)
    d.line([(x, y - 8), (x, y)], fill='#3c4043', width=3); d.line([(x + 200, y - 8), (x + 200, y)], fill='#3c4043', width=3)
    d.text((x + 80, y - 28), '50 m', font=F(17), fill='#3c4043')

# plot polygon in metres (origin at pixel 520,320), 6 sides
plotM = [(0, 0), (118, 4), (130, 52), (104, 92), (18, 96), (-8, 44)]
toPx = lambda p: (520 + p[0] * PX, 320 + p[1] * PX)
def area(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2

# A: irregular hexagon, thick red, scale bar
im, d = base(); d.line([toPx(p) for p in plotM + [plotM[0]]], fill='#e53935', width=7, joint='curve'); scalebar(d); im.save(OUT + '/A-map-red-hexagon-scalebar.png')
# B: red rectangle, no scale bar (120 m x 80 m)
rectM = [(0, 0), (120, 0), (120, 80), (0, 80)]
im, d = base(); d.line([toPx(p) for p in rectM + [rectM[0]]], fill='#ff1a1a', width=6); im.save(OUT + '/B-map-red-rectangle-noscale.png')
# C: wobbly hand-drawn outline around the hexagon, no scale bar, not quite closed
rnd = random.Random(7); pts = []
for i in range(len(plotM)):
    a, b = plotM[i], plotM[(i + 1) % len(plotM)]
    for k in range(14):
        t = k / 14; pts.append((a[0] + (b[0] - a[0]) * t + rnd.uniform(-2.2, 2.2), a[1] + (b[1] - a[1]) * t + rnd.uniform(-2.2, 2.2)))
pts.append((plotM[0][0] + 6, plotM[0][1] + 3))
im, d = base(); d.line([toPx(p) for p in pts], fill='#d50000', width=5, joint='curve'); im.save(OUT + '/C-map-red-handdrawn-noscale.png')
json.dump({'px_per_m': PX, 'plot_hexagon_m': plotM, 'hexagon_area_m2': area(plotM), 'hexagon_bbox_m': [138, 96], 'rect_m': [120, 80], 'rect_area_m2': 9600}, open(OUT + '/truth.json', 'w'), indent=1)
print(area(plotM))
