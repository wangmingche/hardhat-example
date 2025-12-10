const { ethers,deployments } = require("hardhat");

describe("Test Upgrade", async function(){
    it("Should be ablle  to deploy", async function () {
        // 部署业务合约

        // 调用createAuction 函数创建拍卖
        // 升级合约
        // 读取合约的aution[0]

        const NftAuction = await ethers.getContractFactory("NftAuction");
        const nftAuction = await NftAuction.deploy();
        await nftAuction.waitForDeployment();
        const _nftContract = await nftAuction.getAddress(); 

       await nftAuction.createAuction(
        _nftContract,
           ethers.ZeroAddress,
           1000 * 1000, // 10 分钟
           100,
       );

       const auction = await nftAuction.auctions(0);
       console.log(auction);
    });

});

