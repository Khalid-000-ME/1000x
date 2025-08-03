import { NearBindgen, near, call, view, UnorderedMap } from 'near-sdk-js';

interface botInt {
  owner: string,
  name: string,
  description: string,
  status: string,
  strategy: string,
  chain: string,
  created_at: string
};

@NearBindgen({})
class BotRegistry {
  
  bots = new UnorderedMap<botInt>('bots');
  next_id = 0;
  
  static schema = {
    bots: UnorderedMap,
    next_id: "number"
  };

  @call({}) 
  add_bot({ name, description, strategy, chain }) {
    const id = this.next_id;
    const bot = {
      owner: near.predecessorAccountId(),
      name,
      description,
      status: "active",
      strategy,
      chain,
      created_at: near.blockTimestamp().toString()
    };
    this.bots.set(String(id), bot);
    this.next_id += 1;
    near.log(`Bot #${id} created by ${bot.owner}: ${bot.name}`);
    return id;
  }

  @call({})
  update_bot({ id, name, description, strategy, status, chain }) {
    const botRaw = this.bots.get(String(id));
    if (!botRaw) throw new Error("Bot not found");
    const bot = botRaw as botInt;
    if (bot.owner !== near.predecessorAccountId()) throw new Error("Not the owner");
    
    // Update only fields provided
    if (name !== undefined) bot.name = name;
    if (description !== undefined) bot.description = description;
    if (strategy !== undefined) bot.strategy = strategy;
    if (status !== undefined) bot.status = status;
    if (chain !== undefined) bot.chain = chain;
    
    this.bots.set(String(id), bot); // Make sure to use String(id)
    near.log(`Bot #${id} updated`);
  }

  @call({})
  pause_bot({ id }) {
    const botRaw = this.bots.get(String(id));
    if (!botRaw) throw new Error("Bot not found");
    const bot = botRaw as botInt;
    if (bot.owner !== near.predecessorAccountId()) throw new Error("Not the owner");
    
    bot.status = "paused";
    this.bots.set(String(id), bot); // Make sure to use String(id)
    near.log(`Bot #${id} paused`);
  }

  @view({})
  get_bot({ id }) {
    return this.bots.get(String(id)) || null;
  }

  @view({})
  list_bots({ from_index = 0, limit = 10 }) {
    const results = [];
    for (let i = from_index; i < Math.min(this.next_id, from_index + limit); i++) {
      const bot = this.bots.get(String(i));
      if (bot) results.push({ id: i, ...bot });
    }
    return results;
  }
}