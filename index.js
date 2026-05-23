const app = require('./app')
const logger = require('./utils/logger')
const{port} = require('./utils/config')

app.listen(port, (err) => {
    if(err){
        logger.error(err)
    }
  logger.info(`Server running on port ${port}`)

  
})