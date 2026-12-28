import mongoose from "mongoose";
import { WORKSPACES_COLLECTION_NAME } from "./workspace.model.js";

const canalSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    descripcion: {
        type: String,
        required: true
    },
    fk_id_espacio_de_trabajo: {
        ref: WORKSPACES_COLLECTION_NAME,
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    fecha_creacion: {
        type: Date,
        default: Date.now
    }
});

export const CANALES_COLLECTION_NAME = "canales";

const Canal = mongoose.model(CANALES_COLLECTION_NAME, canalSchema);

export default Canal;