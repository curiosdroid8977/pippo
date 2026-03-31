const ncurses = require('ncurses2');
const { ethers } = require('ethers');

// 1. Setup Provider (Using a public RPC)
const provider = new ethers.providers.JsonRpcProvider('https://cloudflare-eth.com');

// 2. Initialize NCurses Window
const win = new ncurses.Window();

// State management
let stats = {
    blockNumber: 'Loading...',
    gasPrice: 'Loading...',
    lastTxCount: 0
};

function drawUI() {
    win.clear();
    win.border();

    // Title
    win.attron(ncurses.attrs.BOLD);
    win.addstr(2, 2, " ETHEREUM LIVE STATS ");
    win.attroff(ncurses.attrs.BOLD);

    // Stats Grid
    win.addstr(4, 4, `Latest Block:  ${stats.blockNumber}`);
    win.addstr(5, 4, `Gas Price:     ${stats.gasPrice} Gwei`);
    win.addstr(6, 4, `Transactions:  ${stats.lastTxCount}`);

    win.addstr(9, 4, "Press 'Q' to exit");
    
    win.refresh();
}

async function updateData() {
    try {
        const block = await provider.getBlockWithTransactions('latest');
        const gasPrice = await provider.getGasPrice();

        stats.blockNumber = block.number;
        stats.gasPrice = parseFloat(ethers.utils.formatUnits(gasPrice, 'gwei')).toFixed(2);
        stats.lastTxCount = block.transactions.length;

        drawUI();
    } catch (err) {
        // Silently handle or log to a file, as console.log breaks ncurses
    }
}

// 3. Main Loop & Event Listeners
win.on('inputChar', (char) => {
    if (char === 'q' || char === 'Q') {
        process.exit();
    }
});

// Refresh UI every time a new block arrives
provider.on('block', () => {
    updateData();
});

// Initial Render
ncurses.cursor(0); // Hide cursor
drawUI();
updateData();

// Cleanup on exit
process.on('exit', () => {
    ncurses.cleanup();
});
