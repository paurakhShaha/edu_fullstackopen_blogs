const listHelper = (blogs) =>{
    if(blogs.length === 0) return 0
    if(blogs.length === 1) return blogs[0].likes

    return blogs.map(blog => blog.likes).reduce((accumulator, currentValue) => accumulator + currentValue,0)
}


module.exports = {
  listHelper
}


// const reverse = (string) => {
//   return string
//     .split('')
//     .reverse()
//     .join('')
// }

// const average = (array) => {
//     if(array.length === 0){
//         return 0
//     }
//   const reducer = (sum, item) => {
   
//     return sum + item
//   }

//   return array.reduce(reducer, 0) / array.length
// }

// module.exports = {
//   reverse,
//   average,
// }




