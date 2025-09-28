const cluster = require("cluster");
const os = require("os");
const numCPUs = os.cpus().length;

if (cluster.isMaster) {
  console.log(`Master ${process.pid} is running`);
  console.log(`Forking ${numCPUs} workers...`);

  let totalLines = 0;
  let finishedWorkers = 0;

  for (let i = 0; i < numCPUs; i++) {
    const worker = cluster.fork({ WORKER_ID: i });

    // Collect results from workers
    worker.on("message", (msg) => {
      if (msg.linesProcessed) {
        totalLines += msg.linesProcessed;
      }
    });

    worker.on("exit", () => {
      finishedWorkers++;
      if (finishedWorkers === numCPUs) {
        console.log(
          `All workers finished. Total lines processed: ${totalLines}`,
        );
      }
    });
  }
} else {
  require("./worker");
}
