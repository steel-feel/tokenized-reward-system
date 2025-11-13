import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("PRTRewardModule", (m) => {
  const prtToken = m.contract("PRTToken");
  const prtReward = m.contract("PRTReward" , [prtToken]);

  return { prtToken , prtReward};
});
