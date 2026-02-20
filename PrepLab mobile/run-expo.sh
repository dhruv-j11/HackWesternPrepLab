#!/bin/bash
# Simple script to run Expo with proper file limits

echo "Setting file limit..."
ulimit -n 65536

echo "Current file limit: $(ulimit -n)"
echo ""
echo "Starting Expo..."
echo "In the Expo menu, press 'i' for iOS or scan QR code with Expo Go"
echo ""

npm start
