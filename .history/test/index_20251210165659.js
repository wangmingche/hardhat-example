const { ethers,deployments } = require("hardhat");
const {expect} = require("chai");

describe("Test upgrade NftAuctionV2", function () {
    it("Should return Hello World!", async function () {
        // 1. 部署业务合约build the contract
        await deployments.fixture(["deploy_nft_auction"]);

        const nftAutionProxy= await deployments.get("nftAutionProxy");
        NftAuctionProxy
        nftAutionProxy
        // 2.调用 createAuction 方法拍卖
        const nftAuction = await ethers.getContractAt("NftAuction",nftAutionProxy.address);

        await nftAuction.createAuction(
            ethers.ZeroAddress,
            1,
            100*1000,
            ethers.parseEther("0.01"),
        );
        const auction = await nftAuction.auctions(0)
        console.log("创建拍卖成功",auction);
        // 3.升级合约
        await deployments.fixture(["upgrade_nft_auction"]);

        // 4.读取合约的aution
        const auction2 = await nftAuction.auctions(0);

         // 5. 验证合约升级后，aution的 startTime 没有改变
         expect(auction2.startTime).to.equal(auction.startTime);
         console.log(auction2.startTime)
         console.log(auction.startTime);

    });
});
