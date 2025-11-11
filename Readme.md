# Philip reward system
A Platform to reward user with quick byte DeFi learnings.

## Deployed Sepolia contracts

### PRTReward.sol

Contracts for claiming rewards

[0xDa88E74Fd589318065D02B3B6053D169e3d44477](https://sepolia.etherscan.io/address/0xDa88E74Fd589318065D02B3B6053D169e3d44477)

### PRTToken
ERC20 token contract

[0xcad81fF9D82038903962223E0Fff1c8d14ac3759](https://sepolia.etherscan.io/address/0xcad81fF9D82038903962223E0Fff1c8d14ac3759)

## Setup

### 1. Deploy contracts

#### Prequesite 

- Install dependencies
```shell
cd contracts && bun install
```

- Set Enviroment variables

```txt
SEPOLIA_RPC_URL = <Ethereum sepolia rpc url>
SEPOLIA_PRIVATE_KEY = <Ethereum account private key>
```

#### Deploy contracts via script
 
```shell
bunx hardhat run scripts/send-op-tx.ts
```

### 2. Backend server

#### Prequesite 

- Install dependencies
```shell
cd backend && bun install
```

- Set Enviroment variables

```txt
PRIVATE_KEY=<Ethereum account private key>
RPC_URL=<Ethereum sepolia rpc url>
```

#### Run server

```shell
bun run dev
```

### 2. Frontend

- Install dependencies
```shell
cd web && bun install
```

#### Host front end

```shell
bun run dev
```



