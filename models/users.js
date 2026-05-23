const mongoose = require("mongoose")


const userSchema = new mongoose.Schema({
  username: {type : String,  required: true},
  name: {type : String,  required: true},
  passwordHash: {type : String,  required: true},
  blogs: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Blogs',
      default:[]
    }
  ],
})
userSchema.set("toJSON",{transform : (document , returnedObject ) => {
    returnedObject.id = document._id.toString() 
   delete returnedObject._id
   delete returnedObject.__v
   delete returnedObject.passwordHash

}})

const Users = new mongoose.model("Users" , userSchema)

module.exports = Users