const { ethers,upgrades } = require("hardhat");
const path = require("path");
const fs = require("fs");

module.exports = async function ({ getNamedAccounts, deployments }) {
    const { save } = deployments;
    const { deployer } = await getNamedAccounts();
    const NftAuction = await ethers.getContractFactory("NftAuction");
    // 读取 proxyNftAuction.json 文件
    const storePath = path.resolve(__dirname, "./.cache/proxyNftAuction.json");
    const storeData = fs.readFileSync(storePath, "utf8");

    const {proxyAddress,abi,implementationAddress} = JSON.parse(storeData);

    // 升级合约
    const NftAuctionV2 = await ethers.getContractFactory("NftAuctionV2");

    // 升级代理合约
    const nftAuctionProxyV2 = await upgrades.upgradeProxy(
        proxyAddress,
        NftAuctionV2,
        {
        initializer: "Initializable",
       }
    );

    await nftAuctionProxyV2.waitForDeployment();
    console.log("升级后的合约地址：", await nftAuctionProxyV2.getAddress());
}

exports.tags = ["upgrade_nft_auction"];