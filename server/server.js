require('dotenv').config()
const express = require('express')
const app = express()
const port = process.env.PORT || 3000
const cors = require('cors')


app.use(cors())
app.use(express.json())


app.get('/', (req, res) => {
  res.send('Hello World!')
})

const recommendationRoutes = require('./routes/recommendation')
const topFiveRoutes = require('./routes/topFive')
const statsRoutes = require('./routes/stats')

app.use('/stats', statsRoutes)
app.use('/stats', require('./routes/stats'))
app.use('/top-five', topFiveRoutes)
app.use('/recommendation', recommendationRoutes)

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
});