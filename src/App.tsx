import { useState } from "react";
import { Blockchain, Block } from "./block";
import "./App.css";

const blockchainInstance = new Blockchain();

export default function App() {
  const [chain, setChain] = useState<Block[]>([...blockchainInstance.chain]);
  const [data, setData] = useState<string>("");
  const [difficulty, setDifficulty] = useState<number>(2);
  const [isValid, setIsValid] = useState<boolean>(true);
  const [isMining, setIsMining] = useState<boolean>(false);

  const mineBlock = () => {
    if (!data.trim()) return;

    setIsMining(true);

    setTimeout(() => {
      blockchainInstance.difficulty = difficulty;

      const newBlock = new Block(
        blockchainInstance.chain.length,
        new Date().toISOString(),
        data,
      );

      const miningTime = blockchainInstance.addBlock(newBlock);

      setChain([...blockchainInstance.chain]);
      setIsValid(blockchainInstance.isChainValid());
      setIsMining(false);
      setData("");

      alert(`Block mined in ${miningTime} ms`);
    }, 100);
  };

  const editBlock = (index: number) => {
    const newData = prompt("Edit block data:");
    if (newData === null) return;

    const newChain = chain.map((block, i) => {
      if (i !== index) return block;
      // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
      const updated = { ...block } as Block & { calculateHash?: Function };
      updated.data = newData;
      if (typeof block.calculateHash === "function") {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
        updated.hash = (block.calculateHash as Function).call(updated);
      }
      return updated;
    });

    setChain(newChain);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const valid = newChain.every((blk: any, i: number) => {
      if (
        typeof blk.calculateHash === "function" &&
        blk.hash !== blk.calculateHash()
      )
        return false;
      if (i > 0 && blk.previousHash !== newChain[i - 1].hash) return false;
      return true;
    });

    setIsValid(valid);
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  };

  const truncateHash = (hash: string, length: number = 8) => {
    return hash.length > length ? `${hash.substring(0, length)}...` : hash;
  };

  return (
    <div className="container">
      <header className="header">
        <h1>Blockchain Visualizer Prelims</h1>
      </header>

      <div className="controls">
        <div className="input-group">
          <label htmlFor="transaction-input" className="sr-only">
            Transaction Data
          </label>
          <input
            id="transaction-input"
            type="text"
            value={data}
            onChange={(e) => setData(e.target.value)}
            placeholder="Enter transaction..."
            className="transaction-input"
          />
        </div>

        <div className="input-group">
          <label htmlFor="difficulty-select" className="sr-only">
            Mining Difficulty
          </label>
          <select
            id="difficulty-select"
            value={difficulty}
            onChange={(e) => setDifficulty(Number(e.target.value))}
            className="difficulty-select"
          >
            <option value={1}>Difficulty 1</option>
            <option value={2}>Difficulty 2</option>
            <option value={3}>Difficulty 3</option>
            <option value={4}>Difficulty 4</option>
          </select>
        </div>

        <button 
          onClick={mineBlock} 
          disabled={isMining || !data.trim()}
          className="mine-button"
        >
          {isMining ? "Mining..." : "Mine Block"}
        </button>
      </div>

      <div className={`chain-status ${isValid ? "valid" : "invalid"}`}>
        <span className="status-icon">{isValid ? "✓" : "✗"}</span>
        {isValid ? "Chain Valid" : "Chain Invalid"}
      </div>

      <div className="chain">
        {chain.map((block, index) => (
          <div key={index} className="block">
            <div className="block-header">
              <h3>Block {block.index}</h3>
              <button 
                onClick={() => editBlock(index)} 
                className="edit-button"
                aria-label={`Edit block ${block.index}`}
              >
                Edit
              </button>
            </div>
            
            <div className="block-content">
              <div className="block-field">
                <span className="field-label">Timestamp:</span>
                <span className="field-value timestamp">
                  {formatTimestamp(block.timestamp)}
                </span>
              </div>
              
              <div className="block-field">
                <span className="field-label">Data:</span>
                <span className="field-value data">{block.data}</span>
              </div>
              
              <div className="block-field">
                <span className="field-label">Previous Hash:</span>
                <span className="field-value hash">
                  {truncateHash(block.previousHash)}
                </span>
              </div>
              
              <div className="block-field">
                <span className="field-label">Nonce:</span>
                <span className="field-value">{block.nonce}</span>
              </div>
              
              <div className="block-field">
                <span className="field-label">Hash:</span>
                <span className="field-value hash">
                  {truncateHash(block.hash)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
