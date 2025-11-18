"use client";

import { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Lock, Users, Shuffle, ArrowLeft, Trash2 } from 'lucide-react';
import Link from "next/link";
import { InstructionsCard } from "@/components/instructions-card";

interface Participant {
  id: string;
  name: string;
  personal_password: string | null;
  assigned_to: string | null;
  gifts: Array<{ gift_name: string; image_url: string | null }>;
}

interface Event {
  id: string;
  general_password: string | null;
  draw_completed: boolean;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [generalPassword, setGeneralPassword] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [personalPassword, setPersonalPassword] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "admin123") {
      setIsAuthenticated(true);
      await loadData();
    } else {
      setError("Contraseña incorrecta");
    }
  };

  const loadData = async () => {
    setLoading(true);
    const { data: events } = await supabase
      .from("events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (events) {
      setEvent(events);
      setGeneralPassword(events.general_password || "");

      const { data: participantsData } = await supabase
        .from("participants")
        .select(`
          id,
          name,
          personal_password,
          assigned_to,
          gifts (
            gift_name,
            image_url
          )
        `)
        .eq("event_id", events.id);

      if (participantsData) {
        setParticipants(participantsData as Participant[]);
      }
    }
    setLoading(false);
  };

  const handleSetGeneralPassword = async () => {
    if (!event || !generalPassword) return;
    
    const { error } = await supabase
      .from("events")
      .update({ general_password: generalPassword })
      .eq("id", event.id);

    if (!error) {
      setEvent({ ...event, general_password: generalPassword });
      alert("Contraseña general guardada");
    }
  };

  const handleSetPersonalPassword = async (participantId: string) => {
    if (!personalPassword) return;

    const { error } = await supabase
      .from("participants")
      .update({ personal_password: personalPassword })
      .eq("id", participantId);

    if (!error) {
      setParticipants(
        participants.map((p) =>
          p.id === participantId ? { ...p, personal_password: personalPassword } : p
        )
      );
      setEditingId(null);
      setPersonalPassword("");
    }
  };

  const handleGenerateDraw = async () => {
    if (!event) return;
    if (participants.length < 2) {
      alert("Necesitas al menos 2 participantes");
      return;
    }

    const missingPasswords = participants.filter(p => !p.personal_password);
    if (missingPasswords.length > 0) {
      alert(`Los siguientes participantes no tienen contraseña personal: ${missingPasswords.map(p => p.name).join(', ')}`);
      return;
    }

    if (!confirm(`¿Estás seguro de generar el sorteo? Esta acción no se puede deshacer. Hay ${participants.length} participantes.`)) {
      return;
    }

    setLoading(true);

    let shuffled = [...participants];
    let attempts = 0;
    const maxAttempts = 100;
    
    // Intentar hasta encontrar una asignación válida (nadie se asigna a sí mismo)
    while (attempts < maxAttempts) {
      // Fisher-Yates shuffle
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      // Verificar que nadie se asigne a sí mismo
      let valid = true;
      for (let i = 0; i < shuffled.length; i++) {
        const nextIndex = (i + 1) % shuffled.length;
        if (shuffled[i].id === shuffled[nextIndex].id) {
          valid = false;
          break;
        }
      }

      if (valid) {
        break;
      }
      attempts++;
    }

    if (attempts === maxAttempts) {
      alert("Error al generar el sorteo. Por favor intenta de nuevo.");
      setLoading(false);
      return;
    }

    // Assign each participant to the next one (circular)
    const updates = shuffled.map((participant, index) => {
      const nextIndex = (index + 1) % shuffled.length;
      return supabase
        .from("participants")
        .update({ assigned_to: shuffled[nextIndex].id })
        .eq("id", participant.id);
    });

    await Promise.all(updates);

    await supabase
      .from("events")
      .update({ draw_completed: true })
      .eq("id", event.id);

    setEvent({ ...event, draw_completed: true });
    await loadData();
    setLoading(false);
    alert("¡Sorteo generado exitosamente! Todos los participantes ya pueden revelar su amigo secreto.");
  };

  const handleCleanupData = async () => {
    if (!confirm("⚠️ ADVERTENCIA: Esto eliminará TODOS los participantes y regalos registrados. ¿Estás seguro?")) {
      return;
    }

    if (!confirm("Esta acción NO se puede deshacer. ¿Realmente deseas continuar?")) {
      return;
    }

    setLoading(true);
    
    // Delete all gifts first (foreign key dependency)
    await supabase.from("gifts").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    
    // Delete all participants
    await supabase.from("participants").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    
    // Reset event settings
    if (event) {
      await supabase
        .from("events")
        .update({ draw_completed: false })
        .eq("id", event.id);
    }

    // Reload data
    await loadData();
    setLoading(false);
    alert("Base de datos limpiada exitosamente");
  };

  const handleDeleteParticipant = async (participantId: string, participantName: string) => {
    if (!confirm(`¿Estás seguro de eliminar a ${participantName}? Esto también eliminará sus regalos.`)) {
      return;
    }

    setLoading(true);
    
    // Delete gifts first (foreign key dependency)
    await supabase
      .from("gifts")
      .delete()
      .eq("participant_id", participantId);
    
    // Delete participant
    const { error } = await supabase
      .from("participants")
      .delete()
      .eq("id", participantId);

    if (!error) {
      // Update local state
      setParticipants(participants.filter(p => p.id !== participantId));
      alert(`${participantName} ha sido eliminado exitosamente`);
    } else {
      alert("Error al eliminar el participante");
    }
    
    setLoading(false);
  };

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
            <CardTitle className="text-2xl flex items-center gap-2">
              <Lock className="h-6 w-6 text-red-600" />
              Acceso Administrador
            </CardTitle>
            <CardDescription>Ingresa la contraseña de administrador</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="admin123"
                />
              </div>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                Ingresar
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 p-4">
      <div className="container mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold text-red-900">Panel de Administración</h1>
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Inicio
            </Button>
          </Link>
        </div>

        <InstructionsCard />

        <Card>
          <CardHeader>
            <CardTitle>Contraseña General</CardTitle>
            <CardDescription>
              Los participantes necesitarán esta contraseña para registrarse
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={generalPassword}
                onChange={(e) => setGeneralPassword(e.target.value)}
                placeholder="Ej: navidad2024"
              />
              <Button onClick={handleSetGeneralPassword} className="bg-red-600 hover:bg-red-700">
                Guardar
              </Button>
            </div>
            {event?.general_password && (
              <Alert>
                <AlertDescription>
                  Contraseña actual: <strong>{event.general_password}</strong>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Users className="h-6 w-6" />
                Participantes ({participants.length})
              </span>
              {event && !event.draw_completed && participants.length >= 2 && (
                <Button onClick={handleGenerateDraw} disabled={loading} className="bg-green-600 hover:bg-green-700">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generando...
                    </>
                  ) : (
                    <>
                      <Shuffle className="h-4 w-4 mr-2" />
                      Generar Sorteo
                    </>
                  )}
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {participants.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No hay participantes registrados aún
              </p>
            ) : (
              <div className="space-y-4">
                {participants.map((participant) => (
                  <Card key={participant.id} className="border-2">
                    <CardContent className="pt-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold">{participant.name}</h3>
                          <div className="flex items-center gap-2">
                            {participant.personal_password ? (
                              <Badge variant="secondary">
                                Contraseña: {participant.personal_password}
                              </Badge>
                            ) : (
                              <Badge variant="outline">Sin contraseña</Badge>
                            )}
                            <Button
                              onClick={() => handleDeleteParticipant(participant.id, participant.name)}
                              disabled={loading}
                              variant="ghost"
                              size="icon"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Regalos deseados:</p>
                          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            {participant.gifts.map((gift, idx) => (
                              <li key={idx}>
                                {gift.gift_name}
                                {gift.image_url && " (con foto)"}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {editingId === participant.id ? (
                          <div className="flex gap-2 mt-2">
                            <Input
                              value={personalPassword}
                              onChange={(e) => setPersonalPassword(e.target.value)}
                              placeholder="Contraseña personal"
                            />
                            <Button
                              onClick={() => handleSetPersonalPassword(participant.id)}
                              size="sm"
                            >
                              Guardar
                            </Button>
                            <Button
                              onClick={() => setEditingId(null)}
                              variant="outline"
                              size="sm"
                            >
                              Cancelar
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => {
                              setEditingId(participant.id);
                              setPersonalPassword(participant.personal_password || "");
                            }}
                            variant="outline"
                            size="sm"
                          >
                            Asignar Contraseña Personal
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {event?.draw_completed && (
          <Alert className="bg-green-50 border-green-200">
            <AlertDescription className="text-green-800">
              El sorteo ha sido completado. Los participantes pueden ver sus asignaciones en la página de revelación.
            </AlertDescription>
          </Alert>
        )}

        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-900">Zona Peligrosa</CardTitle>
            <CardDescription>
              Usa esto solo si necesitas empezar desde cero
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleCleanupData} 
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Limpiando...
                </>
              ) : (
                "Limpiar Todos los Datos"
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
