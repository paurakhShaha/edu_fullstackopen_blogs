const assert = require('assert')
const { test, after, beforeEach, describe } = require('node:test')
const mongoose = require('mongoose')
const app = require('../app')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const Users = require('../models/users')

const api = supertest(app)

describe("Test User API", () => {
    beforeEach(async () => {
        await Users.deleteMany({})

        const hashedPassword = await bcrypt.hash("sekret", 10)

        const newUser = new Users({
            username: "test1",
            name: "test test",
            passwordHash: hashedPassword
        })

        await newUser.save()
    })

    test('test if user is added to database', async () => {
        const newUser = {
            username: "test2",
            name: "test test2",
            password: "gsarhsrhsf"
        }

        await api
            .post('/api/users')
            .send(newUser)
            .expect(201)
            .expect('Content-Type', /application\/json/)
    })
    test('test if user has valid cred', async () => {
        const newUser = {
            username: "te",
            name: "test test2",
            password: "gs"
        }

        await api
            .post('/api/users')
            .send(newUser)
            .expect(400)
            .expect('Content-Type', /application\/json/)
    })
})

after(async () => {
    await mongoose.connection.close()
})