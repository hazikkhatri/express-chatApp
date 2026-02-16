import conn from './config/db.js'
import app from './app.js'

const PORT = 3000

await conn().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
})  