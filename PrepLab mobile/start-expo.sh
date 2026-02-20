#!/bin/bash
# Start script with proper file limits for Expo

# Increase file limit (try higher value)
ulimit -n 65536 2>/dev/null || ulimit -n 4096

# Check if watchman is installed (helps with file watching)
if command -v watchman &> /dev/null; then
  echo "Watchman detected - this will help with file watching"
else
  echo "Consider installing watchman for better file watching: brew install watchman"
fi

# Start Expo with cleared cache if first run
if [ ! -d ".expo" ]; then
  echo "First run - starting with cleared cache"
  npm start -- --clear
else
  npm start
fi
