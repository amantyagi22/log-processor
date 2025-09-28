function benchmarkMemoryUsage() {
  const used = process.memoryUsage();
  console.log(
    `Memory Usage (MB) - RSS: ${(used.rss / 1024 / 1024).toFixed(2)}, HeapUsed: ${(used.heapUsed / 1024 / 1024).toFixed(2)}`,
  );
}

module.exports = { benchmarkMemoryUsage };
