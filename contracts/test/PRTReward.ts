import { expect } from "chai";
import { network } from "hardhat";
import PRTRewardModule from "../ignition/modules/PRTReward.js";
import type { PRTToken } from "../types/ethers-contracts/PRTToken.js";
import type { PRTReward } from "../types/ethers-contracts/PRTReward.js";

const { ethers, ignition } = await network.connect();

describe("PRTReward", function () {

  it("Initial admin balance should be 1000000 ether", async function () {
    const { prtToken } = await ignition.deploy(PRTRewardModule);
    const [admin, user] = await ethers.getSigners();
    const adminBalance = await prtToken.balanceOf(admin.address);

    expect(adminBalance).to.eq(ethers.parseEther("1000000"));
    //.emit(counter, "Increment").withArgs(1n);
  });

  it("Should be reward user", async () => {
    const { prtToken, prtReward } = await ignition.deploy(PRTRewardModule);
    const [, user] = await ethers.getSigners();

    //approve allowance
    let tx = await prtToken.approve(await prtReward.getAddress(), ethers.MaxUint256);
    await tx.wait()
    const rewardAmount = ethers.parseEther("100");

    const beforeUserBalance = await prtToken.balanceOf(user.address);

    await expect(prtReward.rewardUser(user.address, rewardAmount)).to.emit(prtReward, "UserRewarded")
      .withArgs(user.address, rewardAmount);


    const afterUserBalance = await prtToken.balanceOf(user.address);

    expect(beforeUserBalance).to.eq(0n);
    expect(afterUserBalance).to.eq(rewardAmount);


  });

  it("Non admin should not be able to call reward", async () => {
    const { prtToken, prtReward } = await ignition.deploy(PRTRewardModule);
    const [, user, nonAdmin] = await ethers.getSigners();

    const nonAdminPrtToken = prtToken.connect(nonAdmin) as PRTToken;
    const nonAdminPrtReward = prtReward.connect(nonAdmin) as PRTReward;

    let tx = await nonAdminPrtToken.approve(await prtReward.getAddress(), ethers.MaxUint256);
    await tx.wait()

    const rewardAmount = ethers.parseEther("100");
    //@ts-ignore
    await expect(nonAdminPrtReward.rewardUser(user.address, rewardAmount)).to.revert(ethers);

  })

  it("Already claimed user should NOT be able to claim again", async () => {
    const { prtToken, prtReward } = await ignition.deploy(PRTRewardModule);
    const [, user] = await ethers.getSigners();

    //approve allowance
    let tx = await prtToken.approve(await prtReward.getAddress(), ethers.MaxUint256);
    await tx.wait()
    const rewardAmount = ethers.parseEther("100");

    //First claim 
    tx = await prtReward.rewardUser(user.address, rewardAmount)
    await tx.wait()

    //Second claim
    await expect(prtReward.rewardUser(user.address, rewardAmount)).to.revert(ethers);

  })

});
