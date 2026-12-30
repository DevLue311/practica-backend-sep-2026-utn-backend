
import connectMongoDB from "./configs/mongoBD.config.js"
import express from "express"
import statusRouter from "./routes/status.router.js"
import productsRouter from "./routes/product.router.js"
import ENVIRONMENT from "./configs/environment.config.js"
import AuthRouter from "./routes/auth.router.js"
import workspaceRouter from "./routes/workspace.router.js"
import ServerError from "./utils/serverError.utils.js"
import cors from "cors"

const PORT = ENVIRONMENT.PORT
const app = express()
app.use(cors())

app.use(express.json())

app.use("/api/status", statusRouter)
app.use("/api/products", productsRouter)
app.use("/api/auth", AuthRouter)
app.use("/api/workspaces", workspaceRouter)


app.use(
    (error, request, response, next) => {
        // Si la respuesta ya fue enviada, no se pueden escribir headers de nuevo.
        // Se delega al manejador por defecto de Express para no romper el proceso.
        if (response.headersSent) {
            return next(error)
        }

        if (error instanceof ServerError) {
            return response.status(error.status).json({
                ok: false,
                message: error.message
            })
        }

        // Error de clave duplicada de MongoDB
        if (error.code === 11000) {
            const campo = Object.keys(error.keyValue || {})[0] || "campo"
            return response.status(409).json({
                ok: false,
                message: `Ya existe un registro con el mismo valor en "${campo}"`
            })
        }

        // ID con formato inválido para MongoDB (CastError)
        if (error.name === "CastError") {
            return response.status(400).json({
                ok: false,
                message: `El valor "${error.value}" no es válido para "${error.path}"`
            })
        }

        // Errores de cliente generados por middleware (ej: JSON mal formado en el body)
        if (error.status >= 400 && error.status < 500) {
            return response.status(error.status).json({
                ok: false,
                message: error.message
            })
        }

        console.error("Hubo un error ", error)
        console.error("[SERVER ERROR]: ", error.message)

        return response.status(500).json({
            ok: false,
            message: "Error interno del servidor"
        })
    }
)

app.listen(
    PORT, () => {
        console.log(`Aplicacion escuchándose existosamente en el puerto ${PORT}`)
    }
)


/* mailerTransport.sendMail({
    to: "eyelenm@outlook.com",
    fromt:ENVIRONMENT.GMAIL_USERNAME,
    subject: "mail de prueba",
    html: `
        <h1> Correo de prueba </h1>
    `
}) */



async function probar() {

    /* rearMembresia("usuario", "6af47cb774558248df1839f6", "6afafc92af3a9a32efdd1dec") */

    /*     const id_canal= "6afb12ba94e1e0b0afbe9d27"
        const id_miembro = "6afd99888e2d5054987cae45"
        crearMensaje("holaaa", "6afb12ba94e1e0b0afbe9d27", ) */
}



connectMongoDB()


/* cambios */

console.log(ENVIRONMENT.MONGO_DB_URL)