import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";
import Layout from "../components/Layout";
import {
  getProveedores,
  createProveedor,
  updateProveedor,
  deleteProveedor,
} from "../services/api";

const inputCls =
  "w-full bg-stone-50 border border-stone-200 rounded-md px-3 py-2.5 text-sm font-mono";

const Proveedores = () => {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProveedor, setSelectedProveedor] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [proveedorVista, setProveedorVista] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [proveedorEliminar, setProveedorEliminar] = useState(null);

  const [formProveedor, setFormProveedor] = useState({
    nombre: "",
    nit: "",
    contacto: "",
    telefono: "",
    email: "",
    direccion: "",
    activo: true,
  });

  useEffect(() => {
  cargarProveedores();
}, []);

const cargarProveedores = async () => {
  try {
    const { data } = await getProveedores();
    setProveedores(data.results ?? data);
  } catch {
    toast.error("No se pudieron cargar los proveedores");
  } finally {
    setLoading(false);
  }
};

const guardarProveedor = async () => {

  if (!formProveedor.nombre.trim()) {
  toast.warning("Debe ingresar el nombre del proveedor.");
  return;
}

if (!formProveedor.nit.trim()) {
  toast.warning("Debe ingresar el NIT.");
  return;
}
  try {
    if (selectedProveedor) {
      await updateProveedor(selectedProveedor.id, formProveedor);
      toast.success("Proveedor actualizado");
    } else {
      await createProveedor(formProveedor);
      toast.success("Proveedor creado");
    }

    setShowModal(false);
    setSelectedProveedor(null);

    setFormProveedor({
      nombre: "",
      nit: "",
      contacto: "",
      telefono: "",
      email: "",
      direccion: "",
      activo: true,
    });

    cargarProveedores();
  } catch (error) {
    console.error(error);
    toast.error("Error al guardar");
  }
};

const eliminarProveedor = async () => {
  try {
    await deleteProveedor(proveedorEliminar.id);

    toast.success("Proveedor eliminado");

    setShowDeleteModal(false);
    setProveedorEliminar(null);

    cargarProveedores();
  } catch (error) {
    console.error(error);
    toast.error("No se pudo eliminar");
  }
};


const filteredProveedores = useMemo(() => {
  return proveedores.filter((p) =>
    (p.nombre || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
}, [proveedores, searchTerm]);
  return (
    <Layout>
      <div className="p-6"><div className="space-y-5 max-w-7xl mx-auto">

  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-2xl font-bold font-mono text-stone-700">
        Gestión de Proveedores
      </h1>
      <p className="text-sm text-stone-500">
        Administración de proveedores del laboratorio.
      </p>
    </div>

    <button
      onClick={() => setShowModal(true)}
      className="bg-[#1FA971] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#157A55]"
    >
      <Plus size={18} />
      Nuevo proveedor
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
        placeholder="Buscar proveedor..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
    </div>
  </div>

  <div className="bg-white rounded-xl border overflow-hidden">
    <table className="w-full">
      <thead className="bg-gray-50">
        <tr>
          <th className="p-3 text-left">Nombre</th>
          <th className="p-3 text-left">NIT</th>
          <th className="p-3 text-left">Contacto</th>
          <th className="p-3 text-left">Teléfono</th>
          <th className="p-3 text-left">Email</th>
          <th className="p-3 text-left">Acciones</th>
        </tr>
      </thead>

      <tbody>
        {loading ? (
          <tr>
            <td colSpan="5" className="p-6 text-center">
              Cargando...
            </td>
          </tr>
        ) : filteredProveedores.length === 0 ? (
          <tr>
            <td colSpan="5" className="p-6 text-center">
              No hay proveedores.
            </td>
          </tr>
        ) : (
          filteredProveedores.map((p) => (
            <tr key={p.id} className="border-t">
              <td className="p-3">{p.nombre}</td>
              <td className="p-3">{p.nit}</td>
              <td className="p-3">{p.contacto}</td>
              <td className="p-3">{p.telefono}</td>
              <td className="p-3">{p.email}</td>

              <td className="p-3">
            <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setProveedorVista(p);
                setShowViewModal(true);
              }}
              className="p-2 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 transition"
              title="Ver"
            >
              <Eye size={18} />
            </button>
              <button
                onClick={() => {
                  setSelectedProveedor(p);
                  setFormProveedor(p);
                  setShowModal(true);
                }}
                className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition"
                title="Editar"
              >
                <Pencil size={18} />
              </button>

              <button
                onClick={() => {
                setProveedorEliminar(p);
                setShowDeleteModal(true);
              }}
                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition"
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
{showModal && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-lg">
      
     <h2 className="text-xl font-bold mb-4">
    {selectedProveedor ? "Editar proveedor" : "Nuevo proveedor"}
    </h2>
      <div className="space-y-3">
        <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Nombre del proveedor
        </label>
        <input
          className={inputCls}
          value={formProveedor.nombre}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              nombre: e.target.value,
            })
          }
        />
      </div>

       <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          NIT
        </label>
        <input
          className={inputCls}
          value={formProveedor.nit}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              nit: e.target.value,
            })
          }

          
        />
      </div>
      

       <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Contacto
        </label>
        <input
          className={inputCls}
          value={formProveedor.contacto}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              contacto: e.target.value,
            })
          }
        />
      </div>

       <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Teléfono
        </label>
        <input
          className={inputCls}
          value={formProveedor.telefono}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              telefono: e.target.value,
            })
          }
        />
      </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Correo electrónico
        </label>
        <input
          className={inputCls}
          type="email"
          value={formProveedor.email}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              email: e.target.value,
            })
          }
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Dirección
        </label>
        <input
          className={inputCls}
          value={formProveedor.direccion}
          onChange={(e) =>
            setFormProveedor({
              ...formProveedor,
              direccion: e.target.value,
            })
          }
        />
      </div>

      <div className="flex justify-end gap-2 mt-5">
        <button
          onClick={() => setShowModal(false)}
          className="px-4 py-2 border rounded"
        >
          Cancelar
        </button>

        <button
        onClick={guardarProveedor}
        className="px-4 py-2 bg-green-600 text-white rounded"
         >
        Guardar
      </button>
      </div>
      
    </div>
  </div>
)}
{showDeleteModal && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
    <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl">

      <h2 className="text-xl font-bold text-red-600">
        Eliminar proveedor
      </h2>

      <p className="mt-4 text-gray-600">
        ¿Deseas eliminar el proveedor
        <strong> {proveedorEliminar?.nombre}</strong>?
      </p>

      <div className="flex justify-end gap-3 mt-6">
        <button
          onClick={() => {
            setShowDeleteModal(false);
            setProveedorEliminar(null);
          }}
          className="px-4 py-2 rounded border"
        >
          Cancelar
        </button>

        <button
          onClick={eliminarProveedor}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
        >
          Eliminar
        </button>
      </div>

    </div>
  </div>
)}

{showViewModal && proveedorVista && (
  <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden">

      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div>
          <h2 className="text-lg font-bold text-green-600 uppercase">
            Detalle del proveedor
          </h2>
          <p className="text-gray-500 text-sm">
            {proveedorVista.nombre}
          </p>
        </div>

        <button
          onClick={() => {
            setShowViewModal(false);
            setProveedorVista(null);
          }}
          className="text-gray-400 hover:text-red-500 text-2xl"
        >
          ×
        </button>
      </div>

      <div className="p-6 space-y-4">

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Nombre</span>
          <span>{proveedorVista.nombre}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">NIT</span>
          <span>{proveedorVista.nit}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">
            Persona de contacto
          </span>
          <span>{proveedorVista.contacto}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Teléfono</span>
          <span>{proveedorVista.telefono}</span>
        </div>

        <div className="grid grid-cols-2 border-b pb-2">
          <span className="font-semibold text-gray-500">Correo</span>
          <span>{proveedorVista.email}</span>
        </div>

        <div className="grid grid-cols-2">
          <span className="font-semibold text-gray-500">Dirección</span>
          <span>{proveedorVista.direccion}</span>
        </div>

      </div>

      <div className="border-t p-4 flex justify-end">
        <button
          onClick={() => {
            setShowViewModal(false);
            setProveedorVista(null);
          }}
          className="px-5 py-2 rounded-lg border hover:bg-gray-100"
        >
          Cerrar
        </button>
      </div>

    </div>
  </div>
)}

      </div>
      </div>
    </Layout>
  );
};

export default Proveedores;