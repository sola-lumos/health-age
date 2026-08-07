from enum import StrEnum
from typing import Annotated

from pydantic import Field, HttpUrl

from app.models.common import StrictModel

Sha256 = Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]


class ApprovalStatus(StrEnum):
    APPROVED = "approved"
    PENDING_MENTOR_APPROVAL = "pending_mentor_approval"
    IDENTIFIED_NOT_SNAPSHOTTED = "identified_not_snapshotted"
    REJECTED = "rejected"


class RuntimeStatus(StrEnum):
    ENABLED = "enabled"
    DISABLED = "disabled"
    PENDING_MENTOR_APPROVAL = "pending_mentor_approval"
    SNAPSHOT_MISSING = "snapshot_missing"
    CHECKSUM_MISSING = "checksum_missing"
    CHECKSUM_MISMATCH = "checksum_mismatch"
    INVALID_SNAPSHOT_PATH = "invalid_snapshot_path"


class SourceManifestEntry(StrictModel):
    id: str
    title: str
    publisher: str
    landing_page_url: HttpUrl | None = Field(alias="landingPageUrl")
    download_url: HttpUrl | None = Field(alias="downloadUrl")
    licence: str
    data_as_of: str | None = Field(alias="dataAsOf")
    retrieved_at: str | None = Field(alias="retrievedAt")
    sha256: Sha256 | None
    enabled_features: list[str] = Field(alias="enabledFeatures")
    approval_status: ApprovalStatus = Field(alias="approvalStatus")
    snapshot_path: str | None = Field(alias="snapshotPath")


class SourcePublic(SourceManifestEntry):
    runtime_status: RuntimeStatus = Field(alias="runtimeStatus")
    available_features: list[str] = Field(alias="availableFeatures")


class SourceAttribution(StrictModel):
    id: str
    title: str
    publisher: str
    landing_page_url: HttpUrl | None = Field(alias="landingPageUrl")
    download_url: HttpUrl | None = Field(alias="downloadUrl")
    licence: str


class SourcesResponse(StrictModel):
    sources: list[SourceAttribution]
