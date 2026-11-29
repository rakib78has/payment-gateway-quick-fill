import os
import struct
import zlib

def create_png(width, height, get_pixel_func):
    """Generate PNG bytes from pixel function (r, g, b, a)."""
    raw_data = bytearray()
    for y in range(height):
        raw_data.append(0)  # filter type 0 (None)
        for x in range(width):
            r, g, b, a = get_pixel_func(x, y, width, height)
            raw_data.extend([r, g, b, a])

    compressed = zlib.compress(bytes(raw_data), 9)

    def chunk(tag, data):
        return (
            struct.pack(">I", len(data)) +
            tag +
            data +
            struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    ihdr_data = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n" +
        chunk(b"IHDR", ihdr_data) +
        chunk(b"IDAT", compressed) +
        chunk(b"IEND", b"")
    )
    return png

def pixel_func(x, y, w, h):
    # Normalized coords 0..1
    nx = x / (w - 1) if w > 1 else 0
    ny = y / (h - 1) if h > 1 else 0

    # Rounded rectangle badge
    pad = 0.05
    rad = 0.2
    # check bounds
    in_box = True
    cx = nx - 0.5
    cy = ny - 0.5
    
    # Distance to corner
    dx = max(abs(cx) - (0.5 - pad - rad), 0)
    dy = max(abs(cy) - (0.5 - pad - rad), 0)
    dist = (dx*dx + dy*dy) ** 0.5
    if dist > rad:
        return 0, 0, 0, 0  # transparent

    # Background gradient: Indigo / Blue (#2563EB to #635BFF)
    r = int(37 + (99 - 37) * nx)
    g = int(99 + (91 - 99) * ny)
    b = int(235 + (255 - 235) * nx)

    # Simple lightning bolt shape in center
    # Center is around (0.5, 0.5)
    lx = (nx - 0.5)
    ly = (ny - 0.5)
    
    # Card outline & stripe
    # Card top strip
    if -0.25 <= ly <= -0.15 and -0.35 <= lx <= 0.35:
        # Yellow card chip or magnetic stripe
        return 245, 158, 11, 255
    
    # Lightning bolt coordinates
    # Top point (0.05, -0.28), mid inner (-0.1, 0.02), mid outer (0.1, 0.02), bottom (-0.05, 0.28)
    if -0.28 <= ly <= 0.28:
        if ly < 0.02:
            # Upper segment
            target_x = 0.05 - 0.15 * ((ly + 0.28) / 0.30)
            if abs(lx - target_x) < 0.07:
                return 255, 255, 255, 255
        else:
            # Lower segment
            target_x = 0.08 - 0.13 * ((ly - 0.02) / 0.26)
            if abs(lx - target_x) < 0.07:
                return 255, 255, 255, 255

    return r, g, b, 255

os.makedirs('icons', exist_ok=True)
for size in [16, 32, 48, 128]:
    png_data = create_png(size, size, pixel_func)
    filename = f"icons/icon{size}.png"
    with open(filename, "wb") as f:
        f.write(png_data)
    print(f"Generated {filename} ({len(png_data)} bytes)")
