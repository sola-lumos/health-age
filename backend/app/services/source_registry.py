import hashlib
import json
from dataclasses import dataclass
from pathlib import Path

from pydantic import TypeAdapter, ValidationError

from app.models.source import (
    ApprovalStatus,
    RuntimeStatus,
    SourceAttribution,
    SourceManifestEntry,
    SourcePublic,
    SourcesResponse,
)


@dataclass(frozen=True)
class FeatureAvailability:
    available: bool
    source_ids: list[str]
    reason: str


class SourceRegistry:
    def __init__(self, manifest_path: Path) -> None:
        self.manifest_path = manifest_path.resolve()
        self.base_directory = self.manifest_path.parent
        self.entries: list[SourceManifestEntry] = []
        self.error: str | None = None
        self._load()

    def _load(self) -> None:
        try:
            raw_manifest = json.loads(self.manifest_path.read_text(encoding="utf-8"))
            self.entries = TypeAdapter(list[SourceManifestEntry]).validate_python(raw_manifest)
        except FileNotFoundError:
            self.error = "The source registry is missing."
        except (json.JSONDecodeError, ValidationError):
            self.error = "The source registry is invalid."

    def sources_response(self) -> SourcesResponse:
        return SourcesResponse(
            sources=[
                SourceAttribution(
                    id=entry.id,
                    title=entry.title,
                    publisher=entry.publisher,
                    landingPageUrl=entry.landing_page_url,
                    downloadUrl=entry.download_url,
                    licence=entry.licence,
                )
                for entry in self.entries
                if self._runtime_status(entry) == RuntimeStatus.ENABLED
            ]
        )

    def feature_availability(self, feature: str) -> FeatureAvailability:
        dependencies = [entry for entry in self.entries if feature in entry.enabled_features]
        if not dependencies:
            return FeatureAvailability(
                available=False,
                source_ids=[],
                reason="No registered source supports this feature.",
            )

        views = [self._public_view(entry) for entry in dependencies]
        unavailable = [view for view in views if view.runtime_status != RuntimeStatus.ENABLED]
        if unavailable:
            statuses = ", ".join(sorted({view.runtime_status.value for view in unavailable}))
            return FeatureAvailability(
                available=False,
                source_ids=[entry.id for entry in dependencies],
                reason=f"Required source data is unavailable ({statuses}).",
            )

        return FeatureAvailability(
            available=True,
            source_ids=[entry.id for entry in dependencies],
            reason="All required sources are approved and checksum-verified.",
        )

    def snapshot_for(self, source_id: str) -> Path | None:
        entry = next((item for item in self.entries if item.id == source_id), None)
        if entry is None or self._runtime_status(entry) != RuntimeStatus.ENABLED:
            return None
        return self._safe_snapshot_path(entry)

    def attribution_for(self, source_id: str) -> SourceAttribution | None:
        entry = next((item for item in self.entries if item.id == source_id), None)
        if entry is None or self._runtime_status(entry) != RuntimeStatus.ENABLED:
            return None
        return SourceAttribution(
            id=entry.id,
            title=entry.title,
            publisher=entry.publisher,
            landingPageUrl=entry.landing_page_url,
            downloadUrl=entry.download_url,
            licence=entry.licence,
        )

    def _public_view(self, entry: SourceManifestEntry) -> SourcePublic:
        runtime_status = self._runtime_status(entry)
        return SourcePublic(
            **entry.model_dump(by_alias=True, mode="json"),
            runtimeStatus=runtime_status,
            availableFeatures=(
                entry.enabled_features if runtime_status == RuntimeStatus.ENABLED else []
            ),
        )

    def _runtime_status(self, entry: SourceManifestEntry) -> RuntimeStatus:
        if entry.approval_status == ApprovalStatus.PENDING_MENTOR_APPROVAL:
            return RuntimeStatus.PENDING_MENTOR_APPROVAL
        if entry.approval_status != ApprovalStatus.APPROVED:
            return RuntimeStatus.DISABLED
        if not entry.enabled_features:
            return RuntimeStatus.DISABLED
        if entry.snapshot_path is None:
            return RuntimeStatus.SNAPSHOT_MISSING
        snapshot_path = self._safe_snapshot_path(entry)
        if snapshot_path is None:
            return RuntimeStatus.INVALID_SNAPSHOT_PATH
        if not snapshot_path.is_file():
            return RuntimeStatus.SNAPSHOT_MISSING
        if entry.sha256 is None:
            return RuntimeStatus.CHECKSUM_MISSING
        actual_checksum = hashlib.sha256(snapshot_path.read_bytes()).hexdigest()
        if actual_checksum != entry.sha256:
            return RuntimeStatus.CHECKSUM_MISMATCH
        return RuntimeStatus.ENABLED

    def _safe_snapshot_path(self, entry: SourceManifestEntry) -> Path | None:
        if entry.snapshot_path is None:
            return None
        candidate = (self.base_directory / entry.snapshot_path).resolve()
        try:
            candidate.relative_to(self.base_directory)
        except ValueError:
            return None
        return candidate
