const express = require("express")
const Blog =require('../models/blog.js')
const createErrorObject = require('../utils/error.js')
const Users = require("../models/users.js")
const jwt = require('jsonwebtoken')
const { userExtractor } = require("../utils/middleware.js")
require('dotenv').config()

const blogRouter = express.Router()




blogRouter.get('/blogs', async(request, response ,next) => {
  const blogs = await Blog.find({}).populate('user',{ username: 1, name: 1 })
  response.json(blogs)
})
blogRouter.get('/blogs/:id', async(request, response,next) => {
  const id = request.params.id
  const blogs = await Blog.findById(id)
  if(!blogs)  createErrorObject("No BLogs found with this id","ContentMissing",next)
  return response.json(blogs)
})


blogRouter.post('/blogs', userExtractor,async (request, response, next) => {
  try {
    const user = request.user
    if (!user) {
      return response.status(400).json({
        error: 'UserId missing or not valid'
      })
    }
    if (
      !request.body.title ||
      !request.body.url ||
      !request.body.author
    ) {
      return createErrorObject(
        'No content found',
        'ContentMissing',
        next
      )
    }
    const blog = new Blog({
      ...request.body,
      user: user._id
    })
    const savedBlog = await blog.save()
    user.blogs = user.blogs.concat(savedBlog._id)
    await user.save()
    response.status(201).json(savedBlog)
  } catch (error) {
    next(error)
  }
})

blogRouter.delete('/blogs/:id',userExtractor, async(request, response , next) => {
  const user = request.user
  if(user === null)  return createErrorObject("No User Found in the database with this token","WrongParameter",next)
  const id = request.params.id 
  const blogs = await Blog.findById(id)
  
  if(blogs === null )  return createErrorObject("No id Found in the database","WrongParameter",next)
  console.log(user.id.toString())
  console.log(blogs.user.toString())
  if(blogs.user.toString() !== user.id.toString()) return createErrorObject("Invalid Creds","AuthError",next)
  
  await Blog.findByIdAndDelete(id)
  response.status(204).end()
})

blogRouter.put('/blogs/:id',async(request, response,next) => {
 
  const id = request.params.id
  const body = request.body
  if(!body || !body.likes)  createErrorObject("No Resources found in body","ContentMissing",next)
 
  const blog = await Blog.findById(id)
  if(blog === null)  createErrorObject("No id Found in the database","WrongParameter",next)
  blog.likes = body.likes || blog.likes
  const res = await blog.save()
  response.status(200).json(res)
})


module.exports = blogRouter