import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Clock, Moon, Sun, User, Sparkles, Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { requestNotificationPermission } from "@/services/notificationService";

const Settings = () => {
  const navigate = useNavigate();
  const [workHoursStart, setWorkHoursStart] = useState("09:00");
  const [workHoursEnd, setWorkHoursEnd] = useState("17:00");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [aiEnabled, setAiEnabled] = useState(true);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [notificationFrequency, setNotificationFrequency] = useState(2);

  useEffect(() => {
    loadSettings();
    const savedTheme = localStorage.getItem("theme") as "light" | "dark" || "dark";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  const loadSettings = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("work_hours_start, work_hours_end, ai_enabled, notification_enabled, notification_frequency")
      .eq("id", user.id)
      .single();

    if (profile) {
      setWorkHoursStart(profile.work_hours_start || "09:00");
      setWorkHoursEnd(profile.work_hours_end || "17:00");
      setAiEnabled(profile.ai_enabled !== false);
      setNotificationEnabled(profile.notification_enabled !== false);
      setNotificationFrequency(profile.notification_frequency || 2);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({
        work_hours_start: workHoursStart,
        work_hours_end: workHoursEnd,
        ai_enabled: aiEnabled,
        notification_enabled: notificationEnabled,
        notification_frequency: notificationFrequency,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to save settings");
    } else {
      toast.success("Settings saved successfully");

      // Request notification permission if notifications are enabled
      if (notificationEnabled) {
        await requestNotificationPermission();
      }
    }
    setLoading(false);
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-4xl font-bold">Settings</h1>
            <p className="text-muted-foreground mt-2">Customize your experience</p>
          </div>
          <Button onClick={() => navigate("/dashboard")} variant="outline">
            Back to Dashboard
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Work Hours
            </CardTitle>
            <CardDescription>
              Set your typical work hours for better productivity tracking
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-time">Start Time</Label>
                <Input
                  id="start-time"
                  type="time"
                  value={workHoursStart}
                  onChange={(e) => setWorkHoursStart(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-time">End Time</Label>
                <Input
                  id="end-time"
                  type="time"
                  value={workHoursEnd}
                  onChange={(e) => setWorkHoursEnd(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={handleSave} disabled={loading} className="w-full md:w-auto">
              Save Work Hours
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              {theme === "dark" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
              Appearance
            </CardTitle>
            <CardDescription>
              Choose between light and dark theme
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={toggleTheme} variant="outline" className="w-full md:w-auto">
              {theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Assistant
            </CardTitle>
            <CardDescription>
              Configure AI-powered productivity suggestions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="ai-enabled">Enable AI Suggestions</Label>
                <p className="text-sm text-muted-foreground">
                  Get AI-powered task completion strategies and productivity insights
                </p>
              </div>
              <Switch
                id="ai-enabled"
                checked={aiEnabled}
                onCheckedChange={setAiEnabled}
              />
            </div>
            <Button onClick={handleSave} disabled={loading} className="w-full md:w-auto">
              Save AI Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
            </CardTitle>
            <CardDescription>
              Manage smart notification preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="notifications-enabled">Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive reminders for overdue tasks and upcoming deadlines
                </p>
              </div>
              <Switch
                id="notifications-enabled"
                checked={notificationEnabled}
                onCheckedChange={setNotificationEnabled}
              />
            </div>

            {notificationEnabled && (
              <div className="space-y-2">
                <Label htmlFor="notification-frequency">
                  Check Frequency (hours)
                </Label>
                <Input
                  id="notification-frequency"
                  type="number"
                  min="1"
                  max="24"
                  value={notificationFrequency}
                  onChange={(e) => setNotificationFrequency(Number(e.target.value))}
                  className="w-32"
                />
                <p className="text-xs text-muted-foreground">
                  How often to check for task reminders (1-24 hours)
                </p>
              </div>
            )}

            <Button onClick={handleSave} disabled={loading} className="w-full md:w-auto">
              Save Notification Settings
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <User className="h-5 w-5" />
              Account
            </CardTitle>
            <CardDescription>
              Manage your account settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleSignOut} variant="destructive" className="w-full md:w-auto">
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
