// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

import {Script} from "forge-std/Script.sol";
import {console} from "forge-std/console.sol";
import {ContentAccessManager} from "../contracts/ContentAccessManager.sol";
import {X402AccessManager} from "../contracts/X402AccessManager.sol";

contract DeployAccessManagers is Script {
    function run() external {
        vm.startBroadcast();

        address creatorHubAddress = 0x813e628d8A8d0E60512028C2077E174A8C3D1C90;
        address usdcAddress = 0x036CbD53842c5426634e7929541eC2318f3dCF7e;
        address paymentVerifier = 0x91cfF0B6B334489296dd24E8Fd40f36B2756137f;

        ContentAccessManager contentAccess = new ContentAccessManager(
            creatorHubAddress
        );
        console.log(
            "ContentAccessManager deployed to:",
            address(contentAccess)
        );

        X402AccessManager x402Access = new X402AccessManager(
            creatorHubAddress,
            usdcAddress,
            paymentVerifier
        );
        console.log("X402AccessManager deployed to:", address(x402Access));

        vm.stopBroadcast();
    }
}
