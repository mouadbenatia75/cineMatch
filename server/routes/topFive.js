const express = require('express');
const { spawn } = require('child_process');
const path = require('path');
const router = express.Router();

const pythonScriptPath = path.resolve(__dirname, '../../main.py')

router.get('/', (req, res) => {
  const pyProcess = spawn('python', [pythonScriptPath, '--top-five'])

  let stdoutData = ''
  let stderrData = ''

  pyProcess.stdout.on('data', (data) => {
    stdoutData += data.toString()
  });

  pyProcess.stderr.on('data', (data) => {
    stderrData += data.toString()
  });

  pyProcess.on('close', (code) => {
    if (code !== 0) {
      return res.status(500).json({ error: stderrData || 'Failed to load top movies' })
    }
    try {
      const parsed = JSON.parse(stdoutData)
      return res.json(parsed)
    } catch (err) {
      return res.status(500).json({ error: 'Invalid JSON from Python script' })
    }
  })
})

module.exports = router