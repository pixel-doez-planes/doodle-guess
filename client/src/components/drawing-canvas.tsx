import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface DrawingCanvasProps {
  pathData: string;
  category: string;
}

export function DrawingCanvas({ pathData, category }: DrawingCanvasProps) {
  return (
    <div className="relative">
      <Card className="aspect-square w-full max-w-[500px] mx-auto bg-white dark:bg-gray-900 overflow-visible p-4 md:p-6" data-testid="card-drawing">
        <motion.svg
          viewBox="0 0 400 400"
          className="w-full h-full"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          data-testid="svg-drawing"
        >
          <motion.path
            d={pathData}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-foreground"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
          />
        </motion.svg>
      </Card>
      
      <div className="absolute -top-3 left-1/2 -translate-x-1/2">
        <Badge 
          variant="secondary" 
          className="text-sm font-semibold px-4 py-1 shadow-md"
          data-testid="badge-category"
        >
          {category}
        </Badge>
      </div>
    </div>
  );
}
