const assert = require('assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const Blogs = require('../models/blog')
const app = require('../app')
const supertest = require('supertest')
const helper = require('./test_helper')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const User = require('../models/users')

require('dotenv').config()   // ← Important: Load environment variables

const api = supertest(app)

let token
let testUser
beforeEach(async () => {
  await Blogs.deleteMany({})
  await User.deleteMany({})


  const passwordHash = await bcrypt.hash('testpassword', 10)
  testUser = new User({
    username: "test1",
    name: "Test User",
    passwordHash
  })
  await testUser.save()

 
  token = jwt.sign(
    { username: testUser.username, id: testUser._id.toString() },
    process.env.PRIVATE_KEY
  )

  await Blogs.insertMany(helper.blogList)
})

describe("Testing GET API", () => {
  test("Get all element for database", async () => {
    const blogs = await api.get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(blogs.body.length, 2)
  })

  test("has id property", async () => {
    const blogs = await api.get('/api/blogs')
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(Object.hasOwn(blogs.body[0], 'id'), true)
    assert.strictEqual(Object.hasOwn(blogs.body[1], 'id'), true)
  })
})

describe("Testing POST API", () => {
  test("test post api", async () => {
    const newBlog = {
      title: "test5",
      author: "test5",
      url: "test5",
      likes: 5
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const getBlogs = await api.get('/api/blogs').expect(200)
    const titles = getBlogs.body.map(b => b.title)

    assert.strictEqual(getBlogs.body.length, helper.blogList.length + 1)
    assert(titles.includes("test5"))
  })

  test("test post if likes field is empty", async () => {
    const newBlog = {
      title: "test6",
      author: "test6",
      url: "test6"
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    const getBlogs = await api.get('/api/blogs').expect(200)
    const added = getBlogs.body.find(b => b.title === "test6")
    assert.strictEqual(added.likes, 0)
  })

  test("test post if title is empty", async () => {
    const newBlog = {
      author: "test7",
      url: "test7"
    }

    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })
})

describe('Test for put API', () => {
  const blog = { likes: 999 }

  test("if id is wrong", async () => {
    const nonExistingId = await helper.nonExistingId()
    await api.put(`/api/blogs/${nonExistingId}`).send(blog).expect(400)
  })

  test("if id is malformatted", async () => {
    const malformattedId = "afbsrgsohsbn"
    await api.put(`/api/blogs/${malformattedId}`).send(blog).expect(400)
  })

  test("if body is missing likes property", async () => {
    const blogs = await helper.blogsInDb()
    const id = blogs[0].id
    await api.put(`/api/blogs/${id}`).send({}).expect(400)
  })

  test("successful update", async () => {
    const blogs = await helper.blogsInDb()
    const id = blogs[0].id

    const res = await api
      .put(`/api/blogs/${id}`)
      .send(blog)
      .expect(200)
      .expect('Content-Type', /application\/json/)

    assert.strictEqual(res.body.likes, 999)
  })
})

describe('Test for delete API', () => {
  test("if id is wrong", async () => {
    const nonExistingId = await helper.nonExistingId()
    await api
      .delete(`/api/blogs/${nonExistingId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
  })

  test("if id is malformatted", async () => {
    const malformattedId = "afbsrgsohsbn"
    await api
      .delete(`/api/blogs/${malformattedId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(400)
  })

 test("if delete was successful", async () => {
 
  const blogsAtStart = await helper.blogsInDb()
  const blogToDelete = blogsAtStart[0]

  const testUser = await User.findOne({})  
  blogToDelete.user = testUser._id

  await Blogs.findByIdAndUpdate(blogToDelete.id, { user: testUser._id })

  
  await api
    .delete(`/api/blogs/${blogToDelete.id}`)
    .set('Authorization', `Bearer ${token}`)  
    .expect(204)

 
  const blogsAtEnd = await helper.blogsInDb()
  assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1)

})
})

after(async () => {
  await mongoose.connection.close()
})