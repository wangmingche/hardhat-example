const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftAuction test createAuction and endAuction", function () {  
   it("should be ok",async function(){
     await main();
   })
})

async function main(){
    await deployments.fixture(["deploy_nft_auction"]);
    const nftAuctionProxy= await deployments.get("NftAuctionProxy");

    const [signer, buyer] = await ethers.getSigners();

    //1, 部署ERC721 合约
    const TestERC721 = await ethers.getContractFactory("TestERC721");
    const testERC721 = await TestERC721.deploy();
    await testERC721.waitForDeployment();
    const testERC721Address = await testERC721.getAddress();
    console.log("testERC721Address::", testERC721Address);

    console.log("TestERC721 deployed to:", testERC721.address);

    // mint 一些
    for (let i = 0; i < 10; i++) {
        await testERC721.mint(signer.address, i+1);
    }


    // 2调用 createAuction 函数创建拍卖
    const auctionDuration = 1000 * 5; // 5分钟
    const startPrice = ethers.parseEther("0.1"); // 1 ETH
    const tokenId = 1; // 假设 NFT ID 为 1
    const NftAuction = await ethers.getContractAt("NftAuction",nftAuctionProxy.address);
    await NftAuction.createAuction(
        ethers.ZeroAddress, // 假设 NFT 合约地址
        tokenId,
        auctionDuration,
        startPrice
    );

  
    const nftAuction = await NftAuction.deploy();
    await nftAuction.deployed();
    console.log("NftAuction deployed to:", nftAuction.address);

    // 参与拍卖
    const bidPrice = ethers.utils.parseEther("0.2"); // 2 ETH
    await nftAuction.connect(buyer).placeBid(0, { value: bidPrice });

    // 结束拍卖
    await new Promise((resolve) => setTimeout(resolve, 10*1000));

    await nftAuction.connect(signer).endAuction(0);

    // 检查拍卖结果
    const ower = await testERC721.ownerOf(tokenId);
    console.log("Owner:", ower);
    expect(ower).to.equal(buyer.address);
    const highestBid = await nftAuction.highestBid(0);
    console.log("Highest bid:", highestBid.toString());

}
