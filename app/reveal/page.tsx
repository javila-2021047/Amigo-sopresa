"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Gift, Lock, PartyPopper, ArrowLeft } from 'lucide-react';
import Link from "next/link";

interface Participant {
  id: string;
  name: string;
  personal_password: string | null;
}

interface AssignedPerson {
  name: string;
  gifts: Array<{ gift_name: string; image_url: string | null; gift_order: number }>;
}

export default function RevealPage() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [assignedPerson, setAssignedPerson] = useState<AssignedPerson | null>(null);
  const [error, setError] = useState("");
  const [drawCompleted, setDrawCompleted] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    const { data: event } = await supabase
      .from("events")
      .select("id, draw_completed")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (event) {
      setDrawCompleted(event.draw_completed);

      if (event.draw_completed) {
        const { data } = await supabase
          .from("participants")
          .select("id, name, personal_password")
          .eq("event_id", event.id)
          .order("name");

        if (data) {
          setParticipants(data);
        }
      }
    }
  };

  const handleReveal = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const participant = participants.find((p) => p.id === selectedParticipant);
    if (!participant) {
      setError("Selecciona un participante");
      return;
    }

    if (participant.personal_password !== password) {
      setError("Contraseña incorrecta");
      return;
    }

    console.log("[v0] Fetching assigned person for participant:", participant.id);
    
    const { data, error: fetchError } = await supabase
      .from("participants")
      .select("assigned_to")
      .eq("id", participant.id)
      .single();

    console.log("[v0] Assigned to ID:", data?.assigned_to);

    if (fetchError || !data?.assigned_to) {
      console.log("[v0] Error fetching assignment:", fetchError);
      setError("No se pudo cargar tu amigo secreto");
      return;
    }

    const { data: assignedData, error: assignedError } = await supabase
      .from("participants")
      .select(`
        name,
        gifts (
          gift_name,
          image_url,
          gift_order
        )
      `)
      .eq("id", data.assigned_to)
      .single();

    console.log("[v0] Assigned person data:", assignedData);

    if (assignedError || !assignedData) {
      console.log("[v0] Error fetching assigned person:", assignedError);
      setError("No se pudo cargar la información");
      return;
    }

    setAssignedPerson(assignedData as AssignedPerson);
    setRevealed(true);
  };

  if (!drawCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Sorteo No Realizado</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <AlertDescription>
                El administrador aún no ha realizado el sorteo. Por favor espera a que se complete.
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

  if (revealed && assignedPerson) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-rose-50 via-red-50 to-amber-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <PartyPopper className="h-16 w-16 text-green-600" />
            </div>
            <CardTitle className="text-3xl text-green-700">
              Tu Amigo Secreto es...
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-red-900 mb-4">{assignedPerson.name}</p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-center">Regalos que desea:</h3>
              <div className="space-y-4">
                {assignedPerson.gifts
                  .sort((a, b) => a.gift_order - b.gift_order)
                  .map((gift, index) => (
                    <Card key={index} className="bg-amber-50">
                      <CardContent className="pt-6">
                        <div className="flex items-start gap-4">
                          <Badge className="mt-1">{index + 1}</Badge>
                          <div className="flex-1">
                            <p className="text-lg font-semibold">{gift.gift_name}</p>
                            {gift.image_url && (
                              <img
                                src={gift.image_url || "/placeholder.svg"}
                                alt={gift.gift_name}
                                className="mt-3 max-h-48 rounded-md object-cover"
                              />
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>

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
            <Lock className="h-6 w-6 text-green-600" />
            Descubre tu Amigo Secreto
          </CardTitle>
          <CardDescription>Busca tu nombre e ingresa tu contraseña personal</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleReveal} className="space-y-4">
            <div>
              <Label htmlFor="participant">Tu Nombre</Label>
              <select
                id="participant"
                value={selectedParticipant || ""}
                onChange={(e) => setSelectedParticipant(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                required
              >
                <option value="">Selecciona tu nombre</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="password">Contraseña Personal</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña personal"
                required
              />
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
              <Gift className="h-4 w-4 mr-2" />
              Revelar mi Amigo Secreto
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
