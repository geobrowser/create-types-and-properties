import { Graph, Ipfs, type Op, getWalletClient } from "@graphprotocol/grc-20";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

// Get environment variables
const addressPrivateKey = process.env.PRIVATE_KEY as `0x${string}`;
const addressEnv = process.env.ADDRESS as `0x${string}`;

if (!addressPrivateKey) {
  throw new Error("PRIVATE_KEY environment variable is required");
}

if (!addressEnv) {
  throw new Error("ADDRESS environment variable is required");
}

if (!addressEnv.startsWith("0x")) {
  throw new Error("ADDRESS must start with 0x");
}

// Type guard to ensure proper typing
function isValidAddress(addr: string): addr is `0x${string}` {
  return addr.startsWith("0x") && addr.length === 42;
}

if (!isValidAddress(addressEnv)) {
  throw new Error(
    "ADDRESS must be a valid Ethereum address (0x followed by 40 hex characters)"
  );
}

const address = addressEnv;

const ops: Array<Op> = [];

const { id: testEntityId, ops: createTestEntityOps } = Graph.createEntity({
  name: "Test Entity",
  values: [
    {
      property: "41aa3d98-47b6-4a97-b7ec-427e575b910e",
      // value: Graph.serializeDate(new Date()),
      value: "2025-09-07T16:21:34.626Z",
    },
  ],
});

ops.push(...createTestEntityOps);

console.log({
  testEntityId,
});

const smartAccountWalletClient = await getWalletClient({
  privateKey: addressPrivateKey,
});

// const { id: spaceId } = await Graph.createSpace({
//   editorAddress: address,
//   name: "test space",
//   network: "TESTNET",
// });

// console.log("spaceId", spaceId);

const spaceId = "ed5d64b4-dbcb-46d3-925b-2ac03b60d03a";

const { cid } = await Ipfs.publishEdit({
  name: "Create properties and types",
  ops: ops,
  author: address,
  network: "TESTNET", // optional, defaults to MAINNET
});

const result = await fetch(
  `https://api-testnet.geobrowser.io/space/${spaceId}/edit/calldata`,
  {
    method: "POST",
    body: JSON.stringify({ cid }),
  }
);

console.log("edit result", result);

const editResultJson = await result.json();
console.log("editResultJson", editResultJson);
const { to, data } = editResultJson;

console.log("to", to);
console.log("data", data);

const txResult = await smartAccountWalletClient.sendTransaction({
  // @ts-expect-error - TODO: fix the types error
  account: smartAccountWalletClient.account,
  to: to,
  value: 0n,
  data: data,
});

console.log("txResult", txResult);
