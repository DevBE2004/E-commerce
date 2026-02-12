const express = require('express')
require('dotenv').config()
const dbConnect = require('./config/dbconnect')
const router = require('./routes')
const cookieParser = require('cookie-parser')
const cors = require('cors')

const app = express()
app.use(cookieParser())
const port = process.env.PORT || 5000
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(
  cors({
    origin: true,
    credentials: true,
  }),
)
dbConnect()

router(app)

app.listen(port, () => {
  console.log('Example app listening on port ' + port)
})
