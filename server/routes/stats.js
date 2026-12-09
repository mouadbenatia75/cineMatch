const express = require("express");
const { spawn } = require("child_process");
const path = require("path");
const router = express.Router();

const pythonScriptPath = path.resolve(__dirname, "../../main.py");
let memoryStatsCache = null;

router.get("/", (req, res) => {
  if (memoryStatsCache) {
    return res.json(memoryStatsCache)
  }

  const pyProcess = spawn("python", [pythonScriptPath, "--stats"])

  let stdoutData = ""
  let stderrData = ""

  pyProcess.stdout.on("data", (data) => {
    stdoutData += data.toString();
  })

  pyProcess.stderr.on("data", (data) => {
    stderrData += data.toString();
  })

  pyProcess.on("close", (code) => {
    if (res.headersSent) return;

    if (code !== 0) {
      console.error("Python --stats stderr:", stderrData);
      return res.status(500).json({
        error: stderrData.trim() || `Python exited with code ${code}`,
      })
    }

    try {
      const parsed = JSON.parse(stdoutData.trim());
      memoryStatsCache = parsed;
      return res.json(parsed);
    } catch (err) {
      console.error("Invalid JSON from Python:", stdoutData);
      return res.status(500).json({
        error: "Invalid JSON returned from Python script",
        details: stdoutData.trim(),
      })
    }
  })
})

module.exports = router