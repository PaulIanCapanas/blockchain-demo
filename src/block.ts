import SHA256 from "crypto-js/sha256";

export class Block {
  public index: number;
  public timestamp: string;
  public data: string;
  public previousHash: string;
  public nonce: number;
  public hash: string;

  constructor(
    index: number,
    timestamp: string,
    data: string,
    previousHash: string = ""
  ) {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.hash = this.calculateHash();
  }

  calculateHash(): string {
    return SHA256(
      this.index +
        this.timestamp +
        this.data +
        this.previousHash +
        this.nonce
    ).toString();
  }

  mineBlock(difficulty: number): void {
    const target: string = "0".repeat(difficulty);

    while (!this.hash.startsWith(target)) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }
}

export class Blockchain {
  public chain: Block[];
  public difficulty: number;

  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 2;
  }

  private createGenesisBlock(): Block {
    return new Block(
      0,
      new Date().toISOString(),
      "Genesis Block",
      "0"
    );
  }

  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newBlock: Block): string {
    newBlock.previousHash = this.getLatestBlock().hash;

    const start: number = performance.now();
    newBlock.mineBlock(this.difficulty);
    const end: number = performance.now();

    this.chain.push(newBlock);

    return (end - start).toFixed(2);
  }

  isChainValid(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];

      if (current.hash !== current.calculateHash()) {
        return false;
      }

      if (current.previousHash !== previous.hash) {
        return false;
      }
    }
    return true;
  }
}
