import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { CheckCircle2, XCircle, RotateCcw, Trophy, BookOpen } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

const questions: Question[] = [
  {
    id: 1,
    question: '¿Qué condición debe cumplirse para que un punto material esté en equilibrio?',
    options: [
      'La suma de todas las fuerzas debe ser máxima',
      'La suma vectorial de todas las fuerzas debe ser cero',
      'Debe haber al menos tres fuerzas actuando',
      'Las fuerzas deben ser todas iguales'
    ],
    correctAnswer: 1,
    explanation: 'Para que un punto material esté en equilibrio, la suma vectorial de todas las fuerzas que actúan sobre él debe ser igual a cero (ΣF = 0).'
  },
  {
    id: 2,
    question: 'Si dos fuerzas de 10N actúan sobre un punto material en direcciones opuestas, ¿cuál es la fuerza resultante?',
    options: [
      '20N',
      '10N',
      '0N',
      '5N'
    ],
    correctAnswer: 2,
    explanation: 'Cuando dos fuerzas iguales actúan en direcciones opuestas (180°), se anulan entre sí, resultando en una fuerza neta de 0N, lo que indica equilibrio.'
  },
  {
    id: 3,
    question: '¿Qué tipo de equilibrio tiene un objeto que, al ser desplazado ligeramente, regresa a su posición original?',
    options: [
      'Equilibrio inestable',
      'Equilibrio neutro',
      'Equilibrio estable',
      'Equilibrio dinámico'
    ],
    correctAnswer: 2,
    explanation: 'El equilibrio estable ocurre cuando un objeto, al ser perturbado, tiende a regresar a su posición de equilibrio original debido a las fuerzas restauradoras.'
  },
  {
    id: 4,
    question: 'En un sistema de fuerzas concurrentes en equilibrio, ¿cuántas ecuaciones independientes se pueden plantear en 2D?',
    options: [
      'Una ecuación',
      'Dos ecuaciones',
      'Tres ecuaciones',
      'Cuatro ecuaciones'
    ],
    correctAnswer: 1,
    explanation: 'En 2D, se pueden plantear dos ecuaciones independientes: ΣFx = 0 y ΣFy = 0, correspondientes a las componentes en los ejes x e y.'
  },
  {
    id: 5,
    question: 'Si tres fuerzas mantienen un punto en equilibrio y dos de ellas forman un ángulo de 90°, ¿qué representa la tercera fuerza?',
    options: [
      'La suma aritmética de las otras dos',
      'La diferencia de las otras dos',
      'La resultante (hipotenusa) de las otras dos con signo opuesto',
      'El promedio de las otras dos'
    ],
    correctAnswer: 2,
    explanation: 'La tercera fuerza debe ser igual en magnitud pero opuesta en dirección a la resultante de las otras dos fuerzas para mantener el equilibrio.'
  },
  {
    id: 6,
    question: '¿Qué principio establece que un cuerpo permanece en reposo o en movimiento rectilíneo uniforme si la fuerza neta es cero?',
    options: [
      'Principio de Arquímedes',
      'Primera Ley de Newton (Ley de Inercia)',
      'Ley de Hooke',
      'Principio de Pascal'
    ],
    correctAnswer: 1,
    explanation: 'La Primera Ley de Newton o Ley de Inercia establece que un objeto permanece en su estado de reposo o movimiento uniforme si la suma de fuerzas es cero.'
  }
];

export default function EducationalQuiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState<boolean[]>(
    new Array(questions.length).fill(false)
  );
  const [quizCompleted, setQuizCompleted] = useState(false);

  const handleAnswerSelect = (index: number) => {
    if (showExplanation) return;
    setSelectedAnswer(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null) return;

    const isCorrect = selectedAnswer === questions[currentQuestion].correctAnswer;
    
    if (isCorrect && !answeredQuestions[currentQuestion]) {
      setScore(score + 1);
    }

    const newAnswered = [...answeredQuestions];
    newAnswered[currentQuestion] = true;
    setAnsweredQuestions(newAnswered);

    setShowExplanation(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    } else {
      setQuizCompleted(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setScore(0);
    setAnsweredQuestions(new Array(questions.length).fill(false));
    setQuizCompleted(false);
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];

  if (quizCompleted) {
    const percentage = (score / questions.length) * 100;
    
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="flex justify-center mb-4"
            >
              <Trophy size={80} className="text-yellow-500" />
            </motion.div>
            <CardTitle>¡Quiz Completado!</CardTitle>
            <CardDescription>
              Has terminado el quiz sobre equilibrio del punto material
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center space-y-4">
              <div>
                <p className="text-gray-600 mb-2">Tu puntuación</p>
                <p className="text-indigo-600">
                  {score} de {questions.length} preguntas correctas
                </p>
              </div>

              <div className="w-full max-w-xs mx-auto">
                <Progress value={percentage} className="h-3" />
                <p className="mt-2 text-gray-600">{percentage.toFixed(0)}%</p>
              </div>

              <div className="pt-4">
                {percentage >= 80 && (
                  <Badge className="bg-green-100 text-green-800 border-green-300">
                    ¡Excelente trabajo!
                  </Badge>
                )}
                {percentage >= 60 && percentage < 80 && (
                  <Badge className="bg-blue-100 text-blue-800 border-blue-300">
                    ¡Buen trabajo!
                  </Badge>
                )}
                {percentage < 60 && (
                  <Badge className="bg-orange-100 text-orange-800 border-orange-300">
                    Sigue practicando
                  </Badge>
                )}
              </div>
            </div>

            <Button onClick={resetQuiz} className="w-full bg-indigo-600 hover:bg-indigo-700">
              <RotateCcw className="mr-2" />
              Reintentar Quiz
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-3xl mx-auto"
    >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <Badge variant="outline" className="text-indigo-600 border-indigo-300">
              <BookOpen className="mr-1" size={14} />
              Pregunta {currentQuestion + 1} de {questions.length}
            </Badge>
            <span className="text-sm text-gray-600">Puntuación: {score}/{questions.length}</span>
          </div>
          <Progress value={progress} className="mb-4" />
          <CardTitle>{currentQ.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-3"
            >
              {currentQ.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = index === currentQ.correctAnswer;
                const showResult = showExplanation;

                let buttonClass = 'w-full justify-start text-left h-auto py-4 px-4 ';
                
                if (showResult) {
                  if (isCorrect) {
                    buttonClass += 'border-green-500 bg-green-50 hover:bg-green-50';
                  } else if (isSelected && !isCorrect) {
                    buttonClass += 'border-red-500 bg-red-50 hover:bg-red-50';
                  } else {
                    buttonClass += 'opacity-50';
                  }
                } else if (isSelected) {
                  buttonClass += 'border-indigo-500 bg-indigo-50';
                }

                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={buttonClass}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={showExplanation}
                  >
                    <span className="flex-1">{option}</span>
                    {showResult && isCorrect && (
                      <CheckCircle2 className="ml-2 text-green-600" size={20} />
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <XCircle className="ml-2 text-red-600" size={20} />
                    )}
                  </Button>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {showExplanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-blue-50 border border-blue-200 rounded-lg p-4"
            >
              <h4 className="text-blue-900 mb-2">Explicación:</h4>
              <p className="text-blue-800 text-sm">{currentQ.explanation}</p>
            </motion.div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handlePreviousQuestion}
              disabled={currentQuestion === 0}
              className="flex-1"
            >
              Anterior
            </Button>
            
            {!showExplanation ? (
              <Button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                Confirmar Respuesta
              </Button>
            ) : (
              <Button
                onClick={handleNextQuestion}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
              >
                {currentQuestion < questions.length - 1 ? 'Siguiente' : 'Finalizar'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
