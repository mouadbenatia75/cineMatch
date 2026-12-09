const express = require('express')
const {spawn} = require('child_process')
const path = require('path')
const router = express.Router()

router.get('/', (req, res) => {
  const movieTitle = req.query.title
  if(!movieTitle) {
    return res.status(400).json({ error: 'Movie title is required' })
  }
  const scriptPath = path.join(__dirname, '../../main.py')
  const pythonProcess = spawn('python', [scriptPath, movieTitle])
  let dataString = ''
  let errorString = ''
  pythonProcess.stdout.on('data', (data) => {
    dataString += data.toString()
  })
  pythonProcess.stderr.on('data', (data) => {
    errorString += data.toString()
  })
  pythonProcess.on('close', (code) => {
    if (errorString) {
      return res.status(500).json({ error: errorString })
    }
    try {
      const result = JSON.parse(dataString)
      res.json(result)
    } catch (error) {
      res.status(500).json({ error: 'Error parsing recommendation data' })
    }
  })
  pythonProcess.on('error', (err) => {
  console.error('Failed to start Python process:', err);
  res.status(500).json({ error: 'Failed to start Python process' });
})
})

module.exports = router