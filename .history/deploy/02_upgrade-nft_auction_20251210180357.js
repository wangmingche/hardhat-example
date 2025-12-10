const { ethers, upgrades } = require("hardhat");
const fs = require("fs");
const path = require("path");

module.exports = async function ({ getNamedAccounts, deployments }) {
  const { save } = deployments;
  const { deployer } = await getNamedAccounts();
  console.log("部署用户地址：", deployer);

  // ========== 修复1：安全读取缓存文件，避免文件缺失/字段为空 ==========
  const storePath = path.resolve(__dirname, "./.cache/proxyNftAuction.json");
  let proxyAddress, implAddress, abi;
  try {
    // 检查文件是否存在
    if (!fs.existsSync(storePath)) {
      throw new Error(`缓存文件不存在：${storePath}`);
    }
    const storeData = fs.readFileSync(storePath, "utf-8");
    const parsedData = JSON.parse(storeData);
    
    // 校验核心字段
    proxyAddress = parsedData.proxyAddress;
    implAddress = parsedData.implAddress;
    abi = parsedData.abi;
    if (!proxyAddress || !ethers.isAddress(proxyAddress)) {
      throw new Error("proxyAddress 为空或不是合法以太坊地址");
    }
    console.log("读取到代理合约地址：", proxyAddress);
  } catch (e) {
    console.error("读取缓存文件失败：", e.message);
    throw e; // 终止执行，避免后续报错
  }

  // ========== 修复2：加载新版合约 NftAuctionV2（而非旧版 NftAuction） ==========
  let NftAuctionV2;
  try {
    NftAuctionV2 = await ethers.getContractFactory("NftAuctionV2", deployer);
    console.log("成功加载新版合约 NftAuctionV2");
  } catch (e) {
    console.error("加载 NftAuctionV2 合约失败：", e.message);
    throw e;
  }

  // ========== 修复3：修正 upgradeProxy 配置，移除非法的 { call: "admin" } ==========
  console.log("开始升级代理合约...");
  let nftAuctionProxyV2;
  try {
    // 核心：仅传代理地址和新版合约工厂，移除非法配置
    nftAuctionProxyV2 = await upgrades.upgradeProxy(proxyAddress, NftAuctionV2, {
      from: deployer, // 显式指定部署者
    });
    console.log("升级交易已发送，等待确认...");
  } catch (e) {
    console.error("升级代理合约失败：", e.message);
    throw e;
  }

  // ========== 修复4：兼容 ethers v5/v6 的地址获取方式 ==========
  let proxyAddressV2;
  if (nftAuctionProxyV2.waitForDeployment) {
    // ethers v6 写法
    await nftAuctionProxyV2.waitForDeployment();
    proxyAddressV2 = await nftAuctionProxyV2.getAddress();
  } else {
    // ethers v5 写法（兼容旧版本）
    await nftAuctionProxyV2.deployed();
    proxyAddressV2 = nftAuctionProxyV2.address;
  }
  console.log("升级后代理合约地址：", proxyAddressV2);

  // ========== 修复5：安全保存部署记录 ==========
  try {
    await save("NftAuctionProxyV2", {
      abi: abi || NftAuctionV2.interface.format(ethers.utils.FormatTypes.json), // 兜底用新版合约ABI
      address: proxyAddressV2,
    });
    console.log("成功保存 NftAuctionProxyV2 部署记录");
  } catch (e) {
    console.error("保存部署记录失败：", e.message);
    throw e;
  }

  // （可选）更新缓存文件（建议保留，便于后续测试）
  // fs.writeFileSync(
  //   storePath,
  //   JSON.stringify({
  //     proxyAddress: proxyAddressV2,
  //     implAddress: await upgrades.erc1967.getImplementationAddress(proxyAddressV2), // 新版实现地址
  //     abi: abi || NftAuctionV2.interface.format(ethers.utils.FormatTypes.json),
  //   }, null, 2)
  // );
};

module.exports.tags = ["upgradeNftAuction"];
// 关键：声明依赖，确保先部署旧版代理合约再升级
module.exports.dependencies = ["deploy_nft_auction"];