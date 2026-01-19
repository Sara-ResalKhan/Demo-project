// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import "forge-std/Script.sol";
import "../contracts/Creatorhub.sol";

contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();

        CreatorHub creatorHub = new CreatorHub();

        console.log("CreatorHub deployed to:", address(creatorHub));

        vm.stopBroadcast();
    }
}
