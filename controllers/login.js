const loginRouter = require('express').Router()
const Users = require('../models/users')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
require('dotenv').config()

loginRouter.post("/user",async(request ,response) => {
    const {username , password} = request.body
    const user = await Users.findOne({username})
    if (user === null) {
        return response.status(401).json({
        error: 'invalid username'
        })
    }
    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash)
    if (!isPasswordCorrect) {
        return response.status(401).json({
        error: 'invalid password'
        })
    }
    const newUser = {
        username :  username,
        id : user.id
    }
    const token = jwt.sign(newUser,process.env.PRIVATE_KEY,{expiresIn : 60*60})
    response.status(201).send({ token, username: user.username, name: user.name })

})

module.exports = loginRouter