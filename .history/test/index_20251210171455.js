const { ethers, deployments } = require("hardhat");
const { expect } = require("chai");

describe("Test upgrade NftAuctionV2", function () {
    it("Should return Hello World!", async function () {
        // ========== 步骤1：部署依赖合约（测试NFT + 旧版拍卖代理合约） ==========
        // 同时部署 TestNFT（测试用ERC721）和 NftAuctionProxy
        await deployments.fixture(["TestNFT", "deploy_nft_auction"]);

        const testNFTDeployment = await deployments.get("TestNFT"); // 获取部署记录（地址/ABI）
        const testNFT = await ethers.getContractAt(
            testNFTDeployment.abi, // 从部署记录取ABI
            testNFTDeployment.address, // 从部署记录取地址
            (await ethers.getSigners())[0] // 绑定部署者签名者（可直接调用mint）
        );
        const nftContractAddress = testNFTDeployment.address;
        console.log("测试NFT合约地址：", nftContractAddress);

        // 获取拍卖代理合约实例
        const nftAutionProxy = await deployments.get("NftAuctionProxy");
        console.log("NftAuction 代理合约地址：", nftAutionProxy.address);
        const nftAuction = await ethers.getContractAt("NftAuction", nftAutionProxy.address);

        // ========== 步骤2：准备NFT（Mint + 授权） ==========
        const [deployer] = await ethers.getSigners(); // 获取部署者账户
        const tokenId = 1; // 测试用TokenID

        // 1. Mint NFT给部署者（确保部署者是NFT所有者）
        await testNFT.mint(deployer.address, tokenId);
        // 2. 授权拍卖合约操作该NFT（避免合约内校验权限失败）
        await testNFT.approve(nftAuction.address, tokenId);

        // ========== 步骤3：调用createAuction（替换零地址为合法NFT合约） ==========
        await nftAuction.createAuction(
            nftContractAddress, // ✅ 替换ethers.ZeroAddress为合法NFT合约地址
            tokenId,
            100 * 1000,
            ethers.parseEther("0.01")
        );
        // 注意：auctions映射的key应该是 (nftContract, tokenId)，而非直接传0！
        const auction = await nftAuction.auctions(nftContractAddress, tokenId);
        console.log("创建拍卖成功", auction);

        // ========== 步骤4：升级拍卖合约 ==========
        await deployments.fixture(["upgrade_nft_auction"]);
        // 升级后重新获取代理合约实例（确保指向新版实现）
        const upgradedNftAuction = await ethers.getContractAt("NftAuctionV2", nftAutionProxy.address);

        // ========== 步骤5：验证升级后数据不变 ==========
        const auction2 = await upgradedNftAuction.auctions(nftContractAddress, tokenId);
        expect(auction2.startTime).to.equal(auction.startTime);
        console.log("升级前startTime：", auction.startTime.toString());
        console.log("升级后startTime：", auction2.startTime.toString());
    });
});