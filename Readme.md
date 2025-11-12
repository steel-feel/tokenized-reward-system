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

## Usage Flow

go to [Philip reward app](https://localhost:5173/)

### 1. Landing screen

User first will land on this screen where there will be option to connect wallet and add network (if not present)

![landing screen](docs/assets/1.jpg)

### 2. Dashboard
After the connection wallet user will be redirected to the home screen which will be show PRT balance, and quick transfer widget

![dashboard](docs/assets/2.jpg)

### 3. Rewards home
Rewards tab will info about the ongoing campaign, if rewards are not claimed, user should be able see 1 quiz.  

![dashboard](docs/assets/4.jpg)


### 4. Quiz
User need to answer 5 simple quiz on DeFi to claim rewards.

![dashboard](docs/assets/5.jpg)


### 5. Rewards Claim
After successfully compleleting quiz, user will be need to sign the transaction to claim the rewards. the signature will be sent to backend to claim the rewards.

![dashboard](docs/assets/6.jpg)

If claim is successful

![dashboard](docs/assets/3.jpg)


### 6. PRT ERC20 Transfer
At dashbpard screen user can transfer PRT via a quick widget.

![dashboard](docs/assets/7.jpg)

## System Design 

I have created 2 contracts

### PRTToken.sol : 
Token contract using openzeplin standards ERC implentaions.

### PRTRewards.sol: 
This contract is specifically for rewards claim, it tracks how many user have already claimed using internal mapping variable. it is not included in erc20 contract because of functionality differences. claim should be govern by separate contract which can later be modified (if required and using upgradeable pattern such as UUPS or transparent). 

Ownable library is used to restrict unauthorised user other than admin to execute rewards function.

### Claim signature
The signature collected after completed is sent to the backend server along with address to verify the user eoa account via ECDSA signature verification.

## Future Imporvement suggestions
We can add trustless withdraw by using ZK, we can generate the proof of quiz completion on user browser will specific circuits, this proof can then be sent to zkVerify service to update the proof claim on sepolia. After confirmation of proof availabity on sepolia, we can prompt user to execute the transaction to claim the rewards. We however need to lock tokens in contracts for that. This is better model since it follows pull model instead of push.


