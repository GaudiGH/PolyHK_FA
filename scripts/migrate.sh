 #!/usr/bin/env bash
 set -euo pipefail
 
 # Run database migrations locally (SQLite dev mode).
# Usage: ./scripts/migrate.sh
 
 cd "$(dirname "$0")/../backend"
 
 echo "==> Running Alembic migrations..."
 alembic upgrade head
 echo "==> Done"
