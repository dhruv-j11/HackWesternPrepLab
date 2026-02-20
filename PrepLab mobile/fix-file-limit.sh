#!/bin/bash
# Script to fix "too many open files" error on macOS

echo "Current file limit:"
ulimit -n

echo ""
echo "To permanently fix this issue, add the following to your ~/.zshrc or ~/.bash_profile:"
echo ""
echo "ulimit -n 4096"
echo ""
echo "Then run: source ~/.zshrc"
echo ""
echo "Or run this command in your current terminal session:"
echo "ulimit -n 4096"

