const express = require('express')
const morgan =require('morgan')
const mongoose = require('mongoose')
const logger = require('./utils/logger')
const middleware = require('./utils/middleware')
const blogRouter = require('./controllers/blogs')
const userRouter = require('./controllers/users')
const {mongoUrl ,mongoTestUrl } = require('./utils/config')
const loginRouter = require('./controllers/login')

 
const app = express()
mongoose.connect(process.env.NODE_ENV === 'test' ? mongoTestUrl : mongoUrl, { family: 4 }).then(()=>logger.info("Connected to the server")).catch(() => logger.error("Error connection to server"))
app.use(morgan('tiny'))
app.use(express.json())
app.use(middleware.tokenExtractor)
app.use(middleware.requestLogger)
app.use("/api" ,blogRouter)
app.use('/api/users',userRouter)
app.use('/api/login', loginRouter)

app.use(middleware.unknownEndpoint)
app.use(middleware.errorHandeler)
module.exports = app

