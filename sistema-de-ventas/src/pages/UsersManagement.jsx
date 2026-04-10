import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/api";
import { Plus, Shield, ShieldCheck, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const roleConfig = {
  admin: { label: "Administrador", color: "bg-purple-100 text-purple-700", icon: ShieldAlert },
  supervisor: { label: "Supervisor", color: "bg-blue-100 text-blue-700", icon: ShieldCheck },
  cajero: { label: "Cajero", color: "bg-emerald-100 text-emerald-700", icon: Shield }
};

export default function UsersManagement() {

  const queryClient = useQueryClient();

  const [showInvite, setShowInvite] = useState(false);
  // 👇 Agregamos estados para Nombre y Password
  const [inviteName, setInviteName] = useState(""); 
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePassword, setInvitePassword] = useState("");
  const [inviteRole, setInviteRole] = useState("cajero");

  // Obtener usuarios desde Laravel
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await api.get("/users");
      return res.data;
    }
  });

  // Crear usuario
  const inviteMutation = useMutation({
    mutationFn: async () => {
      // 👇 Ahora sí enviamos todos los datos que Laravel pide
      await api.post("/users", {
        name: inviteName,
        email: inviteEmail,
        password: invitePassword,
        role: inviteRole
      });
    },
    onSuccess: () => {
      toast.success("Usuario creado exitosamente");
      queryClient.invalidateQueries(["users"]);
      // 👇 Limpiamos todo el formulario
      setShowInvite(false);
      setInviteName("");
      setInviteEmail("");
      setInvitePassword("");
      setInviteRole("cajero");
    },
    onError: (error) => {
      // Por si Laravel se queja de correo duplicado
      toast.error(error.response?.data?.message || "Error al crear usuario. Revisa los datos.");
    }
  });

  // Actualizar rol
  const updateRole = async (id, role) => {
    try {
      await api.put(`/users/${id}`, { role });
      toast.success("Rol actualizado");
      queryClient.invalidateQueries(["users"]);
    } catch (error) {
      toast.error("Error al actualizar el rol");
    }
  };

  return (
    <div className="p-6 space-y-6">

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Usuarios</h1>

        <Button onClick={() => setShowInvite(true)}>
          <Plus className="w-4 h-4 mr-2"/>
          Nuevo Usuario
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {isLoading ? "Cargando..." :

        users.map(user => {

          const role = roleConfig[user.role] || roleConfig.cajero;
          const Icon = role.icon;

          return (
            <div key={user.id} className="bg-white p-4 border rounded-lg">

              <p className="font-semibold">{user.name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>

              <div className="flex justify-between items-center mt-4">

                <Badge className={role.color}>
                  <Icon className="w-3 h-3 mr-1"/>
                  {role.label}
                </Badge>

                <Select
                  value={user.role}
                  onValueChange={(v)=>updateRole(user.id,v)}
                >
                  <SelectTrigger className="w-32 h-8">
                    <SelectValue/>
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="supervisor">Supervisor</SelectItem>
                    <SelectItem value="cajero">Cajero</SelectItem>
                  </SelectContent>

                </Select>

              </div>

            </div>
          )

        })}

      </div>

      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent>

          <DialogHeader>
            <DialogTitle>Crear Nuevo Usuario</DialogTitle>
            {/* Agregado DialogDescription para quitar el warning de la consola */}
            <DialogDescription>
              Ingresa los datos del nuevo empleado del sistema.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">

            {/* 👇 Nuevo campo de Nombre */}
            <div>
              <Label>Nombre</Label>
              <Input
                placeholder="Ej. Juan Pérez"
                value={inviteName}
                onChange={(e)=>setInviteName(e.target.value)}
              />
            </div>

            <div>
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="correo@empresa.com"
                value={inviteEmail}
                onChange={(e)=>setInviteEmail(e.target.value)}
              />
            </div>

            {/* 👇 Nuevo campo de Contraseña */}
            <div>
              <Label>Contraseña</Label>
              <Input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={invitePassword}
                onChange={(e)=>setInvitePassword(e.target.value)}
              />
            </div>

            <div>
              <Label>Rol</Label>

              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue/>
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="admin">Administrador</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="cajero">Cajero</SelectItem>
                </SelectContent>

              </Select>

            </div>

            <Button 
              className="w-full" 
              onClick={() => inviteMutation.mutate()}
              disabled={inviteMutation.isPending || !inviteName || !inviteEmail || !invitePassword}
            >
              {inviteMutation.isPending ? "Creando..." : "Crear Usuario"}
            </Button>

          </div>

        </DialogContent>
      </Dialog>

    </div>
  );
}