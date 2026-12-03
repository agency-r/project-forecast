function readFileSync() {
  throw new Error("fs is not available in the browser");
}

module.exports = { readFileSync };
