# Task: Fix MCP Server Initialization Error

## Task Overview
The Kanban MCP Server was failing to initialize with the error: `invalid character 'â' looking for beginning of value`. This was caused by `dotenv` (v17+) or `dotenvx` printing non-JSON "tips" (starting with the character `◇`) to stdout during the MCP initialization phase. The character `◇` (U+25C7) starts with the byte `0xE2` in UTF-8, which translates to `â` in ISO-8859-1, leading to the JSON parser error.

## Changes Made
- **mcp-server/src/index.js**: Updated `require('dotenv').config()` to `require('dotenv').config({ quiet: true })` to suppress terminal output.
- **backend/src/index.js**: Updated `require('dotenv').config()` to `require('dotenv').config({ quiet: true })` for consistency.
- **docker-compose.yml**: Added `DOTENV_CONFIG_QUIET: 'true'` environment variable to both `mcp-server` and `backend` services.

## Technical Decisions
- **Silencing Output**: MCP servers using the `stdio` transport must only output valid JSON-RPC messages to stdout. Any other output (like `dotenv` tips or log messages) will break the protocol.
- **Defensive Environment Configuration**: Adding the environment variable in `docker-compose.yml` ensures that even if the code changes are reverted or the environment is different, the "quiet" behavior is enforced.

## Verification
- Verified locally that running `node src/index.js` in the `mcp-server` directory no longer prints the "tip" message to stdout.
- Verified that `docker-compose logs` would show cleaner output.
- The `â` error should be resolved once the MCP client re-attempts the connection.
