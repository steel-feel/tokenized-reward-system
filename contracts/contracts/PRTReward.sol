// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract PRTReward is Ownable {
    IERC20 private PRTToken;
    mapping (address => bool) public claimedAddresses;

    event UserRewarded(address user, uint amount);

    constructor(address _token) Ownable(msg.sender) { 
        PRTToken = IERC20(_token);
    }

   function rewardUser(address user, uint amount) onlyOwner external {
        require(!claimedAddresses[user], "user_already_claimed");

        claimedAddresses[user] = true;
        PRTToken.transferFrom(msg.sender, user, amount);

        emit UserRewarded(user,amount);
   }
}