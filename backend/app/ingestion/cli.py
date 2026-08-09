import argparse
from pathlib import Path

from app.database import create_database_resources, database_url_from_environment
from app.ingestion.pipeline import ingest_registered_mortality_snapshot

DEFAULT_MANIFEST = Path(__file__).resolve().parents[2] / "datasets" / "sources.json"


def main() -> None:
    parser = argparse.ArgumentParser(description="Load a governed mortality snapshot.")
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST)
    arguments = parser.parse_args()

    resources = create_database_resources(database_url_from_environment())
    try:
        outcome = ingest_registered_mortality_snapshot(
            resources.session_factory,
            arguments.manifest,
        )
        print(
            "ingestion_run_id="
            f"{outcome.ingestion_run_id} dataset_version_id={outcome.dataset_version_id} "
            f"rows_loaded={outcome.rows_loaded} idempotent={outcome.idempotent}"
        )
    finally:
        resources.engine.dispose()


if __name__ == "__main__":
    main()
