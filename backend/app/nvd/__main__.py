"""
GateRail NVD CLI Tool
CLI Entrypoint for downloading, indexing, querying, and reporting NVD CVE metrics.

Usage:
    python -m app.nvd load 2021 [2022...]     # Download and index specified year feed(s)
    python -m app.nvd load recent              # Download and index last 8 days of CVEs
    python -m app.nvd lookup CVE-2021-44228    # Query details for a specific CVE
    python -m app.nvd stats                    # Display database metrics and severity breakdown
"""

import sys
from typing import List

from .loader import download_feed, parse_feed_archive, resolve_feed_name, validate_cve_id
from .repository import get_cve, get_stats, save_cves


def cli_load(feeds: List[str]) -> None:
    """Download and ingest one or more NVD feeds."""
    if not feeds:
        print("Error: Specify at least one feed (e.g. 'load 2021' or 'load recent').", file=sys.stderr)
        sys.exit(1)

    for feed_arg in feeds:
        try:
            feed_name = resolve_feed_name(feed_arg)
        except ValueError as e:
            print(f"Error: {e}", file=sys.stderr)
            sys.exit(1)

        print(f"[*] Processing feed '{feed_name}'...")
        try:
            archive_path = download_feed(feed_name)
        except (FileNotFoundError, ConnectionError, RuntimeError) as e:
            print(f"Download Error: {e}", file=sys.stderr)
            sys.exit(1)

        try:
            rows = parse_feed_archive(archive_path)
            count = save_cves(rows)
            print(f"[+] Successfully indexed {count:,} CVEs from {archive_path.name}")
        except (ValueError, FileNotFoundError) as e:
            print(f"Ingestion Error: {e}", file=sys.stderr)
            sys.exit(1)


def cli_lookup(cve_id: str) -> None:
    """Look up and print details for a CVE."""
    try:
        clean_id = validate_cve_id(cve_id)
    except ValueError as e:
        print(f"Validation Error: {e}", file=sys.stderr)
        sys.exit(1)

    record = get_cve(clean_id)
    if not record:
        parts = clean_id.split("-")
        year_hint = parts[1] if len(parts) > 1 else "YEAR"
        print(
            f"[-] {clean_id} not found in database.\n"
            f"    Load the corresponding year feed first: python -m app.nvd load {year_hint}",
            file=sys.stderr,
        )
        sys.exit(1)

    print(f"{'id':16} {record.id}")
    print(f"{'published':16} {record.published or ''}")
    print(f"{'last_modified':16} {record.lastModified or ''}")
    print(f"{'status':16} {record.status or ''}")
    print(f"{'description':16} {record.description or ''}")
    print(f"{'cvss_score':16} {record.cvss.score}")
    print(f"{'cvss_severity':16} {record.cvss.severity or ''}")
    print(f"{'cvss_vector':16} {record.cvss.vector or ''}")
    print(f"{'cvss_version':16} {record.cvss.version or ''}")
    print(f"{'cwe':16} {', '.join(record.cwe)}")
    print(f"{'references':16} {record.referenceCount}")
    print(f"{'known_exploited':16} {1 if record.knownExploited.flag else 0}")
    print(f"{'exploited_added':16} {record.knownExploited.added or ''}")
    print(f"{'exploited_name':16} {record.knownExploited.name or ''}")


def cli_stats() -> None:
    """Display statistics for the indexed CVE database."""
    stats = get_stats()
    print(f"Total CVEs: {stats.totalCount:,}")
    print("Severity Breakdown:")
    for sev, count in stats.severityBreakdown.items():
        print(f"  {sev:10} {count:,}")
    print(f"Known Exploited (CISA KEV): {stats.knownExploitedCount:,}")


def main() -> None:
    """Main CLI dispatch."""
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(0)

    cmd = sys.argv[1].lower()
    args = sys.argv[2:]

    if cmd == "load":
        cli_load(args)
    elif cmd == "lookup":
        if not args:
            print("Error: Specify a CVE ID (e.g. 'lookup CVE-2021-44228').", file=sys.stderr)
            sys.exit(1)
        cli_lookup(args[0])
    elif cmd == "stats":
        cli_stats()
    else:
        print(f"Unknown command '{cmd}'.\n{__doc__}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()

