#!/usr/bin/env bash
# Starts the price reporter and the Keeper together. Keys are read from the WSL test keyring at runtime, never stored here.
# Usage (Git Bash): FINNHUB_API_KEY=... ./start-services.sh
set -u
cd "$(dirname "$0")"
WSL="wsl -u root -- bash -lc"
key() { $WSL "export LD_LIBRARY_PATH=/opt/qorechain/lib; yes | qorechaind keys export $1 --unarmored-hex --unsafe --keyring-backend test 2>/dev/null" | tr -d '\r\n'; }

export VAULT_ADDRESS=0xdeF85bBD834FdF034096AE865089B630E247E246
export FEED_ADDRESS=0xAAeaCC766C991CE97f7A9fDa2A1810ca0F5bff2A
export FINNHUB_API_KEY="${FINNHUB_API_KEY:-$(grep '^FINNHUB_API_KEY=' ../frontend/.env.local | cut -d= -f2- | tr -d '\r')}"

REPORTER_KEY="0x$(key reporter)" npx tsx src/reporter.ts >> reporter.log 2>&1 &
echo "reporter pid $!"

KEEPER_KEY="0x$(key keeper)" \
KEEPER_MNEMONIC="$($WSL 'python3 -c "import json;print(json.load(open(\"/root/qore/keys/keeper.json\"))[\"mnemonic\"])"' | tr -d '\r\n')" \
  npx tsx src/keeper.ts >> keeper.log 2>&1 &
echo "keeper pid $!"
wait
