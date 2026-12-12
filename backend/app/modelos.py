from typing import Literal

from pydantic import BaseModel, Field, SecretStr

Tipo = Literal[
    "rut", "telefono", "correo", "direccion", "fecha",
    "nombre", "comuna", "institucion", "ocupacion", "edad", "otro",
]
Accion = Literal["alias", "generalizar", "eliminar"]
Proveedor = Literal["claude", "gemini", "gpt"]
Destino = Literal["claude", "gemini", "gpt", "local"]


class Fragmento(BaseModel):
    """Un trozo identificable del mensaje y con que se reemplaza."""
    inicio: int
    fin: int
    texto: str
    tipo: Tipo
    origen: Literal["regla", "modelo"]
    accion: Accion
    reemplazo: str


class Deduccion(BaseModel):
    """Algo que una IA podria adivinar, con las palabras que lo delatan."""
    atributo: str
    valor: str
    pistas: list[str]
    confianza: Literal["baja", "media", "alta"]


class PedidoAnalisis(BaseModel):
    texto: str = Field(min_length=1, max_length=8000)
    # Lo que ya salio a internet en este chat (para la fuga multi-turno).
    enviados: list[str] = []
    # original -> alias, para que un mismo lugar conserve su alias en todo el chat.
    alias: dict[str, str] = {}


class Analisis(BaseModel):
    fragmentos: list[Fragmento]
    deducciones: list[Deduccion]
    motor: Literal["reglas+gliner+modelo", "reglas+gliner", "reglas+modelo", "solo_reglas"]
    detalle_motor: str


class PedidoDetectar(BaseModel):
    texto: str = Field(min_length=1, max_length=8000)


class PedidoEspejo(BaseModel):
    texto: str = Field(min_length=1, max_length=8000)
    enviados: list[str] = []


class PedidoResumen(BaseModel):
    # Los textos ya protegidos del chat, y lo que no debe pasar al hilo nuevo.
    textos: list[str] = Field(min_length=1, max_length=60)
    pistas: list[str] = []


class Resumen(BaseModel):
    texto: str
    con_modelo: bool


class Espejo(BaseModel):
    deducciones: list[Deduccion]
    motor: Literal["reglas+modelo", "solo_reglas"]


class Turno(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=20000)


class PedidoChat(BaseModel):
    destino: Destino
    mensajes: list[Turno] = Field(min_length=1)


class RespuestaChat(BaseModel):
    texto: str
    destino: Destino
    modelo: str
    simulada: bool = False


class PedidoClave(BaseModel):
    clave: SecretStr = Field(min_length=10, max_length=400)


class EstadoProveedor(BaseModel):
    id: Proveedor
    nombre: str
    empresa: str
    modelo: str
    conectado: bool


class EstadoLocal(BaseModel):
    disponible: bool
    modelo: str
    detalle: str


class Estado(BaseModel):
    proveedores: list[EstadoProveedor]
    local: EstadoLocal
    simulado: bool
