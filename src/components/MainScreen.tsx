import { motion } from 'motion/react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { ArrowLeft } from 'lucide-react';
import BalanceGame from './BalanceGame';
import EducationalQuiz from './EducationalQuiz';
import EquilibriumTypes from './EquilibriumTypes';

interface MainScreenProps {
  onBack: () => void;
}

export default function MainScreen({ onBack }: MainScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen p-4 md:p-8"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="mr-2" size={20} />
            Volver
          </Button>
        </div>

        <Tabs defaultValue="game" className="w-full">
          <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="game">Balanza</TabsTrigger>
            <TabsTrigger value="equilibrium">Tipos de Equilibrio</TabsTrigger>
            <TabsTrigger value="quiz">Quiz Educativo</TabsTrigger>
          </TabsList>

          <TabsContent value="game">
            <BalanceGame />
          </TabsContent>

          <TabsContent value="equilibrium">
            <EquilibriumTypes />
          </TabsContent>

          <TabsContent value="quiz">
            <EducationalQuiz />
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}
