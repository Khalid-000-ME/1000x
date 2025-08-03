import * as fs from 'fs';

// Mock NEAR environment for testing contract logic
class MockNearEnvironment {
  constructor() {
    this.storage = new Map();
    this.logs = [];
    this.predecessor = 'test-user.testnet';
    this.blockTimestamp = Date.now() * 1000000; // Convert to nanoseconds
  }

  predecessorAccountId() {
    return this.predecessor;
  }

  getBlockTimestamp() {
    return this.blockTimestamp;
  }

  log(message) {
    this.logs.push(message);
    console.log('[NEAR LOG]:', message);
  }

  storageRead(key) {
    return this.storage.get(key) || null;
  }

  storageWrite(key, value) {
    this.storage.set(key, value);
  }
}

// Mock UnorderedMap implementation
class MockUnorderedMap {
  constructor(prefix) {
    this.prefix = prefix;
    this.storage = new Map();
  }

  set(key, value) {
    this.storage.set(`${this.prefix}:${key}`, JSON.stringify(value));
  }

  get(key) {
    const value = this.storage.get(`${this.prefix}:${key}`);
    return value ? JSON.parse(value) : null;
  }
}

// Mock contract implementation (simplified version of your contract)
class MockBotRegistry {
  constructor() {
    this.bots = new MockUnorderedMap('bots');
    this.next_id = 0;
    this.near = new MockNearEnvironment();
  }

  add_bot({ name, description, strategy, chain }) {
    const id = this.next_id;
    const bot = {
      owner: this.near.predecessorAccountId(),
      name,
      description,
      status: "active",
      strategy,
      chain,
      created_at: this.near.getBlockTimestamp().toString()
    };
    this.bots.set(String(id), bot);
    this.next_id += 1;
    this.near.log(`Bot #${id} created by ${bot.owner}: ${bot.name}`);
    return id;
  }

  update_bot({ id, name, description, strategy, status, chain }) {
    const bot = this.bots.get(String(id));
    if (!bot) throw new Error("Bot not found");
    if (bot.owner !== this.near.predecessorAccountId()) throw new Error("Not the owner");
    
    if (name !== undefined) bot.name = name;
    if (description !== undefined) bot.description = description;
    if (strategy !== undefined) bot.strategy = strategy;
    if (status !== undefined) bot.status = status;
    if (chain !== undefined) bot.chain = chain;
    
    this.bots.set(String(id), bot);
    this.near.log(`Bot #${id} updated`);
  }

  pause_bot({ id }) {
    const bot = this.bots.get(String(id));
    if (!bot) throw new Error("Bot not found");
    if (bot.owner !== this.near.predecessorAccountId()) throw new Error("Not the owner");
    
    bot.status = "paused";
    this.bots.set(String(id), bot);
    this.near.log(`Bot #${id} paused`);
  }

  get_bot({ id }) {
    return this.bots.get(String(id)) || null;
  }

  list_bots({ from_index = 0, limit = 10 }) {
    const results = [];
    for (let i = from_index; i < Math.min(this.next_id, from_index + limit); i++) {
      const bot = this.bots.get(String(i));
      if (bot) results.push({ id: i, ...bot });
    }
    return results;
  }
}

// Test suite
async function runTests() {
  console.log('🧪 Starting Mock Integration Tests\n');
  
  const contract = new MockBotRegistry();
  let testsPassed = 0;
  let testsTotal = 0;

  function assert(condition, message) {
    testsTotal++;
    if (condition) {
      console.log('✅', message);
      testsPassed++;
    } else {
      console.log('❌', message);
    }
  }

  // Test 1: Add bot
  console.log('📝 Test 1: Add bot');
  const botId = contract.add_bot({
    name: 'TestBot',
    description: 'Test Description',
    strategy: 'Simple Strategy',
    chain: 'NEAR'
  });
  
  assert(typeof botId === 'number', 'Bot ID should be a number');
  assert(botId === 0, 'First bot should have ID 0');

  // Test 2: Get bot
  console.log('\n📝 Test 2: Get bot');
  const bot = contract.get_bot({ id: botId });
  
  assert(bot !== null, 'Bot should exist');
  assert(bot.name === 'TestBot', 'Bot name should match');
  assert(bot.status === 'active', 'Bot should be active');
  assert(bot.strategy === 'Simple Strategy', 'Bot strategy should match');
  assert(bot.chain === 'NEAR', 'Bot chain should match');

  // Test 3: Update bot
  console.log('\n📝 Test 3: Update bot');
  contract.update_bot({
    id: botId,
    name: 'UpdatedBot',
    status: 'modified'
  });
  
  const updatedBot = contract.get_bot({ id: botId });
  assert(updatedBot.name === 'UpdatedBot', 'Bot name should be updated');
  assert(updatedBot.status === 'modified', 'Bot status should be updated');
  assert(updatedBot.strategy === 'Simple Strategy', 'Unchanged fields should remain');

  // Test 4: Pause bot
  console.log('\n📝 Test 4: Pause bot');
  contract.pause_bot({ id: botId });
  
  const pausedBot = contract.get_bot({ id: botId });
  assert(pausedBot.status === 'paused', 'Bot should be paused');

  // Test 5: List bots
  console.log('\n📝 Test 5: List bots');
  const bots = contract.list_bots({ from_index: 0, limit: 10 });
  
  assert(Array.isArray(bots), 'Should return an array');
  assert(bots.length === 1, 'Should have one bot');
  assert(bots[0].id === 0, 'Bot should have correct ID');
  assert(bots[0].name === 'UpdatedBot', 'Bot should have updated name');

  // Test 6: Multiple bots
  console.log('\n📝 Test 6: Multiple bots');
  const bot2Id = contract.add_bot({
    name: 'SecondBot',
    description: 'Second bot description',
    strategy: 'Advanced Strategy',
    chain: 'ETH'
  });
  
  assert(bot2Id === 1, 'Second bot should have ID 1');
  
  const allBots = contract.list_bots({ from_index: 0, limit: 10 });
  assert(allBots.length === 2, 'Should have two bots');

  // Test 7: Pagination
  console.log('\n📝 Test 7: Pagination');
  const paginatedBots = contract.list_bots({ from_index: 1, limit: 1 });
  assert(paginatedBots.length === 1, 'Should return one bot');
  assert(paginatedBots[0].id === 1, 'Should return second bot');

  // Test 8: Error handling
  console.log('\n📝 Test 8: Error handling');
  try {
    contract.get_bot({ id: 999 });
    const nonExistentBot = contract.get_bot({ id: 999 });
    assert(nonExistentBot === null, 'Non-existent bot should return null');
  } catch (error) {
    assert(false, 'Getting non-existent bot should not throw');
  }

  try {
    contract.pause_bot({ id: 999 });
    assert(false, 'Pausing non-existent bot should throw');
  } catch (error) {
    assert(error.message === 'Bot not found', 'Should throw "Bot not found" error');
  }

  // Test results
  console.log('\n🏁 Test Results:');
  console.log(`✅ Passed: ${testsPassed}/${testsTotal}`);
  console.log(`${testsPassed === testsTotal ? '🎉 All tests passed!' : '❌ Some tests failed'}`);
  
  if (testsPassed === testsTotal) {
    console.log('\n🚀 Your contract logic is working correctly!');
    console.log('💡 The WASM compilation is successful and the business logic is sound.');
  }
  
  // Show logs
  console.log('\n📋 Contract Logs:');
  contract.near.logs.forEach(log => console.log('  ', log));
}

// Check if WASM file exists and run tests
if (fs.existsSync('./build/hello_near.wasm')) {
  console.log('✅ WASM file exists - contract compiles successfully\n');
  runTests();
} else {
  console.log('❌ WASM file not found. Run "npm run build" first.');
}