import { supabase } from "@/integrations/supabase/client";

export type SuggestionType = "completion_strategy" | "time_management" | "productivity_insight";

export interface AISuggestion {
  id: string;
  user_id: string;
  task_id: string | null;
  suggestion_text: string;
  suggestion_type: SuggestionType;
  context: any;
  is_read: boolean;
  created_at: string;
}

export interface GenerateSuggestionParams {
  taskId?: string;
  taskTitle: string;
  taskDescription?: string;
  taskPriority: string;
  taskProgress: number;
  suggestionType: SuggestionType;
  userContext?: {
    energyLevel?: number;
    mood?: string;
    recentCheckIns?: any[];
  };
}

/**
 * Generate an AI suggestion for a task using Gemini
 */
export async function generateAISuggestion(
  params: GenerateSuggestionParams
): Promise<AISuggestion> {
  try {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      throw new Error("User not authenticated");
    }

    const response = await supabase.functions.invoke("generate-ai-suggestion", {
      body: params,
    });

    if (response.error) {
      throw new Error(response.error.message || "Failed to generate AI suggestion");
    }

    return response.data.suggestion;
  } catch (error) {
    console.error("Error generating AI suggestion:", error);
    throw error;
  }
}

/**
 * Get AI suggestions for a specific task
 */
export async function getTaskSuggestions(taskId: string): Promise<AISuggestion[]> {
  try {
    const { data, error } = await supabase
      .from("ai_suggestions")
      .select("*")
      .eq("task_id", taskId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching task suggestions:", error);
    throw error;
  }
}

/**
 * Get all unread AI suggestions for the current user
 */
export async function getUnreadSuggestions(): Promise<AISuggestion[]> {
  try {
    const { data, error } = await supabase
      .from("ai_suggestions")
      .select("*")
      .eq("is_read", false)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching unread suggestions:", error);
    throw error;
  }
}

/**
 * Mark a suggestion as read
 */
export async function markSuggestionAsRead(suggestionId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("ai_suggestions")
      .update({ is_read: true })
      .eq("id", suggestionId);

    if (error) throw error;
  } catch (error) {
    console.error("Error marking suggestion as read:", error);
    throw error;
  }
}

/**
 * Delete a suggestion
 */
export async function deleteSuggestion(suggestionId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("ai_suggestions")
      .delete()
      .eq("id", suggestionId);

    if (error) throw error;
  } catch (error) {
    console.error("Error deleting suggestion:", error);
    throw error;
  }
}

/**
 * Generate a productivity insight based on user's recent activity
 */
export async function generateProductivityInsight(
  userContext: {
    tasksCompleted: number;
    avgEnergyLevel?: number;
    recentCheckIns?: any[];
  }
): Promise<AISuggestion> {
  return generateAISuggestion({
    taskTitle: "Weekly Productivity Review",
    taskPriority: "medium",
    taskProgress: 0,
    suggestionType: "productivity_insight",
    userContext,
  });
}
