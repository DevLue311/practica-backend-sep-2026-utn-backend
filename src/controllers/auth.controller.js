import fs from "node:fs"
import ENVIRONMENT from "../configs/environment.config.js"
import { actualizarUsuarioPorId, buscarUsuarioPorEmail, crearUsuario } from "../repository/user.repository.js"
import { enviarCorreoRecuperacionPassword, enviarCorreoVerificacion, hashToken } from "../services/auth.service.js"
import ServerError from "../utils/serverError.utils.js"
import { validarEmail, validarStringRequerido } from "../utils/validations.utils.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

class AuthController {

    async register(request, response) {
        const { name, email, password } = request.body || {}

        if (
            !validarStringRequerido(name)
            || !validarStringRequerido(email)
            || !validarStringRequerido(password)
        ) {
            throw new ServerError(
                "Los campos de Email, Name y contraseña son obligatorios",
                400
            )
        }

        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato válido", 400)
        }

        const emailNormalizado = email.trim().toLowerCase()

        const usuarioExistente = await buscarUsuarioPorEmail(emailNormalizado)

        if (usuarioExistente) {
            throw new ServerError("Ya existe un mail con este usuario", 409)
        }

        const passwordProtegida = await bcrypt.hash(password, 12)

        const usuarioCreado = await crearUsuario(name.trim(), emailNormalizado, passwordProtegida)

        await enviarCorreoVerificacion(usuarioCreado)

        return response.status(201).json({
            ok: true,
            message: "Usuario creado correctamente",
            data: {
                user_created: {
                    id: usuarioCreado._id,
                    nombre: usuarioCreado.nombre,
                    email: usuarioCreado.email
                }
            }
        })
    }

    async login(request, response) {
        const { email, password } = request.body || {}

        if (
            !validarStringRequerido(email)
            || !validarStringRequerido(password)
        ) {
            throw new ServerError(
                "Los campos de Email y contraseña son obligatorios",
                400
            )
        }

        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato válido", 400)
        }

        const emailNormalizado = email.trim().toLowerCase()

        const usuario = await buscarUsuarioPorEmail(emailNormalizado)

        if (!usuario) {
            throw new ServerError("Correo o contraseña incorrecta", 404)
        }

        const eslaPasswordCorrecta = await bcrypt.compare(password, usuario.password)

        if (!eslaPasswordCorrecta) {
            throw new ServerError("Correo o contraseña incorrecta", 401)
        }

        const datos_sesion = {
            email: usuario.email,
            nombre: usuario.nombre,
            created_at: usuario.fecha_creacion,
            id: usuario._id
        }

        //firmar un jsonwebtoken
        const access_token = jwt.sign(
            datos_sesion,
            ENVIRONMENT.JWT_SECRET_KEY
        )

        return response.status(200).json({
            ok: true,
            message: "Sesion iniciada con exito",
            data: {
                access_token
            }
        })
    }

    //verificar qle token sea válido (copiar y pegar la jwt verifications
    //tomar el id del token o el mail y buscar al usuario en la db, isno existe es error)
    //verificar q el usuario no tenga su cuenta ya verificado (email veridicado, false o true, en q está?)
    async verifyEmail(request, response) {
        const { verification_token } = request.params

        let payload

        try {
            payload = jwt.verify(
                verification_token,
                ENVIRONMENT.JWT_SECRET_KEY
            )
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

        if (payload.purpose && payload.purpose !== "email_verification") {
            throw new ServerError("token inválido", 401)
        }

        const usuario = await buscarUsuarioPorEmail(payload.email)

        if (!usuario) {
            throw new ServerError("Usuario no encontrado", 404)
        }

        if (usuario.email_verificado) {
            throw new ServerError("El correo electrónico ya fue verificado", 400)
        }

        await actualizarUsuarioPorId(usuario._id, {
            email_verificado: true
        })

        return response.status(200).json({
            ok: true,
            message: "Correo electrónico verificado con éxito"
        })
    }

    async resendVerificationEmail(request, response) {
        const { email } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError("El campo email es obligatorio", 400)
        }

        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato válido", 400)
        }

        const emailNormalizado = email.trim().toLowerCase()
        const log = (data) => {
            const linea = `${new Date().toISOString()} ${JSON.stringify(data)}\n`
            console.log("[resend-debug]", linea.trim())
            try {
                fs.appendFileSync("C:/Users/eyele/AppData/Local/Temp/opencode/resend-debug.log", linea)
            } catch {
                // si falla el log no debe romper el endpoint
            }
        }

        const usuario = await buscarUsuarioPorEmail(emailNormalizado)

        log({
            evento: "resend_solicitado",
            email: emailNormalizado,
            usuarioEncontrado: Boolean(usuario),
            emailVerificado: usuario ? Boolean(usuario.email_verificado) : null,
            idUsuario: usuario ? String(usuario._id) : null
        })

        if (usuario && !usuario.email_verificado) {
            try {
                await enviarCorreoVerificacion(usuario)
                log({ evento: "correo_enviado", email: emailNormalizado })
            } catch (error) {
                log({
                    evento: "error_envio",
                    email: emailNormalizado,
                    code: error.code,
                    responseCode: error.responseCode,
                    message: error.message
                })
                throw error
            }
        }

        return response.status(200).json({
            ok: true,
            message: "Te enviaremos un correo electronico con los pasos para verificar tu cuenta"
        })
    }

    async forgotPassword(request, response) {
        const { email } = request.body || {}

        if (!validarStringRequerido(email)) {
            throw new ServerError("El campo email es obligatorio", 400)
        }

        if (!validarEmail(email)) {
            throw new ServerError("El campo email debe tener un formato válido", 400)
        }

        const emailNormalizado = email.trim().toLowerCase()
        const usuario = await buscarUsuarioPorEmail(emailNormalizado)

        // Respondemos igual exista o no la cuenta para no revelar qué correos están registrados.
        if (usuario) {
            await enviarCorreoRecuperacionPassword(usuario)
        }

        return response.status(200).json({
            ok: true,
            message: "Si existe una cuenta con ese correo, te enviaremos instrucciones para restablecer tu contraseña"
        })
    }

    async resetPassword(request, response) {
        const { reset_token } = request.params
        const { password } = request.body || {}

        if (!validarStringRequerido(password)) {
            throw new ServerError("La contraseña es obligatoria", 400)
        }

        if (password.length < 8) {
            throw new ServerError("La contraseña debe tener al menos 8 caracteres", 400)
        }

        let payload

        try {
            payload = jwt.verify(
                reset_token,
                ENVIRONMENT.JWT_SECRET_KEY
            )
        } catch (error) {
            if (error instanceof jwt.TokenExpiredError) {
                throw new ServerError("Las instrucciones para restablecer la contraseña expiraron", 401)
            }

            if (
                error instanceof jwt.JsonWebTokenError
                || error instanceof jwt.NotBeforeError
            ) {
                throw new ServerError("token inválido", 401)
            }

            throw error
        }

        if (payload.purpose !== "password_reset") {
            throw new ServerError("token inválido", 401)
        }

        const usuario = await buscarUsuarioPorEmail(payload.email)

        if (
            !usuario
            || !usuario.token_reset_password_hash
            || usuario.token_reset_password_hash !== hashToken(reset_token)
        ) {
            throw new ServerError("Las instrucciones para restablecer la contraseña no son válidas o ya fueron utilizadas", 401)
        }

        const passwordProtegida = await bcrypt.hash(password, 12)

        await actualizarUsuarioPorId(usuario._id, {
            password: passwordProtegida,
            token_reset_password_hash: null
        })

        return response.status(200).json({
            ok: true,
            message: "Tu contraseña se actualizó correctamente. Serás redirigido al inicio de sesión en 3 segundos.",
            data: {
                redirect_to: "/login",
                redirect_in_ms: 3000
            }
        })
    }
}

const authController = new AuthController()
export default authController
