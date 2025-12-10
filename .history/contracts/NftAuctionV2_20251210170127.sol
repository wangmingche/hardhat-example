//SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;


import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";

contract NftAuctionV2 is Initializable {

    struct Auction{
        // 卖家
        address  seller;
        // 拍卖持续时间
        uint256  auctionDuration;
    // 起始价格
        uint256  startPrice;
        // 开始时间
        uint256  startTime;
        // 是否结束
        bool  ended;
        // 最高出价
        uint256  highestBid;
        // 最高出价格者
        address  highestBidder;

        // NFT 合约地址
        address  nftContract;
        // NFT  tokenId
        uint256  tokenId;
    }

    // 状态变量
    mapping (uint256 => Auction) public auctions;
    // 下一个 拍卖id
    uint256 public nextAuctionId;
    // 管理员
    address public admin;
  function Initializable() initializer public{
    admin = msg.sender;
  }
  // 创建拍卖
  function createAuction(address _nftContract, uint256 _tokenId, uint256 _auctionDuration, uint256 _startPrice) public {
    // 只有管理员才能创建拍卖
    require(msg.sender == admin, "Only admin can create auction");
    // 检查参数
    require(_auctionDuration > 1000* 60 , "Auction duration must be greater than 1000 seconds");
    require(_startPrice > 0, "Start price must be greater than 0");

    auctions[nextAuctionId] = Auction({
      seller: msg.sender,
      auctionDuration: _auctionDuration,
      startPrice: _startPrice,
      startTime: block.timestamp,
      ended: false,
      highestBid: 0,
      highestBidder: address(0),
      nftContract: _nftContract,
      tokenId: _tokenId
    });

    1) Test upgrade NftAuctionV2
       Should return Hello World!:
     Error: Transaction reverted: function call to a non-contract account
    at NftAuction.createAuction (contracts/NftAuction.sol:55)
    at <UnrecognizedContract>.<unknown> (0xe7f1725e7734ce288f8367e1bb143e90bb3f0512)
    at EdrProviderWrapper.request (node_modules\hardhat\src\internal\hardhat-network\provider\provider.ts:444:41)
    at HardhatEthersSigner.sendTransaction (node_modules\@nomicfoundation\hardhat-ethers\src\signers.ts:181:18)
    at send (node_modules\ethers\src.ts\contract\contract.ts:313:20)
    at Proxy.createAuction (node_modules\ethers\src.ts\contract\contract.ts:352:16)
    at Context.<anonymous> (test\index.js:14:9)

    nextAuctionId++;
  }

  // 卖家参与买卖

  function placeBid(uint256 _auctionId)external payable{
    // 检查拍卖是否存在
    require(_auctionId < nextAuctionId, "Auction does not exist");
    Auction storage auction = auctions[_auctionId];
    // 检查拍卖是否已结束
    require(!auction.ended, "Auction has ended");
    // 检查出价是否足够
    // 判断当前是否结束
    require(block.timestamp < auction.startTime + auction.auctionDuration, "Auction has ended");
    // 检查出价是否足够
    require(msg.value > auction.highestBid && msg.value > auction.startPrice, "Bid is not high enough");

    if(auction.highestBidder != address(0)){
      // 之前有出价者，需要将之前的出价者的金额返回
      payable(auction.highestBidder).transfer(auction.highestBid);
    }
    // 更新最高出价和最高出价者
    auction.highestBid = msg.value;
    auction.highestBidder = msg.sender;
  }
   
   function HelloWorldV2() public pure returns(string memory){
    return "Hello World!";
   }
}



