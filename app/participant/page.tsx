"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Gift, Upload, X, ArrowLeft } from 'lucide-react';
import Link from "next/link";

interface Event {
  id: string;
  general_password: string;
}

export default function ParticipantPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [gifts, setGifts] = useState([
    { name: "", imageUrl: "" },
    { name: "", imageUrl: "" },
    { name: "", imageUrl: "" },
  ]);
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registered, setRegistered] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    loadEvent();
  }, []);

  const loadEvent = async () => {
    const { data } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) {
      setEvent(data);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (event && password === event.general_password) {
      setIsAuthenticated(true);
      setError("");
    } else {
      setError("Contraseña incorrecta");
    }
  };

  const handleImageChange = async (index: number, file: File | null) => {
    if (!file) {
      const newGifts = [...gifts];
      newGifts[index].imageUrl = "";
      setGifts(newGifts);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const newGifts = [...gifts];
      newGifts[index].imageUrl = reader.result as string;
      setGifts(newGifts);
    };
    reader.readAsDataURL(file);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Por favor ingresa tu nombre");
      return;
    }

    const filledGifts = gifts.filter((g) => g.name.trim());
    if (filledGifts.length === 0) {
      setError("Por favor ingresa al menos un regalo");
      return;
    }

    setLoading(true);

    try {
      const { data: participant, error: participantError } = await supabase
        .from("participants")
        .insert({
          event_id: event!.id,
          name: name.trim(),
        })
        .select()
        .single();

      if (participantError) throw participantError;

      const giftInserts = filledGifts.map((gift, index) => ({
        participant_id: participant.id,
        gift_name: gift.name.trim(),
        image_url: gift.imageUrl || null,
        gift_order: index + 1,
      }));

      const { error: giftsError } = await supabase.from("gifts").insert(giftInserts);

      if (giftsError) throw giftsError;

      setRegistered(true);
    } catch (err) {
      setError("Error al registrar. Intenta de nuevo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!event?.general_password) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Configuración Pendiente</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertDescription>
                El administrador aún no ha configurado la contraseña general. Por favor intenta más tarde.
              </AlertDescription>
            </Alert>
            <Link href="/">
              <Button variant="outline" className="w-full mt-4">
                Volver al inicio
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (registered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl text-center text-green-700">
              Registro Exitoso
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-center">
            <Gift className="h-16 w-16 mx-auto text-green-600" />
            <p className="text-lg">Gracias por registrarte, {name}!</p>
            <p className="text-muted-foreground">
              El administrador te asignará una contraseña personal. Una vez que el sorteo esté completo, podrás ver a quién le darás regalo.
            </p>
            <Link href="/">
              <Button className="w-full bg-green-600 hover:bg-green-700">
                Volver al inicio
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-2">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Button>
            </Link>
            <CardTitle className="text-2xl">Registro de Participante</CardTitle>
            <CardDescription>Ingresa la contraseña general para continuar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">Contraseña General</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Contraseña proporcionada por el admin"
                />
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full bg-amber-600 hover:bg-amber-700">
                Continuar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 p-4">
      <div className="container mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Completa tu Registro</CardTitle>
            <CardDescription>
              Ingresa tu nombre y los 3 regalos que te gustaría recibir
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <Label htmlFor="name">Tu Nombre</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Juan Pérez"
                  required
                />
              </div>

              <div className="space-y-4">
                <Label>Regalos que deseas (mínimo 1, máximo 3)</Label>
                {gifts.map((gift, index) => (
                  <Card key={index} className="p-4 bg-amber-50/50">
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor={`gift-${index}`}>Regalo {index + 1}</Label>
                        <Input
                          id={`gift-${index}`}
                          value={gift.name}
                          onChange={(e) => {
                            const newGifts = [...gifts];
                            newGifts[index].name = e.target.value;
                            setGifts(newGifts);
                          }}
                          placeholder="Ej: Libro de cocina"
                        />
                      </div>

                      <div>
                        <Label htmlFor={`image-${index}`}>Foto de ejemplo (opcional)</Label>
                        <div className="flex gap-2 items-center">
                          <Input
                            id={`image-${index}`}
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageChange(index, e.target.files?.[0] || null)
                            }
                            className="flex-1"
                          />
                          {gift.imageUrl && (
                            <Button
                              type="button"
                              variant="outline"
                              size="icon"
                              onClick={() => handleImageChange(index, null)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        {gift.imageUrl && (
                          <img
                            src={gift.imageUrl || "/placeholder.svg"}
                            alt={`Preview ${index + 1}`}
                            className="mt-2 max-h-32 rounded-md object-cover"
                          />
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full bg-amber-600 hover:bg-amber-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registrando...
                  </>
                ) : (
                  "Registrarse"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
