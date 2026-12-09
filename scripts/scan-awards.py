"""Сканер наградных материалов для портфолио (см. portfolio/METHODOLOGY.md).

Ищет изображения и PDF по ключевым словам диплом/грамота/сертификат и т.п.
на дисках E: и C:, копирует найденное в portfolio/достижения/, пишет отчёты
в tmp/ (каталог в .gitignore).
"""
import os
import shutil
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DEST = REPO / 'portfolio' / '\u0434\u043e\u0441\u0442\u0438\u0436\u0435\u043d\u0438\u044f'
REPORT_DIR = REPO / 'tmp'
SKIP_DIRS = {
    'windows', 'program files', 'program files (x86)', 'programdata', 'appdata',
    'node_modules', '.git', 'bin', 'obj', 'tmp', 'temp', '$recycle.bin', 'perflogs',
    'playwright', 'test-results', 'public', '.cache', '.eleventy-cache', 'dev',
    'proc', 'sys', 'prefect', 'dist',
}
EXTS = {'.pdf', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tif', '.tiff', '.heic', '.svg'}

Cyr = {
    'diploma': '\u0434\u0438\u043f\u043b\u043e\u043c',
    'gramota': '\u0433\u0440\u0430\u043c\u043e\u0442\u0430',
    'certificate': '\u0441\u0435\u0440\u0442\u0438\u0444\u0438\u043a\u0430\u0442',
    'medal': '\u043c\u0435\u0434\u0430\u043c\u0430\u043b\u044c',
    'nagrada': '\u043d\u0430\u0433\u0440\u043e\u0434\u0430',
    'premiya': '\u043f\u0440\u0435\u043c\u0438\u044f',
    'blagodar': '\u0431\u043b\u0430\u0433\u043e\u0434\u0430\u0440',
    'pozdrav': '\u043f\u043e\u0437\u0434\u0440\u0430\u0441\u043e\u0432',
}
KEYS = [
    'diploma', 'dippo', 'degree', 'award', 'medal', 'prize', 'kudos', 'honor',
    'recognition', 'gratitud', 'thank', 'congrat', 'certificat', 'certificate',
    'graduat', 'attest', 'diplom',
]
for k, v in Cyr.items():
    KEYS.append(k)
    KEYS.append(v)

def is_doc(path: Path) -> bool:
    n = path.name.lower()
    if any(k in n for k in KEYS):
        return True
    p = str(path).lower()
    return any(k in p for k in KEYS)

def scan(root: Path):
    found = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d.lower() not in SKIP_DIRS]
        d = Path(dirpath)
        for fn in filenames:
            f = d / fn
            if f.suffix.lower() not in EXTS:
                continue
            if not is_doc(f):
                continue
            found.append(f)
    return found


all_files = []
for drv in ('E:', 'C:'):
    root = Path(drv + '\\')
    if not root.is_dir():
        continue
    all_files.extend(scan(root))

all_files = sorted(set(all_files))
report = []
for f in all_files:
    report.append(str(f))

REPORT_DIR.mkdir(parents=True, exist_ok=True)
Path(REPORT_DIR / 'bardakov_docs_scan.txt').write_text('\n'.join(report), encoding='utf-8')

DEST.mkdir(parents=True, exist_ok=True)
copied = []
for f in all_files:
    dst = DEST / f.name
    if f.resolve() == dst.resolve():
        continue
    try:
        shutil.copy2(f, dst)
        copied.append((str(f), str(dst)))
    except Exception as e:
        copied.append((str(f), 'FAIL: ' + str(e)))

Path(REPORT_DIR / 'bardakov_docs_copied.txt').write_text(
    '\n'.join(f'{s} -> {d}' for s, d in copied), encoding='utf-8')
print('FOUND', len(all_files))
for f in all_files:
    print(str(f))
print('COPIED', len(copied))
