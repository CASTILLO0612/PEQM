import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { RotateCcw, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { Label } from './ui/label';

interface GameObject {
  id: string;
  type: 'cube' | 'sphere' | 'cylinder' | 'pyramid' | 'cone';
  mass: number;
  position: number; // Position on beam (-200 to 200, 0 is center)
  force: number; // Applied force in Newtons
  angle: number; // Force angle in degrees
  color: string;
}

const objectTypes = [
  { type: 'cube' as const, mass: 5, color: '#ef4444', label: 'Cubo (5kg)' },
  { type: 'sphere' as const, mass: 3, color: '#3b82f6', label: 'Esfera (3kg)' },
  { type: 'cylinder' as const, mass: 4, color: '#10b981', label: 'Cilindro (4kg)' },
  { type: 'pyramid' as const, mass: 6, color: '#f59e0b', label: 'Pirámide (6kg)' },
  { type: 'cone' as const, mass: 3.5, color: '#8b5cf6', label: 'Cono (3.5kg)' },
];

export default function BalanceGame() {
  const [objects, setObjects] = useState<GameObject[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [beamAngle, setBeamAngle] = useState(0);
  const [isBalanced, setIsBalanced] = useState(true);

  const BEAM_LENGTH = 400;
  const BEAM_CENTER_X = 250;
  const BEAM_Y = 200;
  const FULCRUM_HEIGHT = 30;

  useEffect(() => {
    calculateBalance();
    drawBalance();
  }, [objects, beamAngle]);

  const calculateBalance = () => {
    if (objects.length === 0) {
      setBeamAngle(0);
      setIsBalanced(true);
      return;
    }

    // Calculate total torque
    let totalTorque = 0;
    const g = 9.8; // gravity

    objects.forEach(obj => {
      // Torque from weight (mass * g * distance)
      const weightTorque = obj.mass * g * obj.position;
      
      // Torque from applied force
      const forceRadians = (obj.angle * Math.PI) / 180;
      const forceY = obj.force * Math.sin(forceRadians);
      const forceTorque = forceY * obj.position;
      
      totalTorque += weightTorque + forceTorque;
    });

    // Update beam angle based on torque
    const maxAngle = 15;
    const angleFactor = 0.1;
    const newAngle = Math.max(-maxAngle, Math.min(maxAngle, totalTorque * angleFactor));
    setBeamAngle(newAngle);

    // Check if balanced (within tolerance)
    setIsBalanced(Math.abs(totalTorque) < 5);
  };

  const drawBalance = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw background grid
    ctx.strokeStyle = '#f3f4f6';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, canvas.height);
      ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(canvas.width, i);
      ctx.stroke();
    }

    // Draw fulcrum (triangle)
    ctx.fillStyle = '#6b7280';
    ctx.beginPath();
    ctx.moveTo(BEAM_CENTER_X, BEAM_Y);
    ctx.lineTo(BEAM_CENTER_X - 15, BEAM_Y + FULCRUM_HEIGHT);
    ctx.lineTo(BEAM_CENTER_X + 15, BEAM_Y + FULCRUM_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // Draw base
    ctx.fillStyle = '#4b5563';
    ctx.fillRect(BEAM_CENTER_X - 30, BEAM_Y + FULCRUM_HEIGHT, 60, 10);

    // Calculate beam endpoints with rotation
    const angleRad = (beamAngle * Math.PI) / 180;
    const leftX = BEAM_CENTER_X - (BEAM_LENGTH / 2) * Math.cos(angleRad);
    const leftY = BEAM_Y + (BEAM_LENGTH / 2) * Math.sin(angleRad);
    const rightX = BEAM_CENTER_X + (BEAM_LENGTH / 2) * Math.cos(angleRad);
    const rightY = BEAM_Y - (BEAM_LENGTH / 2) * Math.sin(angleRad);

    // Draw beam
    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftX, leftY);
    ctx.lineTo(rightX, rightY);
    ctx.stroke();

    // Draw scale marks on beam
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 2;
    for (let i = -200; i <= 200; i += 50) {
      const t = i / (BEAM_LENGTH / 2);
      const markX = BEAM_CENTER_X + t * (BEAM_LENGTH / 2) * Math.cos(angleRad);
      const markY = BEAM_Y - t * (BEAM_LENGTH / 2) * Math.sin(angleRad);
      
      const perpX = Math.sin(angleRad) * 8;
      const perpY = Math.cos(angleRad) * 8;
      
      ctx.beginPath();
      ctx.moveTo(markX - perpX, markY - perpY);
      ctx.lineTo(markX + perpX, markY + perpY);
      ctx.stroke();
    }

    // Draw objects on beam
    objects.forEach(obj => {
      const t = obj.position / (BEAM_LENGTH / 2);
      const objX = BEAM_CENTER_X + t * (BEAM_LENGTH / 2) * Math.cos(angleRad);
      const objY = BEAM_Y - t * (BEAM_LENGTH / 2) * Math.sin(angleRad);

      // Draw object
      ctx.fillStyle = obj.color;
      ctx.strokeStyle = selectedObjectId === obj.id ? '#fbbf24' : '#1f2937';
      ctx.lineWidth = selectedObjectId === obj.id ? 3 : 2;

      if (obj.type === 'cube') {
        const size = 20 + obj.mass * 2;
        ctx.fillRect(objX - size/2, objY - size - 5, size, size);
        ctx.strokeRect(objX - size/2, objY - size - 5, size, size);
      } else if (obj.type === 'sphere') {
        const radius = 10 + obj.mass * 2;
        ctx.beginPath();
        ctx.arc(objX, objY - radius - 5, radius, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'cylinder') {
        const width = 15 + obj.mass * 2;
        const height = 25 + obj.mass * 2;
        ctx.fillRect(objX - width/2, objY - height - 5, width, height);
        ctx.strokeRect(objX - width/2, objY - height - 5, width, height);
        // Top ellipse
        ctx.beginPath();
        ctx.ellipse(objX, objY - height - 5, width/2, 5, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'pyramid') {
        const base = 20 + obj.mass * 2;
        const height = 30 + obj.mass * 2;
        ctx.beginPath();
        ctx.moveTo(objX, objY - height - 5);
        ctx.lineTo(objX - base/2, objY - 5);
        ctx.lineTo(objX + base/2, objY - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obj.type === 'cone') {
        const base = 18 + obj.mass * 2;
        const height = 28 + obj.mass * 2;
        // Draw cone body
        ctx.beginPath();
        ctx.moveTo(objX, objY - height - 5);
        ctx.lineTo(objX - base/2, objY - 5);
        ctx.lineTo(objX + base/2, objY - 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Draw base ellipse
        ctx.beginPath();
        ctx.ellipse(objX, objY - 5, base/2, 5, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }

      // Draw force vector if force > 0
      if (obj.force > 0) {
        const forceScale = 2;
        const forceRadians = (obj.angle * Math.PI) / 180;
        const forceEndX = objX + obj.force * forceScale * Math.cos(forceRadians);
        const forceEndY = objY - obj.force * forceScale * Math.sin(forceRadians);

        ctx.strokeStyle = '#f59e0b';
        ctx.fillStyle = '#f59e0b';
        ctx.lineWidth = 2;

        // Arrow line
        ctx.beginPath();
        ctx.moveTo(objX, objY);
        ctx.lineTo(forceEndX, forceEndY);
        ctx.stroke();

        // Arrowhead
        const headLength = 10;
        const angle = Math.atan2(objY - forceEndY, forceEndX - objX);
        ctx.beginPath();
        ctx.moveTo(forceEndX, forceEndY);
        ctx.lineTo(
          forceEndX - headLength * Math.cos(angle - Math.PI / 6),
          forceEndY + headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          forceEndX - headLength * Math.cos(angle + Math.PI / 6),
          forceEndY + headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
      }

      // Draw mass label
      ctx.fillStyle = '#1f2937';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${obj.mass}kg`, objX, objY + 20);
    });

    // Draw center line
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(BEAM_CENTER_X, 0);
    ctx.lineTo(BEAM_CENTER_X, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw balance indicator
    const indicatorY = 350;
    ctx.fillStyle = isBalanced ? '#10b981' : '#ef4444';
    ctx.beginPath();
    ctx.arc(BEAM_CENTER_X, indicatorY, 5, 0, 2 * Math.PI);
    ctx.fill();
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicked on an object
    const angleRad = (beamAngle * Math.PI) / 180;
    
    for (const obj of objects) {
      const t = obj.position / (BEAM_LENGTH / 2);
      const objX = BEAM_CENTER_X + t * (BEAM_LENGTH / 2) * Math.cos(angleRad);
      const objY = BEAM_Y - t * (BEAM_LENGTH / 2) * Math.sin(angleRad);
      
      const size = 30 + obj.mass * 2;
      if (Math.abs(x - objX) < size && Math.abs(y - objY) < size) {
        setSelectedObjectId(obj.id);
        setIsDragging(true);
        setDragOffset({ x: x - objX, y: y - objY });
        return;
      }
    }

    setSelectedObjectId(null);
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedObjectId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;

    // Calculate position on beam (-200 to 200)
    const newPosition = Math.max(-200, Math.min(200, x - BEAM_CENTER_X));

    setObjects(objects.map(obj => 
      obj.id === selectedObjectId 
        ? { ...obj, position: newPosition }
        : obj
    ));
  };

  const handleCanvasMouseUp = () => {
    setIsDragging(false);
  };

  const addObject = (type: 'cube' | 'sphere' | 'cylinder' | 'pyramid' | 'cone') => {
    const objectType = objectTypes.find(t => t.type === type)!;
    const newObject: GameObject = {
      id: `obj-${Date.now()}`,
      type,
      mass: objectType.mass,
      position: 0,
      force: 0,
      angle: 0,
      color: objectType.color,
    };
    setObjects([...objects, newObject]);
    setSelectedObjectId(newObject.id);
  };

  const removeObject = (id: string) => {
    setObjects(objects.filter(obj => obj.id !== id));
    if (selectedObjectId === id) {
      setSelectedObjectId(null);
    }
  };

  const updateSelectedObject = (field: 'force' | 'angle', value: number) => {
    if (!selectedObjectId) return;
    setObjects(objects.map(obj => 
      obj.id === selectedObjectId 
        ? { ...obj, [field]: value }
        : obj
    ));
  };

  const reset = () => {
    setObjects([]);
    setSelectedObjectId(null);
    setBeamAngle(0);
  };

  const selectedObject = objects.find(obj => obj.id === selectedObjectId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Balanza Interactiva</CardTitle>
          <CardDescription>
            Arrastra objetos sobre la balanza y ajusta las fuerzas aplicadas para lograr el equilibrio
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Canvas */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg border p-4 mb-4">
                <canvas
                  ref={canvasRef}
                  width={500}
                  height={400}
                  className="w-full h-auto cursor-move"
                  onClick={handleCanvasClick}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                />
              </div>

              <div className="flex items-center justify-center gap-4">
                {isBalanced ? (
                  <Badge className="bg-green-100 text-green-800 border-green-300">
                    <CheckCircle className="mr-1" size={16} />
                    ¡Balanza equilibrada!
                  </Badge>
                ) : (
                  <Badge variant="outline" className="border-orange-300 text-orange-800">
                    <XCircle className="mr-1" size={16} />
                    Balanza desequilibrada
                  </Badge>
                )}
                <span className="text-sm text-gray-600">
                  Ángulo: {beamAngle.toFixed(1)}°
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="space-y-4">
              <Card className="bg-gray-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Agregar Objetos</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {objectTypes.map((objType) => (
                    <Button
                      key={objType.type}
                      onClick={() => addObject(objType.type)}
                      variant="outline"
                      className="w-full justify-start text-sm"
                      style={{ borderLeft: `4px solid ${objType.color}` }}
                    >
                      {objType.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>

              {selectedObject && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Card className="bg-indigo-50 border-indigo-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">
                          Objeto Seleccionado
                        </CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeObject(selectedObject.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <Label className="text-sm">
                          Tipo: {selectedObject.type}
                        </Label>
                      </div>
                      <div>
                        <Label className="text-sm">
                          Masa: {selectedObject.mass} kg
                        </Label>
                      </div>
                      <div>
                        <Label className="text-sm text-gray-600">
                          Posición: {selectedObject.position.toFixed(0)} cm
                        </Label>
                        <p className="text-xs text-gray-500 mt-1">
                          Arrastra el objeto en el canvas
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm text-gray-600">
                          Fuerza aplicada: {selectedObject.force.toFixed(0)} N
                        </Label>
                        <Slider
                          value={[selectedObject.force]}
                          onValueChange={([value]: number[]) => updateSelectedObject('force', value)}
                          min={0}
                          max={50}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label className="text-sm text-gray-600">
                          Ángulo de fuerza: {selectedObject.angle.toFixed(0)}°
                        </Label>
                        <Slider
                          value={[selectedObject.angle]}
                          onValueChange={([value]: number[]) => updateSelectedObject('angle', value)}
                          min={0}
                          max={360}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              <Card className="bg-gray-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Objetos en balanza</CardTitle>
                </CardHeader>
                <CardContent>
                  {objects.length === 0 ? (
                    <p className="text-sm text-gray-500">
                      No hay objetos en la balanza
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {objects.map((obj) => (
                        <Button
                          key={obj.id}
                          variant={selectedObjectId === obj.id ? "default" : "outline"}
                          size="sm"
                          className="w-full justify-start text-xs"
                          onClick={() => setSelectedObjectId(obj.id)}
                          style={{ 
                            borderLeft: `4px solid ${obj.color}`,
                            backgroundColor: selectedObjectId === obj.id ? '#4f46e5' : undefined
                          }}
                        >
                          {obj.type} - {obj.mass}kg
                        </Button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button 
                onClick={reset} 
                variant="outline" 
                className="w-full"
              >
                <RotateCcw className="mr-2" size={16} />
                Reiniciar
              </Button>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="text-blue-900 mb-2">Instrucciones:</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Haz clic en "Agregar Objetos" para colocar figuras en la balanza</li>
              <li>• Arrastra los objetos horizontalmente para cambiar su posición</li>
              <li>• Selecciona un objeto y ajusta la fuerza aplicada y su ángulo</li>
              <li>• Intenta equilibrar la balanza para que el ángulo sea cercano a 0°</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
