import { useState, useCallback } from "react";
import { toast } from "sonner";
import PromptInput from "@/components/PromptInput";
import BlogOutput from "@/components/BlogOutput";
import LoadingState from "@/components/LoadingState";
import { PenLine } from "lucide-react";

const GENERATE_BLOG_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-blog`;

const Index = () => {
  const [blogContent, setBlogContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showOutput, setShowOutput] = useState(false);

  const generateBlog = useCallback(async (prompt: string) => {
    setIsGenerating(true);
    setBlogContent("");
    setShowOutput(true);

    try {
      const response = await fetch(GENERATE_BLOG_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 429) {
          toast.error("Rate limit exceeded. Please wait a moment and try again.");
          setShowOutput(false);
          setIsGenerating(false);
          return;
        }
        
        if (response.status === 402) {
          toast.error("Usage limit reached. Please add credits to continue.");
          setShowOutput(false);
          setIsGenerating(false);
          return;
        }

        throw new Error(errorData.error || "Failed to generate blog");
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let fullContent = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullContent += content;
              setBlogContent(fullContent);
            }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Process remaining buffer
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              fullContent += content;
              setBlogContent(fullContent);
            }
          } catch {
            // Ignore parse errors for leftover data
          }
        }
      }

      toast.success("Blog generated successfully!");
    } catch (error) {
      console.error("Error generating blog:", error);
      toast.error(error instanceof Error ? error.message : "Failed to generate blog");
      setShowOutput(false);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const handleReset = () => {
    setBlogContent("");
    setShowOutput(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <PenLine className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-serif font-semibold text-foreground">
                BlogCraft AI
              </h1>
              <p className="text-sm text-muted-foreground">
                Text to Blog Generator
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {!showOutput ? (
          <div className="max-w-3xl mx-auto">
            {/* Hero Section */}
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
                Transform Ideas into
                <span className="block text-primary">Engaging Blog Posts</span>
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Enter a topic or idea, and our AI will craft a well-structured, 
                1000-word blog post for you in seconds.
              </p>
            </div>

            {/* Input Section */}
            <PromptInput onGenerate={generateBlog} isGenerating={isGenerating} />

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mt-16 animate-slide-up" style={{ animationDelay: "0.3s" }}>
              {[
                {
                  title: "AI-Powered",
                  description: "Powered by advanced language models for high-quality content",
                },
                {
                  title: "Well-Structured",
                  description: "Properly formatted with headings, paragraphs, and lists",
                },
                {
                  title: "1000+ Words",
                  description: "Comprehensive blog posts with substantial content",
                },
              ].map((feature, index) => (
                <div
                  key={index}
                  className="text-center p-6 rounded-lg bg-card border border-border shadow-soft"
                >
                  <h3 className="font-serif font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {isGenerating && !blogContent ? (
              <LoadingState />
            ) : (
              <BlogOutput
                content={blogContent}
                isStreaming={isGenerating}
                onReset={handleReset}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Using Gemini AI •Created By Neha Harish</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
