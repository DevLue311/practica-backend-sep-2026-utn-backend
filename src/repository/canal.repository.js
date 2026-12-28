import Canal from "../models/canal.model.js";

export async function crearCanal(titulo, descripcion, id_workspace) {
    return await Canal.create({
        nombre: titulo,
        descripcion: descripcion,
        fk_id_workspace: id_workspace
    });
}

export async function buscarCanalPorId(canal_id) {
    return await Canal
        .findById(canal_id)
        .populate("fk_id_workspace", "title");
}

export async function mostrarCanales() {
    return await Canal.find();
}

export async function eliminarCanalPorId(canal_id) {
    return await Canal.findByIdAndDelete(canal_id);
}

export async function actualizarCanalPorId(canal_id, nuevos_datos) {
    return await Canal.findByIdAndUpdate(
        canal_id,
        nuevos_datos,
        { new: true } // devuelve el dato actualizado
    );
}