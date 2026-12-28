class ServerError extends Error{//nuevo tipo de error, errores esperables del sv, mu mayor diff es el codigo de status
    constructor(message, status){
        super(message)
        this.status= status
    }
}

export default ServerError