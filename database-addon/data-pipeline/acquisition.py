import hashlib
import os
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

MAX_DOWNLOAD_BYTES = 50 * 1024 * 1024


@dataclass(frozen=True)
class DownloadResult:
    path: Path
    sha256: str
    size_bytes: int


def download_official_snapshot(
    download_url: str,
    destination: Path,
    *,
    maximum_bytes: int = MAX_DOWNLOAD_BYTES,
) -> DownloadResult:
    parsed = urlparse(download_url)
    if parsed.scheme != "https" or not parsed.hostname:
        raise ValueError("Dataset downloads require an absolute HTTPS URL.")

    destination.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = destination.with_name(f".{destination.name}.download")
    digest = hashlib.sha256()
    size_bytes = 0
    request = Request(download_url, headers={"User-Agent": "MAHA-controlled-ingestion/1"})

    try:
        with urlopen(request, timeout=60) as response, temporary_path.open("wb") as output:
            while chunk := response.read(64 * 1024):
                size_bytes += len(chunk)
                if size_bytes > maximum_bytes:
                    raise ValueError("Dataset download exceeds the configured size limit.")
                digest.update(chunk)
                output.write(chunk)
        os.replace(temporary_path, destination)
    except Exception:
        temporary_path.unlink(missing_ok=True)
        raise

    return DownloadResult(
        path=destination,
        sha256=digest.hexdigest(),
        size_bytes=size_bytes,
    )
