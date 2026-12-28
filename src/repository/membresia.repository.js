import Membresia from "../models/membresias.model.js";

export async function crearMembresia(rol, id_usuario, id_workspace) {
    return await Membresia.create({
        rol: rol,
        fk_id_usuario: id_usuario,
        fk_id_workspace: id_workspace
    });
}

export async function obtenerMembresiasPorWorkspace(id_workspace) {
    const result = await Membresia
        .find({ fk_id_workspace: id_workspace })
        .populate("fk_id_usuario", "nombre email");

    return result;
}

export async function obtenerMembresiasPorUsuario(id_usuario) {
    return await Membresia
        .find({ fk_id_usuario: id_usuario })
        .populate("fk_id_workspace", "title description created_at");
}

export async function obtenerMembresiasPorWorkspaces(ids_workspaces) {
    return await Membresia
        .find({ fk_id_workspace: { $in: ids_workspaces } })
        .populate("fk_id_usuario", "nombre");
}