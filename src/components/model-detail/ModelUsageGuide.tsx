
import React from "react";
import { Card } from "@/components/ui/card";

interface ModelUsageGuideProps {
  category: string;
}

const ModelUsageGuide = ({ category }: ModelUsageGuideProps) => {
  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-2">How to Use</h2>
      <div className="space-y-4">
        {category === "Text Generation" && (
          <>
            <p className="text-sm text-muted-foreground">
              This AI model specializes in generating human-like text based on your prompts.
            </p>
            <ul className="space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Type your prompt or question in the chat</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>The more specific your prompt, the better the results</span>
              </li>
              <li className="flex gap-2">
                <span className="text-primary">•</span>
                <span>Ask for revisions if the output needs tweaking</span>
              </li>
            </ul>
          </>
        )}
      </div>
    </Card>
  );
};

export default ModelUsageGuide;
