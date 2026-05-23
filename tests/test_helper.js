const Blogs = require('../models/blog')
const blogList =[
    {
       title: "test",
        author: "test",
        url: "test",
        likes: 5,
    },
    {
        title: "Test2",
        author: "test2",
        url: "test2",
        likes: 6
    },
]

const nonExistingId = async() => {
    const blog = new Blogs({
        title: "Test3",
        author: "test3",
        url: "test3",
        likes: 23
    })
    const returnedblog = await blog.save()
    await returnedblog.deleteOne()
    return returnedblog._id.toString()
}

const blogsInDb = async() => {
    const res = await Blogs.find({}).populate('user',{ username: 1, name: 1 })
    const blogs = res.map(blog => blog.toJSON())
    return blogs
}

module.exports = {
    blogsInDb,blogList,nonExistingId
}