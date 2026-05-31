import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/presentation/components/ui/card";

interface ErrorStateProps {
  message: string;
  suggestion?: string;
}

export function ErrorState({ message, suggestion }: ErrorStateProps) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="flex items-start gap-3 p-4">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          <p className="font-medium text-red-800">{message}</p>
          {suggestion && (
            <p className="mt-1 text-sm text-red-700">{suggestion}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
