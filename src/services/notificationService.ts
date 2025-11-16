import { supabase } from "@/integrations/supabase/client";

export type NotificationType = "reminder" | "suggestion" | "productivity_insight" | "overdue";

export interface NotificationHistory {
  id: string;
  user_id: string;
  task_id: string | null;
  notification_type: NotificationType;
  message: string;
  sent_at: string;
  was_clicked: boolean;
}

/**
 * Request notification permission from the browser
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return false;
  }

  if (Notification.permission === "granted") {
    return true;
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }

  return false;
}

/**
 * Send a browser notification
 */
export async function sendBrowserNotification(
  title: string,
  options?: NotificationOptions
): Promise<Notification | null> {
  const hasPermission = await requestNotificationPermission();

  if (!hasPermission) {
    console.warn("Notification permission not granted");
    return null;
  }

  try {
    const notification = new Notification(title, {
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      ...options,
    });

    return notification;
  } catch (error) {
    console.error("Error sending notification:", error);
    return null;
  }
}

/**
 * Record a notification in the database
 */
export async function recordNotification(
  taskId: string | null,
  type: NotificationType,
  message: string
): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("notification_history")
      .insert({
        user_id: user.id,
        task_id: taskId,
        notification_type: type,
        message: message,
      });

    if (error) throw error;
  } catch (error) {
    console.error("Error recording notification:", error);
  }
}

/**
 * Send a task reminder notification
 */
export async function sendTaskReminder(
  taskId: string,
  taskTitle: string,
  dueDate?: string
): Promise<void> {
  const message = dueDate
    ? `Reminder: "${taskTitle}" is due soon`
    : `Don't forget about: "${taskTitle}"`;

  const notification = await sendBrowserNotification("Task Reminder", {
    body: message,
    tag: `task-${taskId}`,
    data: { taskId, type: "reminder" },
  });

  if (notification) {
    await recordNotification(taskId, "reminder", message);

    notification.onclick = () => {
      window.focus();
      window.location.href = `/task/${taskId}`;
      notification.close();
    };
  }
}

/**
 * Send an overdue task notification
 */
export async function sendOverdueNotification(
  taskId: string,
  taskTitle: string
): Promise<void> {
  const message = `"${taskTitle}" is overdue! Take action now.`;

  const notification = await sendBrowserNotification("Overdue Task ⚠️", {
    body: message,
    tag: `overdue-${taskId}`,
    requireInteraction: true,
    data: { taskId, type: "overdue" },
  });

  if (notification) {
    await recordNotification(taskId, "overdue", message);

    notification.onclick = () => {
      window.focus();
      window.location.href = `/task/${taskId}`;
      notification.close();
    };
  }
}

/**
 * Send an AI suggestion notification
 */
export async function sendAISuggestionNotification(
  suggestionText: string,
  taskId?: string
): Promise<void> {
  const message = suggestionText.length > 100
    ? suggestionText.substring(0, 97) + "..."
    : suggestionText;

  const notification = await sendBrowserNotification("AI Productivity Tip 💡", {
    body: message,
    tag: `ai-suggestion-${Date.now()}`,
    data: { taskId, type: "suggestion" },
  });

  if (notification) {
    await recordNotification(taskId || null, "suggestion", message);

    if (taskId) {
      notification.onclick = () => {
        window.focus();
        window.location.href = `/task/${taskId}`;
        notification.close();
      };
    }
  }
}

/**
 * Check for overdue tasks and send notifications
 */
export async function checkOverdueTasks(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.notification_enabled) return;

    const { data: tasks } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "completed")
      .not("due_date", "is", null);

    if (!tasks) return;

    const now = new Date();
    const overdueTasks = tasks.filter(
      (task) => task.due_date && new Date(task.due_date) < now
    );

    for (const task of overdueTasks) {
      await sendOverdueNotification(task.id, task.title);
    }
  } catch (error) {
    console.error("Error checking overdue tasks:", error);
  }
}

/**
 * Check for upcoming tasks and send reminders
 */
export async function checkUpcomingTasks(): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!profile || !profile.notification_enabled) return;

    const { data: tasks } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "completed")
      .not("due_date", "is", null);

    if (!tasks) return;

    const now = new Date();
    const reminderWindow = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

    const upcomingTasks = tasks.filter((task) => {
      if (!task.due_date) return false;
      const dueDate = new Date(task.due_date);
      return dueDate > now && dueDate <= reminderWindow;
    });

    for (const task of upcomingTasks) {
      await sendTaskReminder(task.id, task.title, task.due_date);
    }
  } catch (error) {
    console.error("Error checking upcoming tasks:", error);
  }
}

/**
 * Initialize notification scheduler
 */
export function initializeNotificationScheduler(): () => void {
  // Check immediately on initialization
  requestNotificationPermission();

  // Check for overdue tasks every 30 minutes
  const overdueInterval = setInterval(checkOverdueTasks, 30 * 60 * 1000);

  // Check for upcoming tasks every 2 hours
  const upcomingInterval = setInterval(checkUpcomingTasks, 2 * 60 * 60 * 1000);

  // Return cleanup function
  return () => {
    clearInterval(overdueInterval);
    clearInterval(upcomingInterval);
  };
}
