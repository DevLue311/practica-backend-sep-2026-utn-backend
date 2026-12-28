class StatusController {

    ping(request, response) {
        return response.send({
            ok: true,
            message: "Pong"
        })
    }

    index(request, response) {
        return response.send({
            ok: true,
            message: "Hola desde la API"
        })
    }
}

const statusController = new StatusController()
export default statusController
