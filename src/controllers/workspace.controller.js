import { crearWorkspace, obtenerWorkspacesConMembresiasPorUsuario } from "../repository/workspace.respository.js"
import { crearMembresia } from "../repository/membresia.repository.js"
import ServerError from "../utils/serverError.utils.js"

class WorkspaceController {

    async list(request, response) {
        const workspaces = await obtenerWorkspacesConMembresiasPorUsuario(request.user.id)

        return response.status(200).json({
            ok: true,
            message: "Espacios de trabajo obtenidos correctamente",
            data: {
                workspaces
            }
        })
    }

    async create(request, response) {
        const { title, description } = request.body || {}

        if (!title || typeof title !== "string" || title.trim().length === 0) {
            throw new ServerError("El campo title es obligatorio", 400)
        }

        if (!description || typeof description !== "string" || description.trim().length === 0) {
            throw new ServerError("El campo description es obligatorio", 400)
        }

        const userId = request.user.id

        const workspaceCreado = await crearWorkspace(title.trim(), description.trim())
        const membresiaCreada = await crearMembresia("dueño", userId, workspaceCreado._id)

        return response.status(201).json({
            ok: true,
            message: "Espacio de trabajo creado exitosamente",
            data: {
                workspace: workspaceCreado,
                membresia: membresiaCreada
            }
        })
    }
}

const workspaceController = new WorkspaceController()
export default workspaceController
