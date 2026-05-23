const userRouter = require("express").Router()
const Users = require('../models/users')
const Blogs = require('../models/blog')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')


userRouter.get('/' ,async(request , response) => {
    const data =  await Users
    .find({}).populate('blogs')
    response.json(data)
})

userRouter.post('/' , async(request , response) => {
    
    const body = request.body
    if(body.name ,body.password ,body.username){
        if(body.username.length > 2 && body.password.length > 2 ){
            const hasedPassword = (await bcrypt.hash(body.password , 10)).toString()
            body.passwordHash = hasedPassword
            delete body.password
            const user = new  Users(body)
            const res = await user.save()
            return response.status(201).json(res)
        }
         return response.status(400).json({
            error: 'content length must be greater than 3'
         })
    }
    return response.status(401).json({
        error: 'content missing'
        })
})



module.exports = userRouter