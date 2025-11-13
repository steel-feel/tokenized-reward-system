import { getIcapAddress,verifyMessage,JsonRpcProvider ,Contract} from "ethers";
import contracts from "./contracts";
import { Wallet } from "ethers";
 
const provider = new JsonRpcProvider( process.env.RPC_URL?? "https://0xrpc.io/sep");
const adminWallet = new Wallet(process.env.PRIVATE_KEY ?? "",provider)

export function verifySignedMessage(userAddress: string, signature: string) : boolean {
    
    const message = `User ${userAddress} claiming rewards`

    const recoveredAddress = verifyMessage(message, signature);

    if (getIcapAddress(userAddress) !== getIcapAddress(recoveredAddress)) {
        throw new Error("Signature mismatch")
    }
        
    return true 
}

export function getContract(name : string) {
    //@ts-ignore
    return new Contract(contracts[name].address, contracts[name].abi, adminWallet )
}