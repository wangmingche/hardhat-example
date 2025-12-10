require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();
require("hardhat-deploy");
require("@openzeppelin/hardhat-upgrades");
/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.28",
  networks: {
    sepolia: {
      url:  `https://sepolia.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [`${process.env.PRIVATE_KEY}`],
    },
     // 4. 以太坊主网（谨慎使用！）
     mainnet: {
      url: `https://mainnet.infura.io/v3/${process.env.INFURA_API_KEY}`,
      accounts: [process.env.PRIVATE_KEY],
      gasPrice: 30000000000, // 可选：设置 gas 价格（单位：wei）
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      // 无需配置 accounts：localhost 会复用 hardhat 内置的测试账户
      // accounts: [process.env.PRIVATE_KEY], // 注释掉，避免依赖 .env
    },
} ,
namedAccounts: {
    deployer: {
      default: 0, // 第0个账户作为部署者
    },
  },
};
