require('dotenv').config()

const mongoUrl = process.env.MONGO_URI;
const port = process.env.PORT;
const mongoTestUrl = process.env.MONGO_URI_TEST

module.exports ={mongoUrl , port,mongoTestUrl}