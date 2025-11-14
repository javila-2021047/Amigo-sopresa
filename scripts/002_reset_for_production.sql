-- Script para limpiar todos los datos de prueba antes de publicar
-- IMPORTANTE: Ejecutar este script SOLO UNA VEZ antes de la primera vez con tu familia

-- Eliminar todos los participantes y sus regalos (cascada automática)
DELETE FROM participants;

-- Eliminar todos los eventos
DELETE FROM events;

-- Insertar un nuevo evento limpio
INSERT INTO events (name, admin_password) 
VALUES ('Amigo Secreto Familiar 2024', 'admin123');

-- Verificación: mostrar que todo está limpio
SELECT 'Eventos:' as tabla, COUNT(*) as registros FROM events
UNION ALL
SELECT 'Participantes:', COUNT(*) FROM participants
UNION ALL
SELECT 'Regalos:', COUNT(*) FROM gifts;
