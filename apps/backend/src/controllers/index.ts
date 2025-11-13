import type { Context } from "hono";
import type { ClaimRewardBody } from "../types";
import { getContract, verifySignedMessage } from "../lib";
import { parseEther } from "ethers";

export async function claimReward(c: Context) {
    const { signature, userAddress } = await c.req.json() as ClaimRewardBody;

    if(!verifySignedMessage(userAddress,signature)){
        return Response.json({ success: false, error: "Signature mismatch" }, {
            status: 400
        })
    }

    //do the transaction
    const contract = getContract("prtReward");
    const rewardAmount = parseEther('100')
    
    let tx = await contract.rewardUser(userAddress,rewardAmount);
    
    return Response.json({ success: true, hash: tx.hash }, {
        status: 200
    })
}