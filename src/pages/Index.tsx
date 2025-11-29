import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Heart, Sparkles, Mail, Copy, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface EmailResult {
  intent: string;
  subject: string;
  fullEmail: string;
  shortVersion: string;
  detailedVersion: string;
  sweetMessage?: string;
}

const Index = () => {
  const [message, setMessage] = useState("");
  const [tone, setTone] = useState("friendly");
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<EmailResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message first");
      return;
    }

    setIsGenerating(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-email', {
        body: { message, tone }
      });

      if (error) throw error;
      
      setResult(data);
      toast.success("Email generated successfully! 💌");
    } catch (error: any) {
      console.error('Error generating email:', error);
      toast.error(error.message || "Failed to generate email. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-soft">
      {/* Hero Section */}
      <header className="relative overflow-hidden py-12 px-4">
        <div className="absolute top-10 left-10 w-20 h-20 bg-primary/20 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-secondary/20 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }} />
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 mb-4 animate-float">
            <Heart className="w-8 h-8 text-primary animate-glow" fill="currentColor" />
            <Sparkles className="w-6 h-6 text-secondary" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">
            💖 LOVELINK AI
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-3 font-medium">
            Smart Emotional Email Generator
          </p>
          
          <p className="text-lg text-foreground/80 max-w-2xl mx-auto leading-relaxed">
            Write with warmth. Communicate with clarity. Express with heart.
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 pb-20">
        <Card className="p-8 shadow-card backdrop-blur-sm bg-card/80 border-2">
          <div className="space-y-6">
            {/* Input Section */}
            <div className="space-y-2">
              <Label htmlFor="message" className="text-lg font-semibold flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                What would you like to say?
              </Label>
              <Textarea
                id="message"
                placeholder="Type your thoughts or the message you want to write... Be as detailed or brief as you like. Lovelink will understand ✨"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[150px] resize-none text-base border-2 focus:border-primary transition-all"
              />
            </div>

            {/* Tone Selector */}
            <div className="space-y-3">
              <Label className="text-lg font-semibold">Choose your tone</Label>
              <RadioGroup value={tone} onValueChange={setTone} className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { value: "formal", label: "Formal", emoji: "📋" },
                  { value: "friendly", label: "Friendly", emoji: "😊" },
                  { value: "soft", label: "Soft", emoji: "🌸" },
                  { value: "strict", label: "Strict", emoji: "⚡" },
                  { value: "emotional", label: "Emotional", emoji: "💕" },
                ].map(({ value, label, emoji }) => (
                  <Label
                    key={value}
                    htmlFor={value}
                    className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all hover:border-primary hover:shadow-soft ${
                      tone === value ? 'border-primary bg-primary/5 shadow-soft' : 'border-border'
                    }`}
                  >
                    <RadioGroupItem value={value} id={value} className="sr-only" />
                    <span className="text-2xl">{emoji}</span>
                    <span className="font-medium">{label}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !message.trim()}
              className="w-full h-14 text-lg font-semibold bg-gradient-primary hover:shadow-glow transition-all duration-300 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                  Generating your email with love...
                </>
              ) : (
                <>
                  <Heart className="w-5 h-5 mr-2" fill="currentColor" />
                  Generate Email
                </>
              )}
            </Button>
          </div>
        </Card>

        {/* Results Section */}
        {result && (
          <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Intent */}
            <Card className="p-6 shadow-card border-2 border-primary/30 bg-primary/5">
              <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wide">Detected Intent</h3>
              <p className="text-lg text-foreground">{result.intent}</p>
            </Card>

            {/* Subject */}
            <Card className="p-6 shadow-card border-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-secondary mb-2 uppercase tracking-wide">Email Subject</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(result.subject, 'subject')}
                  className="h-8"
                >
                  {copiedField === 'subject' ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-lg font-medium text-foreground">{result.subject}</p>
            </Card>

            {/* Full Email */}
            <Card className="p-6 shadow-card border-2">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-foreground">📧 Full Email</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(result.fullEmail, 'full')}
                >
                  {copiedField === 'full' ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="prose prose-sm max-w-none text-foreground/90 whitespace-pre-wrap">
                {result.fullEmail}
              </div>
            </Card>

            {/* Short Version */}
            <Card className="p-6 shadow-card border-2 bg-accent/5 border-accent/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-foreground">📩 Short Version</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(result.shortVersion, 'short')}
                >
                  {copiedField === 'short' ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <p className="text-foreground/90 leading-relaxed">{result.shortVersion}</p>
            </Card>

            {/* Detailed Version */}
            <Card className="p-6 shadow-card border-2 bg-secondary/5 border-secondary/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-foreground">🌸 Detailed Version</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(result.detailedVersion, 'detailed')}
                >
                  {copiedField === 'detailed' ? (
                    <Check className="w-4 h-4 text-primary" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <div className="prose prose-sm max-w-none text-foreground/90 whitespace-pre-wrap">
                {result.detailedVersion}
              </div>
            </Card>

            {/* Sweet Message */}
            {result.sweetMessage && (
              <Card className="p-6 shadow-glow border-2 bg-gradient-primary/10 border-primary/40">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                    <Heart className="w-5 h-5 text-primary animate-glow" fill="currentColor" />
                    Sweet Message
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(result.sweetMessage!, 'sweet')}
                  >
                    {copiedField === 'sweet' ? (
                      <Check className="w-4 h-4 text-primary" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-foreground/90 leading-relaxed italic">{result.sweetMessage}</p>
              </Card>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-8 text-muted-foreground">
        <p className="text-sm">
          💗 Start writing better emails — with kindness, warmth, and clarity.
        </p>
      </footer>
    </div>
  );
};

export default Index;