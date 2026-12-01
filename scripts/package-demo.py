"""Create phone-friendly deployment ZIPs from the existing project/build.

Artifacts land in a configurable output directory (default: <repo>/artifacts)
and are never written outside the repository. Every artifact gets a unique
timestamped name unless --force is passed, and each archive is integrity
checked before the script reports success.
"""
from __future__ import annotations

import argparse
import datetime as _dt
import json
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

REPO = Path(__file__).resolve().parents[1]

EXCLUDED_DIRS = {
    'node_modules', 'dist', '.git', '.vercel', '.openai', '.wrangler',
    'test-results', 'playwright-report', '__pycache__', 'artifacts',
}


def is_excluded(relative: Path) -> bool:
    if any(part in EXCLUDED_DIRS for part in relative.parts):
        return True
    name = relative.name
    if name.startswith('.env'):
        return True
    if name.endswith(('.zip', '.tgz', '.tar.gz')):
        return True
    if relative.parts and relative.parts[0] == 'docs' and name.startswith('preview-') and name.endswith('.png'):
        return True
    return False


def destination(directory: Path, stem: str, force: bool) -> Path:
    stamp = _dt.datetime.now(_dt.timezone.utc).strftime('%Y%m%d-%H%M%S')
    path = directory / f'{stem}-{stamp}.zip'
    if path.exists() and not force:
        raise SystemExit(f'{path} already exists — pass --force or choose another --output-dir.')
    return path


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output-dir', default=str(REPO / 'artifacts'),
                        help='Where the archives are written (must stay inside the repository).')
    parser.add_argument('--force', action='store_true', help='Allow overwriting an existing artifact.')
    args = parser.parse_args()

    output = Path(args.output_dir).resolve()
    resolved_repo = REPO.resolve()
    if not output.is_relative_to(resolved_repo):
        raise SystemExit(f'--output-dir must stay inside {resolved_repo} (got {output}).')
    output.mkdir(parents=True, exist_ok=True)

    source_archive = destination(output, 'shanti-sagar-source', args.force)
    with ZipFile(source_archive, 'w', ZIP_DEFLATED) as archive:
        for file in sorted(REPO.rglob('*')):
            relative = file.relative_to(REPO)
            if file.is_file() and not is_excluded(relative):
                archive.write(file, relative.as_posix())

    dist = REPO / 'dist'
    assert (dist / 'index.html').is_file(), 'Run npm run build first'
    for asset in re.findall(r'(?:src|href)="(/\[^"]+)"'.replace('\\[', '['), (dist / 'index.html').read_text()):
        assert (dist / asset.lstrip('/')).is_file(), f'Missing production asset: {asset}'
    deploy_archive = destination(output, 'shanti-sagar-deploy', args.force)
    with ZipFile(deploy_archive, 'w', ZIP_DEFLATED) as archive:
        for file in sorted(dist.rglob('*')):
            if file.is_file():
                archive.write(file, file.relative_to(dist).as_posix())
        # Static output must NOT inherit the source project's Vite build command.
        source_config = json.loads((REPO / 'vercel.json').read_text())
        if 'headers' not in source_config:
            raise SystemExit('vercel.json has no "headers" section to mirror into the deploy archive.')
        archive.writestr('vercel.json', json.dumps({'headers': source_config['headers']}, indent=2))

    for archive_path in (source_archive, deploy_archive):
        with ZipFile(archive_path) as archive:
            assert archive.testzip() is None
            assert 'index.html' in archive.namelist()
        print(archive_path.name, archive_path.stat().st_size, 'bytes; archive integrity verified')


if __name__ == '__main__':
    main()
