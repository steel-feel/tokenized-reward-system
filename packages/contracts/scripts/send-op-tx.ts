import { network } from "hardhat";
import PRTRewardModule from "../ignition/modules/PRTReward.js";

const { ethers , ignition} = await network.connect({
  network: "sepolia"
});

const { prtReward, prtToken } = await ignition.deploy( PRTRewardModule , {
  displayUi : true
})


console.log("Sending transaction using the Local Hardhat chain type");

console.log(`PRTReward : ${await prtReward.getAddress()} 
              PRTToken : ${await prtToken.getAddress()}`);

const [sender] = await ethers.getSigners();

const tx = await prtToken.approve(await prtReward.getAddress(), ethers.MaxUint256);

await tx.wait();

const balance = await prtToken.balanceOf(sender.address);
console.log(`Admin Balance : ${balance} `);


console.log("Transaction sent successfully" , tx.hash);
