import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2 } from 'lucide-react';

export function InstructionsCard() {
  return (
    <Card className="border-amber-200 bg-amber-50">
      <CardHeader>
        <CardTitle className="text-amber-900">Instrucciones para el Administrador</CardTitle>
        <CardDescription>Sigue estos pasos antes de compartir con tu familia</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 1:</strong> Establece una contraseña general que compartirás con todos
          </AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 2:</strong> Comparte el link y la contraseña general con tu familia
          </AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 3:</strong> Espera a que todos se registren con sus 3 regalos
          </AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 4:</strong> Asigna una contraseña personal a cada participante
          </AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 5:</strong> Comparte las contraseñas personales con cada uno (por privado)
          </AlertDescription>
        </Alert>
        <Alert>
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            <strong>Paso 6:</strong> Haz clic en "Generar Sorteo" cuando todos estén listos
          </AlertDescription>
        </Alert>
        <Alert className="bg-green-100 border-green-300">
          <AlertDescription className="text-green-900">
            <strong>Paso 7:</strong> Comparte el link de revelación. Cada quien verá su amigo secreto con su contraseña personal
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
