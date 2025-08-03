// pages/api/agent.js
import { connect, keyStores, Contract } from "near-api-js";
import fetch from "node-fetch";

const nearConfig = {
  networkId: "testnet",
  keyStore: new keyStores.InMemoryKeyStore(),
  nodeUrl: "https://eth-rpc.testnet.near.org",
  walletUrl: "https://wallet.testnet.near.org",
  contractName: "YOUR_CONTRACT.testnet",
};

async function getBot(id) {
  // Connect to NEAR node
  const near = await connect(nearConfig);
  const account = await near.account(nearConfig.contractName);
  const contract = new Contract(account, nearConfig.contractName, {
    viewMethods: ["get_bot"],
    changeMethods: [],
  });
  return await contract.get_bot({ id }); // returns {owner, name, ...}
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  const { userMessage, botId } = req.body;
  const bot = await getBot(botId);

  // Compose system prompt/logic for the agent
  const prompt = `You are a trading bot named ${bot.name} with the following strategy: ${bot.strategy}. ${bot.description}.
  User: ${userMessage}`;

  // Gemini API call
  const geminiRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" + process.env.GEMINI_API_KEY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });
  const geminiData = await geminiRes.json();
  const reply = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || "No response.";
  res.status(200).json({ reply });
}
