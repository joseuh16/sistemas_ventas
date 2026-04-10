<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::all();
    }

    public function store(Request $request)
    {
        try {
            // Validamos solo lo esencial
            $request->validate([
                'name' => 'required|string',
                'email' => 'required|email|unique:users,email',
                'password' => 'required|string|min:6'
            ]);

            // Creamos el usuario, forzando valores por defecto si no vienen
            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                // Si la base de datos no tiene la columna role, esto podría fallar, 
                // por eso es VITAL el Paso 2 de abajo.
                'role' => $request->role ?? 'cajero',
                'status' => 'active'
            ]);

            return response()->json($user, 201);

        } catch (\Exception $e) {
            return response()->json(["message" => "Error interno", "error" => $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        return User::findOrFail($id);
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);
        $data = $request->all();

        if (!empty($request->password)) {
            $data['password'] = Hash::make($request->password);
        } else {
            unset($data['password']);
        }

        $user->update($data);
        return response()->json($user);
    }

    public function destroy($id)
    {
        User::destroy($id);
        return response()->json(["message" => "Usuario eliminado"]);
    }
}