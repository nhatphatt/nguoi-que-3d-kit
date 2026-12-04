"""Tải tài nguyên CC0 từ Poly Haven (polyhaven.com, giấy phép CC0 - dùng thương mại được, không cần ghi nguồn)
vào proto2/assets/ph/{models,hdri,tex}.  Chạy: python proto2/get_assets.py   (bỏ qua file đã có)"""
import json, sys, urllib.request
from pathlib import Path
OUT = Path(__file__).parent / 'assets' / 'ph'
UA = {'User-Agent': 'asset-fetch/1.0'}
MODELS = {'modular_wooden_pier': '2k', 'wooden_barrels_01': '1k', 'wooden_crate_01': '1k', 'wooden_crate_02': '1k', 'wicker_basket_01': '1k', 'wooden_bucket_01': '1k',
          'wooden_lantern_01': '1k', 'fishermans_hat': '1k', 'coast_rocks_01': '1k', 'coast_rocks_03': '1k', 'coastal_cliff_01': '2k', 'coast_land_rocks_02': '1k',
          'sand_rocks_small_01': '1k', 'rock_moss_set_01': '1k', 'wooden_stool_01': '1k', 'wooden_ladder': '1k'}
HDRIS = ['kloofendal_48d_partly_cloudy_puresky', 'kloofendal_overcast_puresky', 'qwantani_sunset_puresky', 'qwantani_night_puresky', 'overcast_soil_puresky', 'kloofendal_misty_morning_puresky']
TEX = {'weathered_planks': '1k', 'thatch_roof_angled': '1k', 'coast_sand_01': '2k', 'palm_tree_bark': '1k', 'blue_painted_planks': '1k', 'weathered_brown_planks': '1k',
       'brown_planks_09': '1k', 'rock_wall_08': '1k', 'coast_sand_rocks_02': '2k', 'distressed_painted_planks': '1k'}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120).read()
def save(url, dst):
    if dst.exists() and dst.stat().st_size > 0: return 0
    dst.parent.mkdir(parents=True, exist_ok=True); b = get(url); dst.write_bytes(b); return len(b)
def files(a): return json.loads(get(f'https://api.polyhaven.com/files/{a}'))

total = 0
for a, res in MODELS.items():
    try:
        g = files(a)['gltf'][res]['gltf']; d = OUT / 'models' / a
        n = save(g['url'], d / f'{a}.gltf')
        for rel, f in g['include'].items(): n += save(f['url'], d / rel)
        total += n; print('model', a, res, round(n / 1e6, 1), 'MB', flush=True)
    except Exception as e: print('LOI model', a, e, flush=True)
for a in HDRIS:
    try:
        f = files(a); n = save(f['hdri']['1k']['hdr']['url'], OUT / 'hdri' / f'{a}_1k.hdr') + save(f['tonemapped']['url'], OUT / 'hdri' / f'{a}.jpg')
        total += n; print('hdri', a, round(n / 1e6, 1), 'MB', flush=True)
    except Exception as e: print('LOI hdri', a, e, flush=True)
for a, res in TEX.items():
    try:
        f = files(a); n = 0
        for key, short in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough')):
            if key in f: n += save(f[key][res]['jpg']['url'], OUT / 'tex' / f'{a}_{short}.jpg')
        total += n; print('tex', a, res, round(n / 1e6, 1), 'MB', flush=True)
    except Exception as e: print('LOI tex', a, e, flush=True)
print('tong', round(total / 1e6, 1), 'MB')
