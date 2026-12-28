import express from "express"
import authController from "../controllers/auth.controller.js"

const AuthRouter = express.Router()

AuthRouter.post(
    "/register",
    authController.register
)

AuthRouter.post(
    "/login",
    authController.login
)

AuthRouter.get(
    "/verify-email/:verification_token",
    authController.verifyEmail
)

AuthRouter.post(
    "/resend-verification-email",
    authController.resendVerificationEmail
)

AuthRouter.post(
    "/forgot-password",
    authController.forgotPassword
)

AuthRouter.post(
    "/reset-password/:reset_token",
    authController.resetPassword
)

export default AuthRouter
