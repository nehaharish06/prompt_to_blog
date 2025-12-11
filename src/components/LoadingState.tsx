import { PenLine } from "lucide-react";

const LoadingState = () => {
  return (
    <div className="w-full max-w-2xl mx-auto text-center py-16 animate-fade-in">
      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6">
        <PenLine className="w-10 h-10 text-primary animate-pulse" />
      </div>
      <h3 className="text-2xl font-serif font-semibold text-foreground mb-3">
        Crafting your blog post...
      </h3>
      <p className="text-muted-foreground text-lg">
        Our AI is writing a comprehensive 1000-word article for you.
      </p>
      <div className="flex justify-center gap-1 mt-8">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-3 h-3 rounded-full bg-primary animate-typing"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingState;
