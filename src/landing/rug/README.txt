The rug under the book's table (owner, 13 Dec 2026).

rug-albedo.webp  1024 x 1024, the pile's colour, seamless (tiles both ways)
rug-normal.webp  1024 x 1024, its normal map (x right, y down the image, z up), from the colour's lightness: light = high pile

Made from rug-gen-b.webp, an image generated for StoreyBook with an Apache-2.0 licensed model (no third-party photo is used or
shipped): its light fall-off divided out, made seamless with edge-blended half-offset copies (variance kept), graded to a warm sand with
ivory speckle, and the height taken from its lightness. build.js copies both into deploy/rug/ with hashed names.

make-rug.py does all of it: python3 make-rug.py rug-gen-b.webp src/landing/rug  (the source image is kept outside the repository).
