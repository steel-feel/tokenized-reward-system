# Case Study: Tokenized Reward System (Mini DApp)

## Role: 
Associate Blockchain Developer

## Goal: 
Evaluate core blockchain development and integration skills.

## Objective
Design and deploy a simple decentralized application (DApp) that issues reward tokens (ERC-20) to users and allows token transfer and balance check through a basic web interface.
This test checks:
1.	Smart contract coding (Solidity)
2.	Web3.js / Ethers.js usage
3.	Testnet deployment (Ethereum/Polygon)
4.	Basic UI + contract integration
5.	Clean code, security, and understanding of blockchain flow
## Use Case Scenario

PhillipCapital India wants to build a Reward Points System for its customers where:
•	Each user can earn tokens for completing financial learning activities.
•	Users can transfer tokens to another address.
•	The tokens are ERC-20 standard compatible so they can be used in future DeFi integrations.
You need to build a prototype DApp that demonstrates this system.

## Functional Requirements

### 1. Smart Contract – RewardToken.sol
Build an ERC-20 token smart contract with:
Token name: Phillip Reward Token
Symbol: PRT
Total supply: 1,000,000 tokens (assigned to contract deployer)
Functions: 
- transfer (address to, uint amount) — transfer tokens between wallets
- balanceOf (address account) — view wallet balance
- rewardUser (address user, uint amount) — only owner can call this function to give rewards

> Use OpenZeppelin ERC20 standard for security and simplicity.
### 2. Frontend (React.js / Next.js)
Connect MetaMask wallet.
Display:
-	Connected wallet address
-	Token balance
Buttons:
-	“Reward Me” → calls rewardUser() (owner only)
-	“Transfer Tokens” → input recipient address & amount
-	Use Ethers.js or Web3.js to connect with deployed contract.

### 3. Deployment
-	Deploy smart contract on Sepolia (Ethereum testnet) or Polygon Mumbai testnet.
-	Use Hardhat or Remix IDE for deployment.
-	Share deployed contract address in submission.

### 4. Documentation

Submit:
1. GitHub repository with:
-	Smart contract
-	Frontend code
-	README.md with setup & run instructions
2. Short note (1–2 paragraphs) explaining:
-	Contract design choices
-	Gas optimization & security checks (e.g., onlyOwner, integer safety)
3. Optional (Bonus): 1-minute demo video or screenshots of working DApp.


