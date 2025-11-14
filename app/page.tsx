import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Gift, Users, Sparkles } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <div className="flex justify-center">
              <Gift className="h-20 w-20 text-red-600" />
            </div>
            <h1 className="text-5xl font-bold text-balance text-red-900">
              Amigo Secreto Famila Hurtarte Saenz Angulo Avila
            </h1>
            <p className="text-xl text-red-700 text-pretty">
              Organiza tu intercambio de regalos de forma fácil y divertida
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            <Card className="border-red-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <Users className="h-12 w-12 text-red-600" />
                </div>
                <CardTitle className="text-2xl">Administrador</CardTitle>
                <CardDescription>
                  Gestiona participantes y genera el sorteo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin">
                  <Button className="w-full bg-red-600 hover:bg-red-700">
                    Acceso Admin
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="border-amber-200 hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-center mb-4">
                  <Sparkles className="h-12 w-12 text-amber-600" />
                </div>
                <CardTitle className="text-2xl">Participante</CardTitle>
                <CardDescription>
                  Regístrate y descubre a quién le darás regalo
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/participant">
                  <Button className="w-full bg-amber-600 hover:bg-amber-700">
                    Registrarse
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-8 border-green-200">
            <CardHeader>
              <CardTitle className="text-xl flex items-center justify-center gap-2">
                <Gift className="h-6 w-6 text-green-600" />
                Ver mi Amigo Secreto
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Link href="/reveal">
                <Button variant="outline" className="w-full border-green-600 text-green-700 hover:bg-green-50">
                  Descubrir mi asignación
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
