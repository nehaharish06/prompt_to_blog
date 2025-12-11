import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2 } from "lucide-react";

interface PromptInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}

const PromptInput = ({ onGenerate, isGenerating }: PromptInputProps) => {
  const [prompt, setPrompt] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim() && !isGenerating) {
      onGenerate(prompt.trim());
    }
  };

  const examplePrompts = [
    "The future of artificial intelligence in healthcare",
    "Sustainable living tips for urban dwellers",
    "The psychology behind effective leadership",
  ];

  return (
    <div className="w-full max-w-3xl mx-auto animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your blog topic or idea..."
            className="min-h-[140px] text-lg p-6 resize-none bg-card border-border shadow-soft focus:shadow-elevated transition-shadow duration-300 font-sans"
            disabled={isGenerating}
          />
          <div className="absolute bottom-4 right-4 text-sm text-muted-foreground">
            {prompt.length} characters
          </div>
        </div>

        <Button
          type="submit"
          disabled={!prompt.trim() || isGenerating}
          className="w-full h-14 text-lg font-medium gap-3 bg-primary hover:bg-primary/90 text-primary-foreground shadow-soft hover:shadow-elevated transition-all duration-300"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating your blog...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Blog Post
            </>
          )}
        </Button>
      </form>

      {!isGenerating && (
        <div className="mt-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <p className="text-sm text-muted-foreground mb-3 font-medium">Try an example:</p>
          <div className="flex flex-wrap gap-2">
            {examplePrompts.map((example, index) => (
              <button
                key={index}
                onClick={() => setPrompt(example)}
                className="px-4 py-2 text-sm bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-colors duration-200"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PromptInput;
