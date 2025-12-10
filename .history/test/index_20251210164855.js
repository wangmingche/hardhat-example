const { N } = require("ethers");
const { ethers,deployments } = require("hardhat");

describe("Test Upgrade", async function(){
    it("Should be ablle  to deploy", async function () {
        // 部署业务合约
        await deployments.fixture(["deployNftAuction"]);

        const nftAuctionProxy = await deployments.get("NftAuctionProxy");

        // 调用createAuction 函数创建拍卖
        const nftAuction = await ethers.getContractAt("NftAuction", nftAuctionProxy.address);
        await nftAuction.createAuction(
             nftAuctionProxy.address,
             1,
             10 * 1000, // 10 分钟
             ethers.parseEther("0.1"),
        );
        const actions=await nftAuction.auctions(0)
        console.log("创建拍卖成功", actions)
        // 升级合约
         await deployments.fixture(["upgradeNftAuction"]);
        // 读取合约的aution[0]
        const actionsv2 = await nftAuction.auctions(0)
        expect(actionsv2[0].startTime).to.equal(actions[0].startTime)

        console.log("升级合约成功", actionsv2)
    });

});

