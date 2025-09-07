
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.1.3";

interface RequestBody {
  systemPrompt?: string;
  messages: Array<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  modelName?: string;
}

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info',
      },
    });
  }

  try {
    // Get request body
    const body: RequestBody = await req.json();
    const { systemPrompt, messages = [], modelName } = body;

    // Validate request
    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Get environment variables
    const GEMINI_API_KEY = Deno.env.get('GEMINI_API_KEY');
    if (!GEMINI_API_KEY) {
      console.error('[Supabase Edge Function] Gemini API key is not configured');
      return new Response(
        JSON.stringify({ 
          error: 'Gemini API key is not configured', 
          message: 'Please set the GEMINI_API_KEY secret in your Supabase project.'
        }),
        { 
          status: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          }
        }
      );
    }

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    // Prefer requested model when provided; default to a currently supported public model
    const selectedModel = modelName || "gemini-1.5-flash";
    const model = genAI.getGenerativeModel({ model: selectedModel });

    // Convert messages to Gemini format and combine system prompt
    const formattedMessages = messages.map(msg => msg.content).join('\n');
    const prompt = systemPrompt 
      ? `${systemPrompt}\n\n${formattedMessages}`
      : formattedMessages;

    console.log(`[Supabase Edge Function] Calling Gemini '${selectedModel}' with prompt length: ${prompt.length}`);
    
    // Generate content with Gemini
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    // Return the response
    return new Response(
      JSON.stringify({ 
        response: `[model:${selectedModel}] ${text}`,
        model: selectedModel,
        usage: null, // Gemini doesn't provide token usage info
      }),
      { 
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info',
        } 
      }
    );
  } catch (error) {
    console.error('Error:', error.message);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey, x-client-info',
        } 
      }
    );
  }
});

