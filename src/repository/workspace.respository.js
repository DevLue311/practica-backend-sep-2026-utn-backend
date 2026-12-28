import mongoose from "mongoose";
import Workspace, { WORKSPACES_COLLECTION_NAME } from "../models/workspace.model.js";
import Membresia, { MEMBRESIAS_COLLECTION_NAME } from "../models/membresias.model.js";
import { USUARIOS_COLLECTION_NAME } from "../models/user.model.js";

export async function crearWorkspace(title, description) {
    return await Workspace.create({
        title: title,
        description: description
    });
}

export async function crearMembresiaWorkspace(workspaceId, userId, rol = "dueño") {
    return await Membresia.create({
        fk_id_workspace: workspaceId,
        fk_id_usuario: userId,
        rol: rol
    });
}

export async function buscarWorkspacePorId(workspace_id) {
    return await Workspace.findById(workspace_id);
}

export async function mostrarWorkspaces() {
    return await Workspace.find();
}

export async function eliminarWorkspacePorId(workspace_id) {
    return await Workspace.findByIdAndDelete(workspace_id);
}

export async function actualizarWorkspacePorId(workspace_id, nuevos_datos) {
    return await Workspace.findByIdAndUpdate(
        workspace_id,
        nuevos_datos,
        { new: true } // devuelve el dato actualizado
    );
}

export async function obtenerWorkspacesConMembresiasPorUsuario(id_usuario) {
    const usuarioId = new mongoose.Types.ObjectId(id_usuario);

    return await Membresia.aggregate([
        { $match: { fk_id_usuario: usuarioId } },
        {
            $lookup: {
                from: WORKSPACES_COLLECTION_NAME,
                localField: "fk_id_workspace",
                foreignField: "_id",
                as: "workspace"
            }
        },
        { $unwind: "$workspace" },
        {
            $lookup: {
                from: MEMBRESIAS_COLLECTION_NAME,
                let: { workspaceId: "$fk_id_workspace" },
                pipeline: [
                    { $match: { $expr: { $eq: ["$fk_id_workspace", "$$workspaceId"] } } },
                    {
                        $facet: {
                            total: [{ $count: "count" }],
                            miembros: [
                                { $sort: { _id: 1 } },
                                { $limit: 5 },
                                {
                                    $lookup: {
                                        from: USUARIOS_COLLECTION_NAME,
                                        localField: "fk_id_usuario",
                                        foreignField: "_id",
                                        as: "usuario"
                                    }
                                },
                                { $unwind: "$usuario" },
                                { $project: { _id: 0, nombre: "$usuario.nombre" } }
                            ]
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            miembros_count: { $ifNull: [{ $arrayElemAt: ["$total.count", 0] }, 0] },
                            miembros: "$miembros.nombre"
                        }
                    }
                ],
                as: "membresiasInfo"
            }
        },
        { $unwind: { path: "$membresiasInfo", preserveNullAndEmptyArrays: true } },
        {
            $project: {
                _id: 0,
                id: "$workspace._id",
                title: "$workspace.title",
                description: "$workspace.description",
                created_at: "$workspace.created_at",
                rol: "$rol",
                miembros_count: { $ifNull: ["$membresiasInfo.miembros_count", 0] },
                miembros: { $ifNull: ["$membresiasInfo.miembros", []] }
            }
        }
    ]);
}