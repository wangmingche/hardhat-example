# Sample Hardhat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.js
```
 0x0891576d3B8de56d21E5c174e4364E21e93b0b34

 ### 升级逻辑与路由逻辑

 |特性|UUPS|透明代理|
 |---|---|---|
 |升级逻辑位置|在实现合约中|在代理合约中|
 |升级权限管理|由逻辑合约控制|由代理合约的admin|
 |函数冲突处理|无管理员路由逻辑，依赖逻辑合约的升级函数|代理合约通过admi地址区分用户/管理员|
 |Gas费用|更低（无代理的路由检查）|略高（每次调用检查msg.sender）|