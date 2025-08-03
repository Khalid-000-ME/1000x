// Create this as test-wasm.js
const fs = require('fs');
const path = require('path');

async function testWasm() {
  try {
    const wasmPath = './build/hello_near.wasm';
    
    // Check if file exists
    if (!fs.existsSync(wasmPath)) {
      console.error('WASM file not found at:', wasmPath);
      return;
    }
    
    // Check file size
    const stats = fs.statSync(wasmPath);
    console.log('WASM file size:', stats.size, 'bytes');
    
    // Try to read the WASM file
    const wasmBuffer = fs.readFileSync(wasmPath);
    console.log('WASM file read successfully');
    
    // Check WASM magic number
    const magicNumber = wasmBuffer.slice(0, 4);
    const expectedMagic = Buffer.from([0x00, 0x61, 0x73, 0x6d]);
    
    if (magicNumber.equals(expectedMagic)) {
      console.log('✓ Valid WASM magic number');
    } else {
      console.log('✗ Invalid WASM magic number:', magicNumber);
      return;
    }
    
    // Try to instantiate WASM module
    try {
      const wasmModule = await WebAssembly.compile(wasmBuffer);
      console.log('✓ WASM module compiled successfully');
      
      const wasmInstance = await WebAssembly.instantiate(wasmModule);
      console.log('✓ WASM module instantiated successfully');
      
    } catch (wasmError) {
      console.error('✗ WASM compilation/instantiation failed:', wasmError.message);
    }
    
  } catch (error) {
    console.error('Error testing WASM:', error.message);
  }
}

testWasm();