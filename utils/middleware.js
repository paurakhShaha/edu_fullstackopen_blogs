const logger = require('./logger')
const jwt = require('jsonwebtoken')
const Users = require("../models/users.js")

const errorHandeler = (error ,request , response , next) => {
    logger.error(error.message)

  if (error.name === 'CastError') {
    return response.status(400).send({ error: 'malformatted id' })
  } else if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message })
  }else if (error.name === 'ContentMissing') {
    return response.status(400).json({ error: error.message })
  }else if (error.name === 'ParameterMissing') {
    return response.status(400).json({ error: error.message })
  }else if (error.name === 'WrongParameter') {
    return response.status(400).json({ error: error.message })
  }else if (error.name ===  'JsonWebTokenError') {
    return response.status(401).json({ error: 'token invalid' })
  }else if (error.name ===  'AuthError') {
    return response.status(401).json({ error: error.message })
  } else if (error.name === 'TokenExpiredError') {
    return response.status(401).json({
      error: 'token expired'
    })
  }



  next(error)
}

const unknownEndpoint = (request , response) => {
    return response.status(404).json({msg : "404 error no Resources found in this route"})
}

const requestLogger = (request,response,next) => { 
    console.log(request.method) 
  logger.info('Method:', request.method)
  logger.info('Path:  ', request.path)
  logger.info('Body:  ', request.body)
  logger.info('---')
  next()
} 
const tokenExtractor = (request, response, next) => {
  const authorization = request.get('authorization')

  if (authorization && authorization.startsWith('Bearer ')) {
    request.token = authorization.replace('Bearer ', '')
  } else {
    request.token = null
  }

  next()
}
const userExtractor = async (request, response, next) => {
  try {
    const decodedToken = jwt.verify(request.token,process.env.PRIVATE_KEY)
    if (!decodedToken.id) {
      return response.status(401).json({
        error: 'token invalid'
      })
    }
    const user = await Users.findById(decodedToken.id)
    if (!user) {
      request.user = null
      return next()
    }
    request.user = user
    next()
  } catch (error) {
    next(error)
  }
}
module.exports = {
    requestLogger,
    errorHandeler,
    unknownEndpoint,
    tokenExtractor,
    userExtractor
}