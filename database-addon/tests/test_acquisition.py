import hashlib
from io import BytesIO

import pytest

from app.ingestion import acquisition


def test_download_requires_an_absolute_https_url(tmp_path) -> None:
    with pytest.raises(ValueError, match="HTTPS"):
        acquisition.download_official_snapshot(
            "http://data.example.test/snapshot.csv",
            tmp_path / "snapshot.csv",
        )


def test_download_streams_to_an_atomic_snapshot_and_returns_checksum(
    tmp_path,
    monkeypatch,
) -> None:
    content = b"date,sex,ethnicity,abs,rate\n2024-01-01,female,overall,1,2\n"
    monkeypatch.setattr(acquisition, "urlopen", lambda *_args, **_kwargs: BytesIO(content))
    destination = tmp_path / "raw" / "snapshot.csv"

    result = acquisition.download_official_snapshot(
        "https://data.example.test/snapshot.csv",
        destination,
    )

    assert destination.read_bytes() == content
    assert result.sha256 == hashlib.sha256(content).hexdigest()
    assert result.size_bytes == len(content)
    assert not destination.with_name(".snapshot.csv.download").exists()


def test_oversized_download_is_rejected_without_partial_snapshot(
    tmp_path,
    monkeypatch,
) -> None:
    monkeypatch.setattr(acquisition, "urlopen", lambda *_args, **_kwargs: BytesIO(b"12345"))
    destination = tmp_path / "snapshot.csv"

    with pytest.raises(ValueError, match="size limit"):
        acquisition.download_official_snapshot(
            "https://data.example.test/snapshot.csv",
            destination,
            maximum_bytes=4,
        )

    assert not destination.exists()
    assert not destination.with_name(".snapshot.csv.download").exists()
