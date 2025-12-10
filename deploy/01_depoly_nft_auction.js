const { deployments, upgrades } = require("hardhat");
const path = require("path");

const fs = require("fs");


module.exports = async function ({ getNamedAccounts, deployments }) {
    const { save } = deployments;
    const { deployer } = await getNamedAccounts();
     console.log("部署合约地址：",deployer)
    const NftAuction = await ethers.getContractFactory("NftAuction");
    const nftAuction = await upgrades.deployProxy(NftAuction, [

    ], {

        initializer: "Initializable",
    });
    await nftAuction.waitForDeployment();
    
    const _nftContract = await nftAuction.getAddress(); 
    console.log("NftAuction 代理合约地址：", _nftContract);
    console.log("实际合约地址：",await upgrades.erc1967.getImplementationAddress(_nftContract))

    const storePath = path.resolve(__dirname, "./.cache/proxyNftAuction.json");

    fs.writeFileSync(
        storePath, 
        JSON.stringify({
        address: _nftContract,
        abi: NftAuction.interface.format("json"),
    }));
    
    await save("NftAuctionProxy", {
        address: _nftContract,
        abi: NftAuction.interface.format("json"),
        args: [],
        log: true,
    });

     
};

module.exports.tags = ["deploy_nft_auction"];