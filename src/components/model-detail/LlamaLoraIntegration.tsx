import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { fineTuneWithLora, generateWithLlama } from "@/services/llamaService";
import { toast } from "sonner";

interface LlamaLoraIntegrationProps {
  modelId: string;
  domain: string;
}

export default function LlamaLoraIntegration({ modelId, domain }: LlamaLoraIntegrationProps) {
  const [isFineTuning, setIsFineTuning] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [trainingExamples, setTrainingExamples] = useState([
    { input: "What is " + domain + "?", output: domain + " is a specialized field that..." },
    { input: "How does " + domain + " work?", output: domain + " works by..." },
  ]);

  const handleFineTune = async () => {
    if (!trainingExamples.length) {
      toast.error('Please add at least one training example');
      return;
    }

    setIsFineTuning(true);
    try {
      const result = await fineTuneWithLora(domain, trainingExamples);
      toast.success('Model fine-tuned successfully!');
      console.log('Fine-tuning result:', result);
    } catch (error) {
      console.error('Fine-tuning failed:', error);
      toast.error('Failed to fine-tune model');
    } finally {
      setIsFineTuning(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateWithLlama(prompt, domain);
      setResponse(result.response);
    } catch (error) {
      console.error('Generation failed:', error);
      toast.error('Failed to generate response');
    } finally {
      setIsGenerating(false);
    }
  };

  const addTrainingExample = () => {
    setTrainingExamples([...trainingExamples, { input: '', output: '' }]);
  };

  const updateTrainingExample = (index: number, field: 'input' | 'output', value: string) => {
    const updated = [...trainingExamples];
    updated[index] = { ...updated[index], [field]: value };
    setTrainingExamples(updated);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>LLaMA + LoRA Fine-tuning</CardTitle>
          <CardDescription>
            Fine-tune LLaMA with LoRA adapters for the {domain} domain
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Training Examples</Label>
            {trainingExamples.map((example, index) => (
              <div key={index} className="space-y-2 p-4 border rounded-lg">
                <div>
                  <Label>Input</Label>
                  <Input
                    value={example.input}
                    onChange={(e) => updateTrainingExample(index, 'input', e.target.value)}
                    placeholder="Enter input text..."
                  />
                </div>
                <div>
                  <Label>Expected Output</Label>
                  <Textarea
                    value={example.output}
                    onChange={(e) => updateTrainingExample(index, 'output', e.target.value)}
                    placeholder="Enter expected output..."
                    rows={3}
                  />
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addTrainingExample} className="mt-2">
              Add Example
            </Button>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={handleFineTune} disabled={isFineTuning}>
            {isFineTuning ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Fine-tuning...
              </>
            ) : (
              'Start Fine-tuning'
            )}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test Generation</CardTitle>
          <CardDescription>
            Test your fine-tuned model with custom prompts
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="prompt">Prompt</Label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter your prompt here..."
              rows={3}
            />
          </div>
          {response && (
            <div className="space-y-2">
              <Label>Response</Label>
              <div className="p-4 bg-muted rounded-md">
                <p className="whitespace-pre-line">{response}</p>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Response'
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
