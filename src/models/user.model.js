import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    email_verificado:{
        type: Boolean,
        default: false
    },
    token_verificacion: {
        type: String,
        default: null
    },
    token_reset_password_hash: {
        type: String,
        default: null
    },
    password: {
        type: String,
        required: true
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
})

export const USUARIOS_COLLECTION_NAME = "usuarios"

const Usuario = mongoose.model(USUARIOS_COLLECTION_NAME, userSchema)

export default Usuario