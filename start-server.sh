#!/bin/bash

echo "========================================"
echo "   INDL Homepage Server Launcher"
echo "========================================"
echo ""

cd "$(dirname "$0")"

echo "Checking Node.js installation..."
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org"
    exit 1
fi

echo "Node.js found: $(node -v)"
echo ""

if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
    echo ""
fi

echo "Starting INDL Homepage Server..."
echo ""
echo "Main Page: http://localhost:3000"
echo "Admin Page: http://localhost:3000/admin"
echo ""
echo "Default Admin Login:"
echo "  Username: admin"
echo "  Password: indl2024!"
echo ""
echo "Press Ctrl+C to stop the server."
echo "========================================"

node server.js
