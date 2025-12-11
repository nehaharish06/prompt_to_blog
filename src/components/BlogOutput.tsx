import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Copy, Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

interface BlogOutputProps {
  content: string;
  isStreaming: boolean;
  onReset: () => void;
}

const BlogOutput = ({ content, isStreaming, onReset }: BlogOutputProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success("Blog copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-serif font-semibold text-foreground">
            Your Generated Blog
          </h2>
          {isStreaming && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="w-2 h-2 bg-primary rounded-full animate-typing" />
              Writing...
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground px-3 py-1 bg-secondary rounded-full">
            {wordCount} words
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            disabled={isStreaming || !content}
            className="gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onReset}
            className="gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            New Blog
          </Button>
        </div>
      </div>

      <article className="bg-card rounded-lg shadow-elevated p-8 md:p-12 border border-border">
        <div className="blog-content prose prose-lg max-w-none">
          <ReactMarkdown
            components={{
              h1: ({ children }) => (
                <h1 className="text-4xl font-bold mb-6 mt-0 font-serif text-foreground">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-semibold mb-4 mt-8 font-serif text-foreground">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl font-medium mb-3 mt-6 font-serif text-foreground">
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-lg leading-relaxed mb-4 text-foreground/90 font-sans">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="mb-4 pl-6 list-disc space-y-2">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-4 pl-6 list-decimal space-y-2">{children}</ol>
              ),
              li: ({ children }) => (
                <li className="text-lg leading-relaxed text-foreground/90">{children}</li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-primary pl-6 py-2 my-6 italic text-muted-foreground">
                  {children}
                </blockquote>
              ),
              strong: ({ children }) => (
                <strong className="font-semibold text-foreground">{children}</strong>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
          
          {isStreaming && (
            <span className="inline-block w-0.5 h-6 bg-primary animate-typing ml-1" />
          )}
        </div>
      </article>
    </div>
  );
};

export default BlogOutput;
