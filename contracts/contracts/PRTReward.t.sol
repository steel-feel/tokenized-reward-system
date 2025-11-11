// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import {PRTReward} from "./PRTReward.sol";
import {PRTToken} from "./PRTToken.sol";
import {Test, Vm } from "forge-std/Test.sol";

// Solidity tests are compatible with foundry, so they
// use the same syntax and offer the same functionality.

contract PRTRewardTest is Test {
  // PRTReward prtReward;
  // PRTToken prtToken;
  // Vm.Wallet internal admin ;
  // Vm.Wallet internal user ;

  // function setUp() public {
  //  // address[] memory wallets  = vm.getWallets() ;
  // admin = vm.createWallet(uint256(keccak256(bytes("admin"))));

  //   vm.startBroadcast(admin.addr);
  //   prtToken = new PRTToken();
  //   prtReward = new PRTReward(address(prtToken));
  //   vm.stopBroadcast();
  // }

  // function test_Admin_balance() public view {
  //   require(prtToken.balanceOf(admin.addr) == 1000000 ether, "Initial value should be 1000000 ether");
  // }
}
