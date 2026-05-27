#!/bin/bash
# ByteRise - Push to GitHub
# Run this script to create a repo and push the project
set -e

export PATH="$HOME/bin:$PATH"

# Check if gh is installed
if ! command -v gh &> /dev/null; then
    echo "Installing GitHub CLI..."
    ARCH=$(uname -m | sed 's/x86_64/amd64/' | sed 's/aarch64/arm64/')
    curl -sL "https://github.com/cli/cli/releases/download/v2.67.0/gh_2.67.0_linux_${ARCH}.tar.gz" -o /tmp/gh.tar.gz
    cd /tmp && tar xzf gh.tar.gz
    mkdir -p ~/bin && cp /tmp/gh_2.67.0_linux_${ARCH}/bin/gh ~/bin/gh && chmod +x ~/bin/gh
fi

# Check authentication
if ! gh auth status &> /dev/null; then
    echo ""
    echo "========================================="
    echo "  GitHub login required"
    echo "========================================="
    echo ""
    echo "Option 1: Login with browser"
    echo "  gh auth login"
    echo ""
    echo "Option 2: Login with token (fastest)"
    echo "  Create token at: https://github.com/settings/tokens/new"
    echo "  Select scopes: repo, workflow"
    echo "  Then run: gh auth login --with-token <<< YOUR_TOKEN"
    echo ""
    echo "After login, re-run this script."
    exit 1
fi

# Create repo and push
REPO_NAME="byterise"
DESCRIPTION="ByteRise - Retro LCD stacking game built with React Native & Expo"

echo "Creating GitHub repository: $REPO_NAME ..."
gh repo create "$REPO_NAME" --public --description "$DESCRIPTION" --source=. --push

echo ""
echo "========================================="
echo "  Repository created successfully!"
echo "========================================="
echo ""
echo "Clone URL:"
gh repo view "$REPO_NAME" --json url -q '.url'
echo ""
echo "To build the APK, run:"
echo "  npm run build:apk"
echo ""
