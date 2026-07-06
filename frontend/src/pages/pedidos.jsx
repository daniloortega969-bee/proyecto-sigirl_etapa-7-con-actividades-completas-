import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import Layout from "../components/Layout";
import {
  getPedidos,
  getProductos,
  getProveedores,
  createPedido,
  updatePedido,
  deletePedido,
} from "../services/api";

const inputCls =
  "w-full bg-stone-50 border border-stone-200 rounded-md px-3 py-2.5 text-sm font-mono";

const Pedidos = () => {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [pedidoVista, setPedidoVista] = useState(null);
const [pedidoEliminar, setPedidoEliminar] = useState(null);

const [showViewModal, setShowViewModal] = useState(false);
const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productos, setProductos] = useState([]);
const [proveedores, setProveedores] = useState([]);

const [showModal, setShowModal] = useState(false);
const [selectedPedido, setSelectedPedido] = useState(null);

const [formPedido, setFormPedido] = useState({
  producto: "",
  proveedor: "",
  cantidad: 1,
  prioridad: "media",
  observaciones: "",
});

 useEffect(() => {
  cargarPedidos();
  cargarProductos();
  cargarProveedores();
}, []);

  const cargarPedidos = async () => {
    try {
      const { data } = await getPedidos();
      setPedidos(data.results ?? data);
    } catch {
      toast.error("No se pudieron cargar los pedidos");
    } finally {
      setLoading(false);
    }
  };

  const guardarPedido = async () => {
  try {
    const payload = {
      producto: formPedido.producto,
      cantidad: Number(formPedido.cantidad),
      prioridad: formPedido.prioridad,
      observaciones: formPedido.observaciones,
    };

    if (selectedPedido) {
      await updatePedido(selectedPedido.id, payload);
      toast.success("Pedido actualizado");
    } else {
      await createPedido(payload);
      toast.success("Pedido creado");
    }

    cargarPedidos();
    setShowModal(false);

    setFormPedido({
      producto: "",
      proveedor: "",
      cantidad: 1,
      prioridad: "media",
      observaciones: "",
    });

    setSelectedPedido(null);

  } catch (err) {
    console.log(err.response?.data);
    toast.error("Error al guardar el pedido");
  }
};

const eliminarPedido = async () => {
  try {
    await deletePedido(pedidoEliminar.id);

    toast.success("Pedido eliminado");

    setShowDeleteModal(false);
    setPedidoEliminar(null);

    cargarPedidos();

  } catch {
    toast.error("Error al eliminar el pedido");
  }
};

const cargarProductos = async () => {
  try {
    const { data } = await getProductos();
    setProductos(data.results ?? data);
  } catch {}
};

const cargarProveedores = async () => {
  try {
    const { data } = await getProveedores();
    setProveedores(data.results ?? data);
  } catch {}
};

  const filteredPedidos = useMemo(() => {
    return pedidos.filter((p) =>
      (p.codigo || "").toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [pedidos, searchTerm]);

  return (
    <Layout>
      <div className="p-6">
        <div className="space-y-5 max-w-7xl mx-auto">

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold font-mono text-stone-700">
                Gestión de Pedidos
              </h1>

              <p className="text-sm text-stone-500">
                Administración de pedidos del laboratorio.
              </p>
            </div>

            <button
            onClick={() => {
                setSelectedPedido(null);
                setFormPedido({
                producto: "",
                proveedor: "",
                cantidad: 1,
                prioridad: "media",
                observaciones: "",
                });
                setShowModal(true);
            }}
            className="bg-[#1FA971] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#157A55]"
            >
                  <Plus size={18} />
  Nuevo pedido                 
            </button>
          </div>

          <div className="bg-white rounded-xl border p-4">
        <div className="relative">

            <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
            />

            <input
            className={`${inputCls} pl-10`}
            placeholder="Buscar pedido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            />

        </div>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">


            <table className="w-full">
                <thead className="bg-gray-50">
                <tr>
                    <th className="p-3 text-left">Código</th>
                    <th className="p-3 text-left">Producto</th>
                    <th className="p-3 text-left">Cantidad</th>
                    <th className="p-3 text-left">Estado</th>
                    <th className="p-3 text-left">Solicitante</th>
                    <th className="p-3 text-center">Acciones</th>
                </tr>
                </thead>

                <tbody>
                {loading ? (
                    <tr>
                    <td colSpan="5" className="p-6 text-center">
                        Cargando...
                    </td>
                    </tr>
                ) : filteredPedidos.length === 0 ? (
                    <tr>
                    <td colSpan="5" className="p-6 text-center">
                        No hay pedidos registrados.
                    </td>
                    </tr>
                ) : (
                    filteredPedidos.map((p) => (
                    <tr key={p.id} className="border-t">
                        <td className="p-3">{p.codigo}</td>
                        <td className="p-3">
                        {productos.find(
                          (prod) => Number(prod.id) === Number(p.producto)
                        )?.nombre || p.producto?.nombre || p.producto}
                      </td>
                        <td className="p-3">{p.cantidad}</td>
                        <td className="p-3">{p.estado}</td>
                        <td className="p-3">{p.solicitante}</td>
                        <td className="p-3">
                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => {
                              setPedidoVista(p);
                              setShowViewModal(true);
                            }}
                            className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                            title="Ver"
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            onClick={() => {
                              setSelectedPedido(p);

                              setFormPedido({
                                producto: p.producto?.id || p.producto,
                                proveedor: "",
                                cantidad: p.cantidad,
                                prioridad: p.prioridad,
                                observaciones: p.observaciones || "",
                              });

                              setShowModal(true);
                            }}
                            className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                            title="Editar"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            onClick={() => {
                              setPedidoEliminar(p);
                              setShowDeleteModal(true);
                            }}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            title="Eliminar"
                          >
                            <Trash2 size={18} />
                          </button>

                        </div>
                      </td>
                    </tr>
                    ))
                )}
                </tbody>
            </table>
            </div>
          </div>

        </div>
        {showModal && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-lg">

      <h2 className="text-xl font-bold mb-5">
        Nuevo pedido
      </h2>

      <div className="space-y-4">

        <div>
          <label className="block text-sm font-medium mb-1">
            Producto
          </label>

          <select
            className={inputCls}
            value={formPedido.producto}
            onChange={(e) =>
              setFormPedido({
                ...formPedido,
                producto: e.target.value,
              })
            }
          >
            <option value="">Seleccione...</option>

            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </div>

       <div>
        <label className="block text-sm font-medium mb-1">
          Proveedor
        </label>

        <input
          className={inputCls}
          value={
            productos.find(
              (p) => Number(p.id) === Number(formPedido.producto)
            )?.proveedor_nombre || ""
          }
          readOnly
        />
      </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Cantidad
          </label>

          <input
            type="number"
            className={inputCls}
            value={formPedido.cantidad}
            onChange={(e) =>
              setFormPedido({
                ...formPedido,
                cantidad: e.target.value,
              })
            }
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Prioridad
          </label>

          <select
            className={inputCls}
            value={formPedido.prioridad}
            onChange={(e) =>
              setFormPedido({
                ...formPedido,
                prioridad: e.target.value,
              })
            }
          >
            <option value="baja">Baja</option>
            <option value="media">Media</option>
            <option value="alta">Alta</option>
          </select>
        </div>
        <div>
        <label className="block text-sm font-medium mb-1">
          Observaciones
        </label>

        <textarea
          className={inputCls}
          rows={3}
          value={formPedido.observaciones}
          onChange={(e) =>
            setFormPedido({
              ...formPedido,
              observaciones: e.target.value,
            })
          }
        />
      </div>

      </div>

      <div className="flex justify-end gap-2 mt-6">
        <button
          onClick={() => setShowModal(false)}
          className="px-4 py-2 border rounded"
        >
          Cancelar
        </button>

       <button
        onClick={guardarPedido}
        className="px-4 py-2 bg-green-600 text-white rounded"
      >
        Guardar
      </button>
      </div>

    </div>
  </div>
)}
      {showViewModal && pedidoVista && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">

      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-lg font-bold text-green-600 uppercase">
            Detalle del pedido
          </h2>

          <p className="text-gray-500 text-sm">
            {pedidoVista.codigo}
          </p>
        </div>

        <button
          onClick={() => {
            setShowViewModal(false);
            setPedidoVista(null);
          }}
          className="text-gray-400 hover:text-red-500 text-2xl"
        >
          ×
        </button>
      </div>

      <div className="p-6 space-y-4">

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Código</span>
          <span>{pedidoVista.codigo}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Producto</span>
          <span>
          {
            productos.find(
              (prod) => Number(prod.id) === Number(pedidoVista.producto)
            )?.nombre ||
            pedidoVista.producto?.nombre ||
            pedidoVista.producto
          }
        </span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Cantidad</span>
          <span>{pedidoVista.cantidad}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Estado</span>
          <span>{pedidoVista.estado}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Prioridad</span>
          <span>{pedidoVista.prioridad}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">
            Solicitante
          </span>
          <span>{pedidoVista.solicitante}</span>
        </div>

        <div className="grid grid-cols-2">
          <span className="font-semibold text-gray-500">
            Observaciones
          </span>

          <span>
            {pedidoVista.observaciones || "Sin observaciones"}
          </span>
        </div>

      </div>

      <div className="border-t p-4 flex justify-end">
        <button
          onClick={() => {
            setShowViewModal(false);
            setPedidoVista(null);
          }}
          className="px-5 py-2 rounded-lg border hover:bg-gray-100"
        >
          Cerrar
        </button>
      </div>

    </div>
  </div>
)}
{showDeleteModal && pedidoEliminar && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">

    <div className="bg-white rounded-xl shadow-xl w-full max-w-md">

      <div className="px-6 py-4 border-b">
        <h2 className="text-xl font-bold text-red-600">
          Eliminar pedido
        </h2>
      </div>

      <div className="p-6">
        <p className="text-gray-600">
          ¿Deseas eliminar el pedido
          <strong> {pedidoEliminar.codigo}</strong>?
        </p>
      </div>

      <div className="flex justify-end gap-3 px-6 py-4 border-t">

        <button
          onClick={() => {
            setShowDeleteModal(false);
            setPedidoEliminar(null);
          }}
          className="px-4 py-2 rounded border hover:bg-gray-100"
        >
          Cancelar
        </button>

        <button
          onClick={eliminarPedido}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Eliminar
        </button>

      </div>

    </div>

  </div>
)}
    </Layout>
  );
};

export default Pedidos;