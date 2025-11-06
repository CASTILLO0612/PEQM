import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { RotateCcw } from 'lucide-react';

type SurfaceType = 'concave' | 'convex' | 'flat';
type EquilibriumType = 'stable' | 'unstable' | 'neutral' | 'none';

export default function EquilibriumTypes() {
  const [surfaceType, setSurfaceType] = useState<SurfaceType>('concave');
  const [ballPosition, setBallPosition] = useState(250); // x position
  const [isDragging, setIsDragging] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const [ballVelocity, setBallVelocity] = useState(0);
  const [equilibriumType, setEquilibriumType] = useState<EquilibriumType>('none');

  const CANVAS_WIDTH = 500;
  const CANVAS_HEIGHT = 400;
  const BALL_RADIUS = 15;

  useEffect(() => {
    drawScene();
    if (!isDragging) {
      animate();
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [surfaceType, ballPosition, isDragging]);

  const getSurfaceY = (x: number, type: SurfaceType): number => {
    const centerX = CANVAS_WIDTH / 2;
    const normalizedX = (x - centerX) / (CANVAS_WIDTH / 2);
    
    switch (type) {
      case 'concave':
        // Parabola opening upward (bowl shape)
        return 200 + normalizedX * normalizedX * 100;
      case 'convex':
        // Parabola opening downward (hill shape)
        return 300 - normalizedX * normalizedX * 100;
      case 'flat':
        return 250;
      default:
        return 250;
    }
  };

  const getEquilibriumType = (x: number, type: SurfaceType): EquilibriumType => {
    const centerX = CANVAS_WIDTH / 2;
    const tolerance = 30;

    switch (type) {
      case 'concave':
        // Stable equilibrium at the bottom
        if (Math.abs(x - centerX) < tolerance) {
          return 'stable';
        }
        return 'none';
      case 'convex':
        // Unstable equilibrium at the top
        if (Math.abs(x - centerX) < tolerance) {
          return 'unstable';
        }
        return 'none';
      case 'flat':
        // Neutral equilibrium everywhere
        return 'neutral';
      default:
        return 'none';
    }
  };

  const animate = () => {
    if (isDragging) return;

    setBallPosition(prevPosition => {
      let newPosition = prevPosition;
      let newVelocity = ballVelocity;

      if (surfaceType === 'concave') {
        // Ball rolls to center (stable)
        const centerX = CANVAS_WIDTH / 2;
        const distance = centerX - prevPosition;
        const force = distance * 0.02;
        newVelocity += force;
        newVelocity *= 0.95; // damping
        newPosition += newVelocity;
      } else if (surfaceType === 'convex') {
        // Ball rolls away from center (unstable)
        const centerX = CANVAS_WIDTH / 2;
        const distance = prevPosition - centerX;
        if (Math.abs(distance) > 5) {
          const force = distance * 0.02;
          newVelocity += force;
          newVelocity *= 0.98;
          newPosition += newVelocity;
        }
      }
      // For flat surface, ball stays where it is (neutral)

      // Keep ball within bounds
      newPosition = Math.max(BALL_RADIUS + 20, Math.min(CANVAS_WIDTH - BALL_RADIUS - 20, newPosition));
      
      setBallVelocity(newVelocity);
      setEquilibriumType(getEquilibriumType(newPosition, surfaceType));
      
      return newPosition;
    });

    animationRef.current = requestAnimationFrame(animate);
  };

  const drawScene = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw background
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw grid
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 20) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i < CANVAS_HEIGHT; i += 20) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }

    // Draw surface
    ctx.beginPath();
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 4;
    for (let x = 0; x <= CANVAS_WIDTH; x += 2) {
      const y = getSurfaceY(x, surfaceType);
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();

    // Fill area under surface
    ctx.lineTo(CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.lineTo(0, CANVAS_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = 'rgba(75, 85, 99, 0.1)';
    ctx.fill();

    // Draw center line
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(CANVAS_WIDTH / 2, 0);
    ctx.lineTo(CANVAS_WIDTH / 2, CANVAS_HEIGHT);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw ball
    const ballY = getSurfaceY(ballPosition, surfaceType);
    
    // Ball shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.beginPath();
    ctx.ellipse(ballPosition, ballY + BALL_RADIUS + 2, BALL_RADIUS * 0.8, BALL_RADIUS * 0.3, 0, 0, 2 * Math.PI);
    ctx.fill();

    // Ball gradient
    const gradient = ctx.createRadialGradient(
      ballPosition - 5, 
      ballY - BALL_RADIUS - 5, 
      2,
      ballPosition, 
      ballY - BALL_RADIUS, 
      BALL_RADIUS
    );
    gradient.addColorStop(0, '#60a5fa');
    gradient.addColorStop(1, '#2563eb');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ballPosition, ballY - BALL_RADIUS, BALL_RADIUS, 0, 2 * Math.PI);
    ctx.fill();

    // Ball outline
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ball highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.beginPath();
    ctx.arc(ballPosition - 5, ballY - BALL_RADIUS - 5, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Draw equilibrium point marker
    const centerX = CANVAS_WIDTH / 2;
    const centerY = getSurfaceY(centerX, surfaceType);
    ctx.fillStyle = surfaceType === 'concave' ? '#10b981' : surfaceType === 'convex' ? '#ef4444' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(centerX, centerY - BALL_RADIUS, 6, 0, 2 * Math.PI);
    ctx.fill();
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ballY = getSurfaceY(ballPosition, surfaceType);
    const distance = Math.sqrt(
      Math.pow(x - ballPosition, 2) + Math.pow(y - (ballY - BALL_RADIUS), 2)
    );

    if (distance <= BALL_RADIUS) {
      setIsDragging(true);
      setBallVelocity(0);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;

    const newPosition = Math.max(BALL_RADIUS + 20, Math.min(CANVAS_WIDTH - BALL_RADIUS - 20, x));
    setBallPosition(newPosition);
    setEquilibriumType(getEquilibriumType(newPosition, surfaceType));
  };

  const handleCanvasMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      setBallVelocity(0);
      animate();
    }
  };

  const reset = () => {
    setBallPosition(CANVAS_WIDTH / 2);
    setBallVelocity(0);
    setEquilibriumType(getEquilibriumType(CANVAS_WIDTH / 2, surfaceType));
  };

  const getEquilibriumInfo = (type: EquilibriumType) => {
    switch (type) {
      case 'stable':
        return {
          color: 'bg-green-100 text-green-800 border-green-300',
          text: 'Equilibrio Estable',
          description: 'La esfera regresa a su posición de equilibrio cuando es perturbada'
        };
      case 'unstable':
        return {
          color: 'bg-red-100 text-red-800 border-red-300',
          text: 'Equilibrio Inestable',
          description: 'La esfera se aleja de su posición de equilibrio cuando es perturbada'
        };
      case 'neutral':
        return {
          color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
          text: 'Equilibrio Neutro',
          description: 'La esfera permanece en equilibrio en cualquier posición'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800 border-gray-300',
          text: 'Fuera de Equilibrio',
          description: 'Mueve la esfera para encontrar el punto de equilibrio'
        };
    }
  };

  const equilibriumInfo = getEquilibriumInfo(equilibriumType);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Tipos de Equilibrio</CardTitle>
          <CardDescription>
            Explora los diferentes tipos de equilibrio moviendo la esfera sobre diferentes superficies
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Canvas */}
            <div className="md:col-span-2">
              <div className="bg-white rounded-lg border p-4 mb-4">
                <canvas
                  ref={canvasRef}
                  width={CANVAS_WIDTH}
                  height={CANVAS_HEIGHT}
                  className="w-full h-auto cursor-grab active:cursor-grabbing"
                  onMouseDown={handleCanvasMouseDown}
                  onMouseMove={handleCanvasMouseMove}
                  onMouseUp={handleCanvasMouseUp}
                  onMouseLeave={handleCanvasMouseUp}
                />
              </div>

              <div className="flex items-center justify-center">
                <Badge className={equilibriumInfo.color}>
                  {equilibriumInfo.text}
                </Badge>
              </div>
              <p className="text-center text-sm text-gray-600 mt-2">
                {equilibriumInfo.description}
              </p>
            </div>

            {/* Controls */}
            <div className="space-y-4">
              <Card className="bg-gray-50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Tipo de Superficie</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    onClick={() => {
                      setSurfaceType('concave');
                      reset();
                    }}
                    variant={surfaceType === 'concave' ? 'default' : 'outline'}
                    className="w-full justify-start"
                  >
                    Cóncava (Valle)
                  </Button>
                  <Button
                    onClick={() => {
                      setSurfaceType('convex');
                      reset();
                    }}
                    variant={surfaceType === 'convex' ? 'default' : 'outline'}
                    className="w-full justify-start"
                  >
                    Convexa (Colina)
                  </Button>
                  <Button
                    onClick={() => {
                      setSurfaceType('flat');
                      reset();
                    }}
                    variant={surfaceType === 'flat' ? 'default' : 'outline'}
                    className="w-full justify-start"
                  >
                    Plana
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-blue-50 border-blue-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Explicación</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {surfaceType === 'concave' && (
                    <div>
                      <h4 className="text-blue-900 mb-1">Equilibrio Estable</h4>
                      <p className="text-sm text-blue-800">
                        En una superficie cóncava, la esfera tiende a rodar hacia el punto más bajo. 
                        Si la desplazas, regresará al centro.
                      </p>
                    </div>
                  )}
                  {surfaceType === 'convex' && (
                    <div>
                      <h4 className="text-blue-900 mb-1">Equilibrio Inestable</h4>
                      <p className="text-sm text-blue-800">
                        En una superficie convexa, la esfera puede estar en equilibrio en la cima, 
                        pero cualquier perturbación la hará rodar hacia abajo.
                      </p>
                    </div>
                  )}
                  {surfaceType === 'flat' && (
                    <div>
                      <h4 className="text-blue-900 mb-1">Equilibrio Neutro</h4>
                      <p className="text-sm text-blue-800">
                        En una superficie plana, la esfera está en equilibrio en cualquier posición. 
                        No hay fuerzas que la hagan regresar o alejarse.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Button onClick={reset} variant="outline" className="w-full">
                <RotateCcw className="mr-2" size={16} />
                Reiniciar Posición
              </Button>
            </div>
          </div>

          <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <h4 className="text-purple-900 mb-2">Instrucciones:</h4>
            <ul className="text-sm text-purple-800 space-y-1">
              <li>• Selecciona un tipo de superficie (cóncava, convexa o plana)</li>
              <li>• Arrastra la esfera azul con el mouse a diferentes posiciones</li>
              <li>• Observa cómo se comporta la esfera al soltarla</li>
              <li>• El punto marcado indica la posición de equilibrio</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
