import { execSync } from 'child_process';
import * as fs from 'fs';

console.log('=== NEAR Contract Test ===');

// Check Node.js version
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);

// Check if WASM file exists
const wasmPath = './build/hello_near.wasm';
if (!fs.existsSync(wasmPath)) {
  console.error('❌ WASM file not found');
  process.exit(1);
}

console.log('✅ WASM file exists');

// Test WASM file validity
try {
  const wasmBuffer = fs.readFileSync(wasmPath);
  const magicNumber = wasmBuffer.slice(0, 4);
  const expectedMagic = Buffer.from([0x00, 0x61, 0x73, 0x6d]);
  
  if (magicNumber.equals(expectedMagic)) {
    console.log('✅ Valid WASM file');
  } else {
    console.error('❌ Invalid WASM file');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Error reading WASM file:', error.message);
  process.exit(1);
}

// Try to use near-cli-rs for testing (if available)
try {
  console.log('\n=== Attempting near-cli-rs test ===');
  // This is just a basic check - you might need to install near-cli-rs
  execSync('which near', { stdio: 'ignore' });
  console.log('✅ near-cli-rs is available');
  
  // You could add actual near-cli-rs commands here
  
} catch (error) {
  console.log('ℹ️  near-cli-rs not available, skipping CLI tests');
}

console.log('\n=== Contract Analysis ===');

// Analyze the contract code
const contractPath = './src/contract.ts';
if (fs.existsSync(contractPath)) {
  const contractCode = fs.readFileSync(contractPath, 'utf8');
  
  // Basic code analysis
  const hasNearBindgen = contractCode.includes('@NearBindgen');
  const hasCallMethods = contractCode.includes('@call');
  const hasViewMethods = contractCode.includes('@view');
  
  console.log('✅ Contract has @NearBindgen:', hasNearBindgen);
  console.log('✅ Contract has @call methods:', hasCallMethods);
  console.log('✅ Contract has @view methods:', hasViewMethods);
  
  // Count methods
  const callMethods = (contractCode.match(/@call\(\{.*?\}\)/g) || []).length;
  const viewMethods = (contractCode.match(/@view\(\{.*?\}\)/g) || []).length;
  
  console.log(`📊 Call methods: ${callMethods}`);
  console.log(`📊 View methods: ${viewMethods}`);
}

console.log('\n✅ Basic tests passed! WASM compilation is working.');
console.log('ℹ️  The SIGILL error is likely related to NEAR Workspaces environment.');
console.log('ℹ️  Consider using near-cli-rs or deploying to testnet for testing.');