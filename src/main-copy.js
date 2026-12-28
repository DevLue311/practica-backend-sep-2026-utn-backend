1


import connectMongoDB  from "./configs/mongoBD.config.js"
import express from "express"
import statusRouter from "./routes/status.router.js"
import productsRouter from "./routes/product.router.js"
import { crearProducto } from "./repository/product.repository.js"
import ENVIRONMENT from "./configs/environment.config.js"

const PORT = ENVIRONMENT.PORT
const app = express()//se crea la api de express

app.use(express.json())//middleware q permite q nuestro servidor de express puedas recibir json

app.use("/api/status", statusRouter)
app.use("/api/products", productsRouter)

app.listen(
    PORT, () => {
        console.log(`Aplicacion escuchándose existosamente en el puerto ${PORT}`)
    }
)




async function probar() {
    /*     await connectMongoDB()
    
        const usuarios = await Usuario.find()
        console.log("Usuarios:", usuarios)
    
        const espacios = await EspacioDeTrabajo.find()
        console.log("Espacios:", espacios)
    
        const membresias = await Membresia.find()
        console.log("Membresias:", membresias)
    
        process.exit(0) */

    /* rearMembresia("usuario", "6af47cb774558248df1839f6", "6afafc92af3a9a32efdd1dec") */

    /*     const id_canal= "6afb12ba94e1e0b0afbe9d27"
        const id_miembro = "6afd99888e2d5054987cae45"
        crearMensaje("holaaa", "6afb12ba94e1e0b0afbe9d27", ) */
}



connectMongoDB()


