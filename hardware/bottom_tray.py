"""Generate bottom_tray.stl: a new base for the MacroPad case with walls that
raise the top shell so the electronics fit underneath.

Run: python hardware/bottom_tray.py
All sizes in mm, measured from the original top shell: 78 x 65.16 mm
outside, 2 mm side walls, front/back walls that thicken upward, corner posts.
"""
import os
import struct

SHELL_X = 78.0        # shell outside length
SHELL_Y = 65.16       # shell outside width
SIDE_WALL = 2.0       # shell left/right wall thickness
END_WALL = 2.45       # shell front/back wall thickness near its bottom edge

FLOOR = 2.0           # tray floor thickness
EXTRA_HEIGHT = 16.0   # measured gap (15) + 1 mm room
WALL = 4.5            # tray wall thickness (wide enough to carry the lip)

LIP_CLEARANCE = 0.2   # gap between lip and shell inner wall, per side
LIP_THICK = 1.2
LIP_HEIGHT = 3.0
LIP_CORNER_GAP = 14.0  # no lip near corners: the shell's screw posts reach 12 mm in
# Back lip skips the two round standoffs near the USB slot (x 30..49)
BACK_LIP_SKIP = (29.0, 50.0)


def box(x0, y0, z0, x1, y1, z1):
    """12 outward-facing triangles of an axis-aligned box."""
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
         (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    faces = [(0, 2, 1), (0, 3, 2),  # bottom
             (4, 5, 6), (4, 6, 7),  # top
             (0, 1, 5), (0, 5, 4),  # front
             (2, 3, 7), (2, 7, 6),  # back
             (1, 2, 6), (1, 6, 5),  # right
             (3, 0, 4), (3, 4, 7)]  # left
    return [(v[a], v[b], v[c]) for a, b, c in faces]


def normal(a, b, c):
    ux, uy, uz = (b[i] - a[i] for i in range(3))
    vx, vy, vz = (c[i] - a[i] for i in range(3))
    n = (uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)
    length = sum(k * k for k in n) ** 0.5 or 1.0
    return tuple(k / length for k in n)


def build():
    X, Y = SHELL_X, SHELL_Y
    top = FLOOR + EXTRA_HEIGHT
    tris = []

    # Floor
    tris += box(0, 0, 0, X, Y, FLOOR)

    # Walls (front/back full length, left/right between them, no overlap)
    tris += box(0, 0, FLOOR, X, WALL, top)
    tris += box(0, Y - WALL, FLOOR, X, Y, top)
    tris += box(0, WALL, FLOOR, WALL, Y - WALL, top)
    tris += box(X - WALL, WALL, FLOOR, X, Y - WALL, top)

    # Locating lip: slides just inside the shell's walls, sits on the tray wall
    so = SIDE_WALL + LIP_CLEARANCE   # left/right lip outer face, in from the edge
    si = so + LIP_THICK
    eo = END_WALL + LIP_CLEARANCE    # front/back lip outer face
    ei = eo + LIP_THICK
    z1 = top + LIP_HEIGHT
    c = LIP_CORNER_GAP
    s0, s1 = BACK_LIP_SKIP
    tris += box(c, eo, top, X - c, ei, z1)           # front
    tris += box(c, Y - ei, top, s0, Y - eo, z1)      # back, left of standoffs
    tris += box(s1, Y - ei, top, X - c, Y - eo, z1)  # back, right of standoffs
    tris += box(so, c, top, si, Y - c, z1)           # left
    tris += box(X - si, c, top, X - so, Y - c, z1)   # right
    return tris


def write_stl(path, tris):
    with open(path, 'wb') as f:
        f.write(b'MacroPad bottom tray'.ljust(80, b' '))
        f.write(struct.pack('<I', len(tris)))
        for a, b, c in tris:
            f.write(struct.pack('<3f', *normal(a, b, c)))
            for p in (a, b, c):
                f.write(struct.pack('<3f', *p))
            f.write(b'\0\0')


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bottom_tray.stl')
    tris = build()
    write_stl(out, tris)
    print(f'Wrote {out} ({len(tris)} triangles), '
          f'{SHELL_X} x {SHELL_Y} x {FLOOR + EXTRA_HEIGHT + LIP_HEIGHT} mm')
