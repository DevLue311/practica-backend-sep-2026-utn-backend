import { createHash } from "node:crypto"
import jwt from "jsonwebtoken"
import ENVIRONMENT from "../configs/environment.config.js"
import mailerTransport from "../configs/mailer.config.js"
import { actualizarUsuarioPorId } from "../repository/user.repository.js"

const URL_FRONTEND = (
    process.env.URL_FRONTEND || "https://TU-FRONTEND.vercel.app"
).replace(/\/+$/, "")
const RESET_PASSWORD_TOKEN_EXPIRATION = "1h"

export function generarTokenVerificacion(usuario) {
    return jwt.sign(
        {
            email: usuario.email,
            id: usuario._id,
            purpose: "email_verification"
        },
        ENVIRONMENT.JWT_SECRET_KEY
    )
}

export function generarTokenResetPassword(usuario) {
    return jwt.sign(
        {
            email: usuario.email,
            id: usuario._id,
            purpose: "password_reset"
        },
        ENVIRONMENT.JWT_SECRET_KEY,
        { expiresIn: RESET_PASSWORD_TOKEN_EXPIRATION }
    )
}

export function hashToken(token) {
    return createHash("sha256").update(token).digest("hex")
}

function escaparHtml(texto) {
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;")
}

function generarHtmlCorreoVerificacion(nombre, url_verificacion) {
    const nombreSeguro = escaparHtml(nombre)
    const urlSegura = escaparHtml(url_verificacion)

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Confirma tu correo electrónico</title>
    <style>
        @media (max-width: 480px) {
            .email-wrapper {
                padding: 20px 12px !important;
            }

            .email-content {
                padding-left: 24px !important;
                padding-right: 24px !important;
            }

            .email-title {
                font-size: 24px !important;
            }

            .email-button {
                display: block !important;
                width: 100% !important;
                box-sizing: border-box !important;
                text-align: center !important;
            }
        }
    </style>
</head>
<body style="margin:0; padding:0; background-color:#F8F8F8; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
        Confirma tu correo electrónico para activar tu cuenta de Slack.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background-color:#F8F8F8; border-collapse:collapse;">
        <tr>
            <td align="center" class="email-wrapper" style="padding:40px 16px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:600px; background-color:#FFFFFF; border:1px solid #E8E8E8; border-radius:8px; border-collapse:separate; overflow:hidden;">
                    <tr>
                        <td class="email-content" style="padding:32px 40px 0 40px;">
                            <div style="font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; font-size:28px; font-weight:700; line-height:1; letter-spacing:-0.5px; color:#4A154B;">
                                slack
                            </div>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px; border-collapse:collapse;">
                                <tr>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#36C5F0; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#2EB67D; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#ECB22E; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#E01E5A; font-size:0; line-height:0;">&nbsp;</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td class="email-content" style="padding:28px 40px 0 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; color:#1D1C1D;">
                            <h1 class="email-title" style="margin:0; font-size:28px; font-weight:700; line-height:1.25; letter-spacing:-0.25px; color:#1D1C1D;">
                                Confirma tu correo electrónico
                            </h1>

                            <p style="margin:20px 0 0 0; font-size:16px; line-height:1.6; color:#1D1C1D;">
                                Hola, ${nombreSeguro}:
                            </p>

                            <p style="margin:12px 0 0 0; font-size:16px; line-height:1.6; color:#1D1C1D;">
                                Gracias por registrarte en Slack. Para activar tu cuenta y empezar a usar tu espacio de trabajo, confirmá tu dirección de correo electrónico.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td class="email-content" style="padding:28px 40px 0 40px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
                                <tr>
                                    <td align="center" bgcolor="#611F69" style="border-radius:6px; border-bottom:3px solid #3F0E40;">
                                        <a class="email-button" href="${urlSegura}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:14px 24px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; font-size:16px; font-weight:700; line-height:1.25; color:#FFFFFF; text-decoration:none; border-radius:6px;">
                                            Verificar correo electrónico
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td class="email-content" style="padding:28px 40px 0 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background-color:#F8F8F8; border-radius:6px; border-collapse:separate;">
                                <tr>
                                    <td style="padding:16px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                                        <p style="margin:0; font-size:14px; line-height:1.6; color:#616061;">
                                            Si el botón no funciona, copiá y pegá este enlace en tu navegador:
                                        </p>
                                        <p style="margin:8px 0 0 0; font-size:13px; line-height:1.5; word-break:break-all;">
                                            <a href="${urlSegura}" target="_blank" rel="noopener noreferrer" style="color:#1264A3; text-decoration:underline;">${urlSegura}</a>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td class="email-content" style="padding:24px 40px 32px 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <p style="margin:0; font-size:14px; line-height:1.6; color:#616061;">
                                Si no solicitaste este correo, podés ignorarlo con seguridad. Tu cuenta no se activará hasta que confirmes tu dirección.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td class="email-content" style="padding:24px 40px; background-color:#FAFAFA; border-top:1px solid #E8E8E8; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <p style="margin:0; font-size:12px; line-height:1.6; color:#616061;">
                                Este correo fue enviado por Slack como parte del proceso de verificación de tu cuenta.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
}

function generarTextoCorreoVerificacion(nombre, url_verificacion) {
    return `Hola, ${nombre}:

Gracias por registrarte en Slack. Para activar tu cuenta, confirmá tu dirección de correo electrónico ingresando a este enlace:

${url_verificacion}

Si no solicitaste este correo, podés ignorarlo con seguridad.

Este correo fue enviado por Slack como parte del proceso de verificación de tu cuenta.`
}

export async function enviarCorreoVerificacion(usuario) {
    const token_de_verificacion = generarTokenVerificacion(usuario)
    const url_verificacion = `${URL_FRONTEND}/email-verified/${token_de_verificacion}`

    await actualizarUsuarioPorId(usuario._id, {
        token_verificacion: token_de_verificacion
    })

    await mailerTransport.sendMail({
        to: usuario.email,
        from: ENVIRONMENT.GMAIL_USERNAME,
        subject: "Confirma tu correo electrónico de Slack",
        html: generarHtmlCorreoVerificacion(usuario.nombre, url_verificacion),
        text: generarTextoCorreoVerificacion(usuario.nombre, url_verificacion)
    })

    return token_de_verificacion
}

function generarHtmlRecuperacionPassword(nombre, url_reset_password) {
    const nombreSeguro = escaparHtml(nombre)
    const urlSegura = escaparHtml(url_reset_password)

    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Restablecé tu contraseña</title>
</head>
<body style="margin:0; padding:0; background-color:#F8F8F8; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%;">
    <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
        Restablecé la contraseña de tu cuenta de Slack.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background-color:#F8F8F8; border-collapse:collapse;">
        <tr>
            <td align="center" style="padding:40px 16px;">
                <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%; max-width:600px; background-color:#FFFFFF; border:1px solid #E8E8E8; border-radius:8px; border-collapse:separate; overflow:hidden;">
                    <tr>
                        <td style="padding:32px 40px 0 40px;">
                            <div style="font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; font-size:28px; font-weight:700; line-height:1; letter-spacing:-0.5px; color:#4A154B;">
                                slack
                            </div>
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px; border-collapse:collapse;">
                                <tr>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#36C5F0; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#2EB67D; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#ECB22E; font-size:0; line-height:0;">&nbsp;</td>
                                    <td width="10" height="3" style="width:10px; height:3px; background-color:#E01E5A; font-size:0; line-height:0;">&nbsp;</td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:28px 40px 0 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; color:#1D1C1D;">
                            <h1 style="margin:0; font-size:28px; font-weight:700; line-height:1.25; letter-spacing:-0.25px; color:#1D1C1D;">
                                Restablecé tu contraseña
                            </h1>

                            <p style="margin:20px 0 0 0; font-size:16px; line-height:1.6; color:#1D1C1D;">
                                Hola, ${nombreSeguro}:
                            </p>

                            <p style="margin:12px 0 0 0; font-size:16px; line-height:1.6; color:#1D1C1D;">
                                Recibimos una solicitud para restablecer la contraseña de tu cuenta de Slack. Hacé clic en el siguiente botón para elegir una nueva contraseña.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:28px 40px 0 40px;">
                            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
                                <tr>
                                    <td align="center" bgcolor="#611F69" style="border-radius:6px; border-bottom:3px solid #3F0E40;">
                                        <a href="${urlSegura}" target="_blank" rel="noopener noreferrer" style="display:inline-block; padding:14px 24px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif; font-size:16px; font-weight:700; line-height:1.25; color:#FFFFFF; text-decoration:none; border-radius:6px;">
                                            Restablecer mi contraseña
                                        </a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:28px 40px 0 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background-color:#F8F8F8; border-radius:6px; border-collapse:separate;">
                                <tr>
                                    <td style="padding:16px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                                        <p style="margin:0; font-size:14px; line-height:1.6; color:#616061;">
                                            Si el botón no funciona, copiá y pegá este enlace en tu navegador:
                                        </p>
                                        <p style="margin:8px 0 0 0; font-size:13px; line-height:1.5; word-break:break-all;">
                                            <a href="${urlSegura}" target="_blank" rel="noopener noreferrer" style="color:#1264A3; text-decoration:underline;">${urlSegura}</a>
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:24px 40px 32px 40px; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <p style="margin:0; font-size:14px; line-height:1.6; color:#616061;">
                                Este enlace vence en 1 hora y solo puede usarse una vez. Si no solicitaste este correo, podés ignorarlo con seguridad: tu contraseña no cambiará.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:24px 40px; background-color:#FAFAFA; border-top:1px solid #E8E8E8; font-family:'Slack-Lato', Lato, 'Noto Sans', Helvetica, Arial, sans-serif;">
                            <p style="margin:0; font-size:12px; line-height:1.6; color:#616061;">
                                Este correo fue enviado por Slack como parte del proceso de recuperación de tu contraseña.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
}

function generarTextoRecuperacionPassword(nombre, url_reset_password) {
    return `Hola, ${nombre}:

Recibimos una solicitud para restablecer la contraseña de tu cuenta de Slack. Para elegir una nueva contraseña, abrí este enlace:

${url_reset_password}

Este enlace vence en 1 hora y solo puede usarse una vez. Si no solicitaste este correo, podés ignorarlo con seguridad: tu contraseña no cambiará.

Este correo fue enviado por Slack como parte del proceso de recuperación de tu contraseña.`
}

export async function enviarCorreoRecuperacionPassword(usuario) {
    const token_reset_password = generarTokenResetPassword(usuario)
    const url_reset_password = `${URL_FRONTEND}/reset-password/${token_reset_password}`

    await actualizarUsuarioPorId(usuario._id, {
        token_reset_password_hash: hashToken(token_reset_password)
    })

    await mailerTransport.sendMail({
        to: usuario.email,
        from: ENVIRONMENT.GMAIL_USERNAME,
        subject: "Restablecé tu contraseña de Slack",
        html: generarHtmlRecuperacionPassword(usuario.nombre, url_reset_password),
        text: generarTextoRecuperacionPassword(usuario.nombre, url_reset_password)
    })

    return token_reset_password
}
