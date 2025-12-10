//SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;


import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
// 引入 ERC721Wrapper 合约，用于处理 NFT 转账
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Wrapper.sol";

contract NftAuction is Initializable,UUPSUpgradeable {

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
    // 转移NFT到合约
    IERC721(_nftContract).approve(address(this), _tokenId);
    IERC721(_nftContract).transferFrom(msg.sender, address(this), _tokenId);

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
  // 拍卖结束
  function endAuction(uint256 _auctionId)external{
    // 检查拍卖是否存在
    require(_auctionId < nextAuctionId, "Auction does not exist");
    Auction storage auction = auctions[_auctionId];
    // 检查拍卖是否已结束
    require(!auction.ended, "Auction has ended");
    // 检查是否到了拍卖结束时间
    require(block.timestamp >= auction.startTime + auction.auctionDuration, "Auction has not ended");
    // 标记拍卖为已结束
    auction.ended = true;
    // 如果有最高出价者，将NFT转移给最高出价者
    if(auction.highestBidder != address(0)){
      IERC721(auction.nftContract).transferFrom(address(this), auction.highestBidder, auction.tokenId);
    }
    // 发送剩余金额给卖家
    payable(address(this)).transfer(address(this).balance);
  }
  // 


  function _authorizeUpgrade(address newImplementation) internal override  view{
    // 只有管理员才能升级合约
    require(msg.sender == admin, "Only admin can upgrade contract");
  }
     function HelloWorld11() public pure returns(string memory){
    return "Hello World!";
   }

}



