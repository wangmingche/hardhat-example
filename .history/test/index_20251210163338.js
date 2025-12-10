const { ethers,deployments } = require("hardhat");

describe("Test Upgrade", async function(){
    it("Should be ablle  to deploy", async function () {
        // 部署业务合约
        await deployments.fixture(["deployNftAuction"]);

        const nftAuctionProxy = await deployments.get("NftAuctionProxy");

        

        // 调用createAuction 函数创建拍卖
        // 升级合约
        // 读取合约的aution[0]

    });

});

