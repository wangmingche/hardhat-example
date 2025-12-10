const { expect } = require("chai");
const { ethers, deployments } = require("hardhat");

describe("Test upgrade NftAuctionV2", function () {
  let nftAuction;
  let testNFT; // 测试用 ERC721 合约实例
  let deployer;
  let nftContractAddress; // 合法的 NFT 合约地址

  beforeEach(async function () {
    // 1. 执行部署脚本（确保拍卖合约已升级）
    await deployments.fixture(["TestNFT", "upgrade_nft_auction"]);

    // 2. 获取部署者账户
    [deployer] = await ethers.getSigners();

    // 3. 部署/获取测试用 ERC721 合约（关键：替换零地址的核心）
    // 方式1：若通过 hardhat-deploy 部署了 TestNFT，直接获取
    testNFT = await ethers.getContract("TestNFT");
    // 方式2：手动部署（无 deploy 脚本时）
    // const TestNFT = await ethers.getContractFactory("TestNFT");
    // testNFT = await TestNFT.deploy("TestNFT", "TNFT");
    // await testNFT.waitForDeployment();

    // 4. 获取 NFT 合约地址（合法的合约地址）
    nftContractAddress = await testNFT.getAddress();

    // 5. 获取升级后的拍卖合约实例
    nftAuction = await ethers.getContract("NftAuctionV2"); // 或 NftAuctionProxy

    // 6. 关键：Mint 一个 NFT 给部署者，并授权拍卖合约操作（避免后续权限错误）
    const tokenId = 1;
    await testNFT.mint(deployer.address, tokenId); // Mint NFT
    await testNFT.approve(nftAuction.address, tokenId); // 授权拍卖合约
  });

  it("Should return Hello World!", async function () {
    // 修正：用合法的 NFT 合约地址替换 ethers.ZeroAddress
    await expect(
      nftAuction.createAuction(
        nftContractAddress, // ✅ 合法 NFT 合约地址（替换 ZeroAddress）
        1, // tokenId
        100 * 1000, // auctionDuration
        ethers.parseEther("0.01") // startPrice
      )
    ).to.not.be.reverted; // 验证交易不回滚

    // （可选）验证拍卖创建成功
    const auctionInfo = await nftAuction.getAuction(nftContractAddress, 1);
    expect(auctionInfo.startPrice).to.equal(ethers.parseEther("0.01"));
  });
});