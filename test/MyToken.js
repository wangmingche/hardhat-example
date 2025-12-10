const { expect } = require("chai");
const hre = require("hardhat");

const initialSupply = 1000000;

let MyTokenContract;

let account1,account2;


describe("MyToken Test", async () => {
    beforeEach(async () => {

     [account1, account2] = await hre.ethers.getSigners();   
      console.log(account1,"=====account1.address=====");
      console.log(account2,"=====account2.address=====");

     const MyToken = await hre.ethers.getContractFactory("MyToken"); //工厂模式、

     MyTokenContract = await MyToken.deploy(initialSupply);

     await MyTokenContract.waitForDeployment();

     const contractAddress = await MyTokenContract.getAddress();

     console.log(contractAddress,"=====contractAddress=====")

     expect(contractAddress).to.not.equal(0);
     
    });
    it("验证下合约的： name, symbol, decimal",async()=>{
        const name = await MyTokenContract.name();
        console.log(name,"=====name=====")
        expect(name).to.equal("MyToken");
        const symbol = await MyTokenContract.symbol();
        console.log(symbol,"=====symbol=====")
        expect(symbol).to.equal("MTK");
        const decimal = await MyTokenContract.decimals();
        console.log(decimal,"=====decimal=====")

        

    });
     it("验证下合约的： initialSupply",async()=>{
        const totalSupply = await MyTokenContract.totalSupply();
        console.log(totalSupply,"=====totalSupply=====")
        expect(totalSupply).to.equal(initialSupply);
    });

    // it("Should deploy the contract with the correct name and symbol", async () => {
    //     const MyToken = await hre.ethers.getContractFactory("MyToken");
    //     const myToken = await MyToken.deploy(1000000);
    //     await myToken.deployed();

    //     expect(await myToken.name()).to.equal("MyToken");
    //     expect(await myToken.symbol()).to.equal("MTK");
    // });
});
