"""Baked linear light (.npy) -> tone-mapped, lightly denoised webp. args: folder, public/assets/models"""
import sys, numpy as np, cv2
src, out = sys.argv[1:]
def tone(a, exposure):
    a = 1.03 * (1 - np.exp(-a * exposure)) # soft shoulder, open shadows
    return np.clip(np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-6, None) ** (1 / 2.4) - .055), 0, 1)
for n in ('shell', 'furniture'):
    a = np.load(f'{src}/cafe_{n}.npy').astype('f4'); print(n, a.shape, 'p50/p95/p99', np.percentile(a, [50, 95, 99]).round(3))
    im = (tone(np.nan_to_num(a), 1.25) * 255).astype('u1')[..., ::-1].copy()
    im = cv2.bilateralFilter(cv2.medianBlur(im, 3), 7, 16, 3)
    cv2.imwrite(f'{out}/cafe-{n}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 82])
cv2.imwrite(f'{out}/cafe-reflection.webp', cv2.imread(f'{src}/cafe_env.png'), [cv2.IMWRITE_WEBP_QUALITY, 82])
