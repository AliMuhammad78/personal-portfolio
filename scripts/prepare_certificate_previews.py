#!/usr/bin/env python3
"""Render first-page JPEG previews. Original PDFs are never modified.
By default, produce a private local review folder; --publish explicitly copies
reviewed previews into the project's public assets. No original PDFs copied.
"""
from pathlib import Path
import argparse
import json
import shutil
import fitz

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--source', type=Path, default=Path('/mnt/d/certificates'))
p.add_argument('--publish', action='store_true', help='copy previously rendered previews into public assets')
args = p.parse_args()
project = Path(__file__).resolve().parent.parent
manifest = json.loads((project/'scripts/certificate_manifest.json').read_text())
review = project/'private-assets'/'certificate-previews'
review.mkdir(parents=True, exist_ok=True)
if args.publish:
    target = project/'public'/'images'/'certificates'
    target.mkdir(parents=True, exist_ok=True)
    count = 0
    for record in manifest:
        name = Path(record['preview']).name
        candidate = review/name
        if candidate.is_file():
            shutil.copyfile(candidate, target/name)
            count += 1
    print(f'Published {count} reviewed previews, without copying original PDFs.')
else:
    source = args.source.resolve()
    if not source.is_dir():
        p.error(f'Certificate folder not found: {source}')
    errors = []
    count = 0
    for record in manifest:
        path = (source/record['source']).resolve()
        try:
            if not path.is_relative_to(source):
                raise ValueError('Source outside certificate directory')
            with fitz.open(path) as doc:
                page = doc[0]
                factor = min(1.8, 1350/max(page.rect.width, page.rect.height))
                pix = page.get_pixmap(matrix=fitz.Matrix(factor, factor), alpha=False)
                pix.save(review/Path(record['preview']).name, jpg_quality=86)
            count += 1
        except Exception as error:
            errors.append({'source':record['source'],'error':str(error)})
    (review.parent/'preview-report.json').write_text(json.dumps(errors,indent=2))
    print(f'Rendered {count}/{len(manifest)} certificate previews in {review}.')
    print(f'Errors: {len(errors)}. Review images and remove any sensitive previews before --publish.')
