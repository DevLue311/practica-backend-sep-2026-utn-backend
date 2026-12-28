import jwt from "jsonwebtoken"
import ENVIRONMENT from "../configs/environment.config.js"
import ServerError from "../utils/serverError.utils.js"

function authMiddleware(request, response, next) {

    const authorization_header = request.headers.authorization

    if (!authorization_header) {
        throw new ServerError("No hay credencial de acceso", 401)
    }

    const access_token = authorization_header.split(" ")[1]

    if (!access_token) {
        throw new ServerError("No hay credencial de acceso", 401)
    }

    try {
        const datos_sesion = jwt.verify(access_token, ENVIRONMENT.JWT_SECRET_KEY)

        request.user = datos_sesion
        next()//lleva al siguiente endpoint, luego del authmiddleware, por ej, sigue la funcion de crear producto
    } catch (error) {
        if (
            error instanceof jwt.JsonWebTokenError
            || error instanceof jwt.TokenExpiredError
            || error instanceof jwt.NotBeforeError
        ) {
            throw new ServerError("token inválido", 401)
        }

        throw error
    }
}

export default authMiddleware
