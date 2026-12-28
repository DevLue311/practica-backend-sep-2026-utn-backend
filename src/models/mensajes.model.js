import mongoose from "mongoose";
import { CANALES_COLLECTION_NAME } from "./canal.model.js";
import { MEMBRESIAS_COLLECTION_NAME } from "./membresias.model.js";


const mensajeSchema = new mongoose.Schema({
    contenido: {
        type: String,
        required: true
    },

    fecha_creacion: {
        type: Date,
        default: Date.now
    },

    fk_id_canal: {
        ref: CANALES_COLLECTION_NAME,
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    fk_id_membresia: {
        ref: MEMBRESIAS_COLLECTION_NAME,
        type: mongoose.Schema.Types.ObjectId,
        required: true
    }

});

export const MENSAJES_COLLECTION_NAME = "mensajes";

const Mensaje = mongoose.model(MENSAJES_COLLECTION_NAME, mensajeSchema);

export default Mensaje;