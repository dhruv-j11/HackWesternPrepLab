#!/bin/bash
# Add ulimit fix to ~/.zshrc

if grep -q "ulimit -n" ~/.zshrc 2>/dev/null; then
  echo "ulimit already configured in ~/.zshrc"
else
  echo "" >> ~/.zshrc
  echo "# Fix for EMFILE error in React Native/Expo" >> ~/.zshrc
  echo "ulimit -n 65536" >> ~/.zshrc
  echo "Added ulimit fix to ~/.zshrc"
  echo "Run: source ~/.zshrc"
fi
