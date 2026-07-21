import app from './src/app.js'
import config from './src/config/config.js'

const server = async ()=>{
    try{
        app.listen(config.PORT, ()=>{
            console.log(`Listening on http://localhost:${config.PORT}`)
        })
    }catch(error){
        console.error(error.message);
    }
}

server();