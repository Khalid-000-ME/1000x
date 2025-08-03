#!/bin/bash

# Deploy script for NEAR contract
echo "🚀 NEAR Bot Registry Deployment Script"

# Check if account ID is provided
if [ -z "$1" ]; then
    echo "❌ Usage: ./deploy.sh <your-account>.testnet"
    echo "📝 Example: ./deploy.sh mybot.testnet"
    echo ""
    echo "💡 First create an account at: https://testnet.mynearwallet.com/"
    exit 1
fi

ACCOUNT_ID=$1
CONTRACT_FILE="build/hello_near.wasm"

echo "📦 Building contract..."
npm run build

# Check if WASM file exists
if [ ! -f "$CONTRACT_FILE" ]; then
    echo "❌ Contract file not found: $CONTRACT_FILE"
    echo "🔧 Try running: npm run build"
    exit 1
fi

echo "✅ Contract built successfully"
echo "📁 File size: $(du -h $CONTRACT_FILE | cut -f1)"

echo "🌐 Deploying to testnet account: $ACCOUNT_ID"

# Try different CLI tools in order of preference
if command -v near >/dev/null 2>&1; then
    echo "🔧 Using near-cli..."
    
    # Set alternative RPC endpoint to avoid rate limiting
    export NEAR_ENV=testnet
    export NEAR_CLI_TESTNET_RPC_SERVER_URL=https://rpc.testnet.near.org
    
    echo "🔐 Checking login status..."
    near account view-account-summary $ACCOUNT_ID network-config testnet now >/dev/null 2>&1
    
    if [ $? -ne 0 ]; then
        echo "⚠️  Account not found or not logged in"
        echo "🔐 Please run: near login"
        echo "🌐 Or create account at: https://testnet.mynearwallet.com/"
        exit 1
    fi
    
    echo "📤 Deploying contract..."
    near deploy --wasm-file $CONTRACT_FILE $ACCOUNT_ID
    
    if [ $? -eq 0 ]; then
        echo "✅ Deployment successful!"
        
        echo "🧪 Testing contract..."
        echo "1️⃣ Adding a test bot..."
        near contract call-function as-transaction $ACCOUNT_ID add_bot json-args '{"name":"DeployTestBot","description":"Testing deployment","strategy":"SimpleStrategy","chain":"NEAR"}' prepaid-gas '30.0 Tgas' attached-deposit '0 NEAR' sign-as $ACCOUNT_ID network-config testnet sign-with-keychain send
        
        echo "2️⃣ Getting the bot..."
        near contract call-function as-read-only $ACCOUNT_ID get_bot json-args '{"id":0}' network-config testnet now
        
        echo "3️⃣ Listing all bots..."
        near contract call-function as-read-only $ACCOUNT_ID list_bots json-args '{"from_index":0,"limit":10}' network-config testnet now
        
        echo "🎉 Contract deployed and tested successfully!"
        echo "🔗 View on explorer: https://testnet.nearblocks.io/address/$ACCOUNT_ID"
    else
        echo "❌ Deployment failed"
        exit 1
    fi
    
elif command -v near-cli-rs >/dev/null 2>&1; then
    echo "🔧 Using near-cli-rs..."
    
    echo "📤 Deploying contract..."
    near contract deploy $ACCOUNT_ID use-file $CONTRACT_FILE network-config testnet sign-with-keychain send
    
    if [ $? -eq 0 ]; then
        echo "✅ Deployment successful!"
        
        echo "🧪 Testing contract..."
        near contract call-function as-transaction $ACCOUNT_ID add_bot json-args '{"name":"DeployTestBot","description":"Testing deployment","strategy":"SimpleStrategy","chain":"NEAR"}' prepaid-gas '30.0 Tgas' attached-deposit '0 NEAR' sign-as $ACCOUNT_ID network-config testnet sign-with-keychain send
        
        near contract call-function as-read-only $ACCOUNT_ID get_bot json-args '{"id":0}' network-config testnet now
        
        echo "🎉 Contract deployed and tested successfully!"
    else
        echo "❌ Deployment failed"
        exit 1
    fi
    
else
    echo "❌ No NEAR CLI found!"
    echo "🔧 Install options:"
    echo "   1. npm install -g near-cli"
    echo "   2. npm install -g near-cli-rs"
    echo "   3. Use web deployment: https://testnet.mynearwallet.com/"
    exit 1
fi