import Usuario from "../models/user.model.js";

export async function crearUsuario(name, email, password){
    return await Usuario.create({
        nombre: name,
        email: email,
        password: password
    })
}


export async function buscarUsuarioPorEmail(email){
    return await Usuario.findOne({
        email :email
    })
}

export async function buscarUsuarioPorId (usuario_id){
    return await Usuario.findById(usuario_id)
}


export async function eliminarUsuarioPorId (usuario_id){
    return await Usuario.findByIdAndDelete(usuario_id)
}


export async function actualizarUsuarioPorId(usuario_id, nuevos_datos){
    return await Usuario.findByIdAndUpdate(
        usuario_id,
        nuevos_datos,
        {new: true } //devuelve el dato actualizado
    )
}