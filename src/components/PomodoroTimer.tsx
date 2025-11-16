import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Play, Pause, RotateCcw, Coffee, Brain } from "lucide-react";
import { toast } from "sonner";

interface PomodoroTimerProps {
  onPomodoroComplete?: () => void;
}

const PomodoroTimer = ({ onPomodoroComplete }: PomodoroTimerProps) => {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const totalSeconds = isBreak ? 5 * 60 : 25 * 60;
  const currentSeconds = minutes * 60 + seconds;
  const progress = ((totalSeconds - currentSeconds) / totalSeconds) * 100;

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && (minutes > 0 || seconds > 0)) {
      interval = setInterval(() => {
        if (seconds === 0) {
          if (minutes === 0) {
            // Timer completed
            handleTimerComplete();
          } else {
            setMinutes(minutes - 1);
            setSeconds(59);
          }
        } else {
          setSeconds(seconds - 1);
        }
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, minutes, seconds]);

  const handleTimerComplete = () => {
    setIsActive(false);
    playSound();

    if (isBreak) {
      toast.success("Break finished! Ready to focus again?");
      setIsBreak(false);
      setMinutes(25);
      setSeconds(0);
    } else {
      const newCount = pomodorosCompleted + 1;
      setPomodorosCompleted(newCount);
      toast.success(`Pomodoro #${newCount} completed! 🎉 Take a break!`);
      setIsBreak(true);
      setMinutes(5);
      setSeconds(0);
      if (onPomodoroComplete) {
        onPomodoroComplete();
      }
    }
  };

  const playSound = () => {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    if (isBreak) {
      setMinutes(5);
    } else {
      setMinutes(25);
    }
    setSeconds(0);
  };

  const skipBreak = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(25);
    setSeconds(0);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading flex items-center gap-2">
          {isBreak ? (
            <>
              <Coffee className="h-5 w-5" />
              Break Time
            </>
          ) : (
            <>
              <Brain className="h-5 w-5" />
              Pomodoro Timer
            </>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Timer Display */}
        <div className="text-center">
          <div className={`text-6xl font-bold font-mono ${isBreak ? "text-green-600" : "text-primary"}`}>
            {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {isBreak ? "Take a break and relax" : "Stay focused on your task"}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0:00</span>
            <span>{isBreak ? "5:00" : "25:00"}</span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-2">
          <Button onClick={toggleTimer} className="flex-1" size="lg">
            {isActive ? (
              <>
                <Pause className="h-5 w-5 mr-2" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-5 w-5 mr-2" />
                Start
              </>
            )}
          </Button>
          <Button onClick={resetTimer} variant="outline" size="lg">
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>

        {isBreak && (
          <Button onClick={skipBreak} variant="outline" className="w-full">
            Skip Break
          </Button>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between pt-4 border-t">
          <span className="text-sm text-muted-foreground">Pomodoros Today</span>
          <span className="text-2xl font-bold">{pomodorosCompleted}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default PomodoroTimer;
