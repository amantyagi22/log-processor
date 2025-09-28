const fs = require("fs");
const readline = require("readline");
const { benchmarkMemoryUsage } = require("./utils");

const filePath = "./logs/huge-log-file.log";
const workerId = parseInt(process.env.WORKER_ID, 10);

// Simulate file splitting (each worker processes a chunk of lines)
const TOTAL_LINES = 50000000; // adjust if needed
const numWorkers = require("os").cpus().length;
const linesPerWorker = Math.floor(TOTAL_LINES / numWorkers);
const startLine = workerId * linesPerWorker;
const endLine =
  workerId === numWorkers - 1 ? TOTAL_LINES : (workerId + 1) * linesPerWorker;

async function processFile() {
  console.log(
    `[Worker ${process.pid}] Starting async stream lines ${startLine}-${endLine}`,
  );
  const fileStream = fs.createReadStream(filePath);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let currentLine = 0;
  let linesProcessed = 0;

  for await (const line of rl) {
    if (currentLine >= startLine && currentLine < endLine) {
      // Process line (example: count errors)
      linesProcessed++;
    }
    currentLine++;
    if (currentLine >= endLine) break; // stop when chunk is done
  }

  const endTime = Date.now();
  console.log(
    `[Worker ${process.pid}] Async processing done. Lines: ${linesProcessed}`,
  );
  benchmarkMemoryUsage();

  process.send({ linesProcessed: linesProcessed });

  // Only worker 0 runs sync benchmark
  if (workerId === 0) {
    processFileSync();
  }
}

function processFileSync() {
  console.log(`[Worker ${process.pid}] Starting chunked sync read benchmark`);
  const fd = fs.openSync(filePath, "r");
  const bufferSize = 1024 * 1024; // 1MB
  const buffer = Buffer.alloc(bufferSize);
  let bytesRead;
  const startTime = Date.now();

  do {
    bytesRead = fs.readSync(fd, buffer, 0, bufferSize, null);
    // Optional: process buffer.toString() if needed
  } while (bytesRead > 0);

  fs.closeSync(fd);
  console.log(
    `[Worker ${process.pid}] Chunked sync read done in ${Date.now() - startTime} ms`,
  );
  benchmarkMemoryUsage();
}

processFile();
