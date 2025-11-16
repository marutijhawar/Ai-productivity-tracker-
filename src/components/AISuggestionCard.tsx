import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, X, Loader2, ThumbsUp } from "lucide-react";
import { AISuggestion, markSuggestionAsRead, deleteSuggestion } from "@/services/geminiService";
import { toast } from "sonner";

interface AISuggestionCardProps {
  suggestion: AISuggestion;
  onDismiss?: () => void;
}

const AISuggestionCard = ({ suggestion, onDismiss }: AISuggestionCardProps) => {
  const [isMarking, setIsMarking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const suggestionTypeLabels = {
    completion_strategy: "Task Strategy",
    time_management: "Time Management",
    productivity_insight: "Productivity Insight",
  };

  const suggestionTypeColors = {
    completion_strategy: "bg-blue-100 text-blue-800",
    time_management: "bg-purple-100 text-purple-800",
    productivity_insight: "bg-green-100 text-green-800",
  };

  const handleMarkAsRead = async () => {
    if (suggestion.is_read) return;

    setIsMarking(true);
    try {
      await markSuggestionAsRead(suggestion.id);
      toast.success("Marked as helpful!");
      if (onDismiss) onDismiss();
    } catch (error) {
      toast.error("Failed to mark suggestion");
    } finally {
      setIsMarking(false);
    }
  };

  const handleDismiss = async () => {
    setIsDeleting(true);
    try {
      await deleteSuggestion(suggestion.id);
      if (onDismiss) onDismiss();
    } catch (error) {
      toast.error("Failed to dismiss suggestion");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle className="font-heading text-lg">AI Suggestion</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={handleDismiss}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <X className="h-4 w-4" />
            )}
          </Button>
        </div>
        <Badge className={suggestionTypeColors[suggestion.suggestion_type]}>
          {suggestionTypeLabels[suggestion.suggestion_type]}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm whitespace-pre-wrap">{suggestion.suggestion_text}</div>

        {!suggestion.is_read && (
          <div className="flex gap-2">
            <Button
              onClick={handleMarkAsRead}
              disabled={isMarking}
              size="sm"
              className="flex-1"
            >
              {isMarking ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <ThumbsUp className="h-4 w-4 mr-2" />
              )}
              Helpful
            </Button>
          </div>
        )}

        <div className="text-xs text-muted-foreground">
          {new Date(suggestion.created_at).toLocaleString()}
        </div>
      </CardContent>
    </Card>
  );
};

export default AISuggestionCard;
