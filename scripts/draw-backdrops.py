"""Draws the case backdrops into public/backdrops. Run: python3 scripts/draw-backdrops.py
Every tile is 600 by 262 and repeats sideways. Shapes are our own, built from studded blocks."""
import random, pathlib

OUT = pathlib.Path(__file__).parent.parent / "public" / "backdrops"
W, H = 600, 262


def grad(a, b, name="sky"):
    return f'<linearGradient id="{name}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'


def block(x, y, w, h, fill, studs=True, step=14):
    s = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>'
    if studs:
        n = max(1, int(w // step))
        gap = w / n
        for i in range(n):
            s += f'<rect x="{x + gap * i + gap * .2:.1f}" y="{y - 4}" width="{gap * .6:.1f}" height="4" fill="{fill}"/>'
    return s


def skyline(r, widths, low, high, fill, windows, lit):
    s, x = "", 0
    for w in widths:
        h = r.randint(low, high)
        y = H - h
        s += block(x, y, w, h, fill)
        for wy in range(y + 12, H - 10, 18):
            for wx in range(x + 9, x + w - 12, 15):
                if r.random() < windows:
                    s += f'<rect x="{wx}" y="{wy}" width="7" height="9" rx="1" fill="{r.choice(lit)}"/>'
        x += w
    return s


def stars(r, n, color="#fff", top=170):
    return "".join(
        f'<circle cx="{r.randint(4, W - 4)}" cy="{r.randint(4, top)}" r="{r.choice([.8, 1.1, 1.6])}" fill="{color}" opacity="{r.choice([.5, .8, 1])}"/>'
        for _ in range(n)
    )


def cloud(x, y, fill, k=1.0):
    return "".join(block(x + dx * k, y + dy * k, w * k, 13 * k, fill, step=14 * k) for dx, dy, w in [(14, 0, 42), (0, 13, 84)])


def city(night):
    r = random.Random(5)
    if night:
        sky, far, near, lit = ("#2a3468", "#5a5f9e"), "#3a4580", "#2a3364", ["#ffd98a", "#ffc46b", "#4a5594"]
        extra = stars(r, 40) + '<circle cx="470" cy="52" r="20" fill="#fdf0c4"/>'
    else:
        sky, far, near, lit = ("#bfe0fb", "#fdf1dc"), "#cfdcf0", "#b4c8e6", ["#e4eefb", "#fbe7b4", "#a3bbdf"]
        extra = '<circle cx="470" cy="56" r="24" fill="#ffe7a3"/>' + cloud(90, 40, "#fff") + cloud(300, 74, "#fff", .7)
    return sky, extra + skyline(r, [70, 50, 80, 60, 90, 50, 70, 60, 70], 90, 165, far, .45, lit[1:]) + skyline(r, [90, 60, 100, 70, 80, 110, 90], 40, 105, near, .6, lit)


def midnight(night):
    r = random.Random(8)
    sky = ("#1d2450", "#4b4f8f") if night else ("#33407c", "#8a86bd")
    far, near = ("#2c3569", "#1b2248") if night else ("#4b578f", "#333e73")
    s = stars(r, 46) + '<circle cx="140" cy="62" r="34" fill="#f6ecc8"/><circle cx="128" cy="54" r="6" fill="#e6d9ab"/><circle cx="150" cy="74" r="8" fill="#e6d9ab"/>'
    s += skyline(r, [60, 40, 70, 50, 80, 60, 50, 70, 60, 60], 90, 170, far, .25, ["#ffd98a", "#8f9ad0"])
    for x, h in [(40, 150), (250, 175), (430, 140)]:  # stepped towers with a spire
        s += block(x, H - h + 40, 54, h, near) + block(x + 10, H - h + 20, 34, 24, near) + f'<path d="M{x + 18} {H - h + 18}h18l-9-34z" fill="{near}"/>'
        for wy in range(H - h + 56, H - 14, 20):
            s += f'<rect x="{x + 14}" y="{wy}" width="7" height="10" fill="#ffd98a"/><rect x="{x + 33}" y="{wy}" width="7" height="10" fill="#ffc46b"/>'
    return sky, s + skyline(r, [100, 80, 120, 70, 110, 120], 22, 60, near, .5, ["#ffd98a", "#4a5594"])


def castle(night):
    r = random.Random(3)
    sky = ("#2b2a5e", "#76609f") if night else ("#cfc7f3", "#fbe3d6")
    hill, wall, dark, flag, lit = ("#3d3f74", "#5b5690", "#474479", "#d9776f", "#ffd98a") if night else ("#bcc9e6", "#b9aede", "#a599d1", "#ef8f86", "#fbe9b7")
    s = (stars(r, 40) + '<circle cx="90" cy="50" r="18" fill="#fdf0c4"/>') if night else cloud(60, 46, "#fff", .8) + cloud(480, 34, "#fff", .7)
    s += f'<path d="M0 200Q90 130 190 190T400 180T600 200V262H0z" fill="{hill}"/>'
    for x, w, h in [(190, 40, 120), (240, 56, 160), (306, 40, 128), (360, 46, 150)]:
        y = H - h
        s += block(x, y, w, h, wall if x != 240 else dark)
        s += f'<path d="M{x - 5} {y - 3}h{w + 10}L{x + w / 2} {y - 44}z" fill="{dark if x != 240 else wall}"/><path d="M{x + w / 2} {y - 44}v-16l14 5-14 5" fill="{flag}"/>'
        for wy in range(y + 18, H - 40, 30):
            s += f'<path d="M{x + w / 2 - 5} {wy + 13}v-8a5 5 0 0 1 10 0v8z" fill="{lit}"/>'
    s += block(150, H - 56, 300, 56, wall, step=24) + f'<path d="M282 262v-26a18 18 0 0 1 36 0v26z" fill="{lit}"/>'
    return sky, s


def space(night):
    r = random.Random(11)
    sky = ("#141a40", "#3a3a78") if night else ("#2b3677", "#6d69ad")
    ground, crater = ("#4c4b84", "#3c3b70") if night else ("#8c8ac0", "#7674ad")
    s = stars(r, 80, top=200)
    s += '<ellipse cx="440" cy="78" rx="66" ry="13" fill="none" stroke="#f8d9a0" stroke-width="6"/><circle cx="440" cy="78" r="36" fill="#ef9f8a"/><path d="M405 86a36 36 0 0 0 70 0q-35 14-70 0z" fill="#dc8574"/><path d="M376 82q64 24 128 0" fill="none" stroke="#f8d9a0" stroke-width="6"/>'
    s += '<circle cx="120" cy="54" r="17" fill="#93cda0"/><circle cx="114" cy="50" r="4" fill="#79b888"/>'
    s += f'<path d="M0 214Q80 196 160 212T330 206T480 214T600 214V262H0z" fill="{ground}"/>'
    for x, y, a in [(90, 236, 26), (260, 232, 18), (400, 242, 30), (530, 232, 16)]:
        s += f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{a / 4}" fill="{crater}"/>'
    return sky, s


def forest(night):
    r = random.Random(21)
    sky = ("#1f3358", "#4a6f86") if night else ("#cdebf5", "#f4f6d9")
    far, a, b, trunk = ("#35586a", "#2f5a55", "#264a48", "#4a4660") if night else ("#c3e0c8", "#a6d2ae", "#8fc49b", "#c9a98a")
    s = (stars(r, 36) + '<circle cx="500" cy="46" r="18" fill="#fdf0c4"/>') if night else cloud(420, 40, "#fff", .9) + cloud(120, 60, "#fff", .6)
    s += f'<path d="M0 170Q100 110 220 160T420 150T600 170V262H0z" fill="{far}"/>'
    for x, k in [(20, 1), (120, 1.25), (235, .9), (330, 1.35), (450, 1), (530, 1.1)]:
        y = H - 26
        s += f'<rect x="{x + 24 * k}" y="{y - 30 * k}" width="{10 * k}" height="{40 * k}" fill="{trunk}"/>'
        for i, w in enumerate([58, 44, 28]):
            s += block(x + (58 - w) / 2 * k, y - (50 + i * 24) * k, w * k, 24 * k, a if (i + int(x)) % 2 else b)
    return sky, s + f'<path d="M0 238Q150 226 300 238T600 238V262H0z" fill="{b}"/>'


def desert(night):
    r = random.Random(17)
    sky = ("#2a2b5c", "#8a6a94") if night else ("#fde3c0", "#fdf3df")
    far, mid, near, green = ("#6b5a8c", "#7d6688", "#5c4c78", "#4d7a72") if night else ("#f3cfa6", "#f6d9ae", "#eec492", "#a9cf9f")
    s = (stars(r, 40) + '<circle cx="300" cy="50" r="18" fill="#fdf0c4"/>') if night else '<circle cx="300" cy="66" r="30" fill="#ffd98a"/>'
    for x, w, h in [(40, 90, 110), (180, 60, 84), (430, 120, 124)]:
        s += block(x, H - h, w, h, far) + block(x - 12, H - h + 40, w + 24, h, far)
    s += f'<path d="M0 206Q140 170 300 204T600 206V262H0z" fill="{mid}"/><path d="M0 236Q160 212 330 236T600 236V262H0z" fill="{near}"/>'
    for x, y in [(150, 178), (390, 184), (560, 190)]:
        s += f'<path d="M{x} {y}h12v52h-12zM{x - 16} {y + 14}h9v12h10v9h-19zM{x + 28} {y + 8}h-9v14h-10v9h19z" fill="{green}"/>'
    return sky, s


OUT.mkdir(exist_ok=True)
for draw in (city, midnight, castle, space, forest, desert):
    for night in (False, True):
        (top, bottom), body = draw(night)
        (OUT / f"{draw.__name__}{'-night' if night else ''}.svg").write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{grad(top, bottom)}</defs><rect width="{W}" height="{H}" fill="url(#sky)"/>{body}</svg>\n'
        )
r = random.Random(2)
clouds = "".join(cloud(x, y, "#fff", k) for x, y, k in [(60, 150, 1.1), (430, 46, .8), (820, 190, 1), (1180, 90, 1.2)])
(OUT / "clouds.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 320" width="1400" height="320" opacity=".55">{clouds}</svg>\n')
W = 1400
(OUT / "stars.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 900" width="1400" height="900" opacity=".45">{stars(r, 90, "#dfe6ff", 890)}</svg>\n')
