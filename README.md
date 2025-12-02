🚀 AI Assistant Platform

A full-stack AI marketplace-style web application where users can create domain-specific AI assistants, fine-tune them using LLaMA + LoRA, chat with them, and persist conversations per authenticated user.

The platform provides a clean UI for non-technical users while handling domain detection, dataset synthesis, LoRA training, and inference in the backend.

⭐ Features
🔐 Authentication

• Supabase Auth — Email/Password

• Per-user data isolation using Row Level Security (RLS)

🤖 AI Assistants

• Each user can create multiple assistants

• Assistants are stored in Postgres (assistants table)

• Domain-specific behavior (Finance, Development, Legal, Education, etc.)

🧠 Model Pipeline (LLaMA + LoRA)

• Domain detection from assistant description

• Synthetic dataset generation using base LLaMA

• LoRA fine-tuning to create a domain-specialized model

• Assistant gets assigned a fine-tuned LLaMA checkpoint

• Inference served through a secure Supabase Edge Function (server-side)

💬 Conversations

• Per-assistant conversation threads

• Messages persisted with full ownership control

• Automatic conversation creation on first chat

🎨 Modern Frontend

• React + Vite + TypeScript

• Tailwind CSS + shadcn/ui

• Real-time chat interface

🛠 Tech Stack
Frontend

• React, Vite, TypeScript

• Tailwind CSS, shadcn/ui

Backend

• FastAPI or Supabase Edge Functions

• LLaMA base model

• LoRA fine-tuning pipeline

• Synthetic dataset generator

• Database Layer

• Supabase Postgres

• RLS-enforced data ownership

• Tables:

  • profiles

  • assistants

  • conversations

  • messages

Model Serving

• LLaMA inference endpoint served via Supabase Edge Function

• LoRA adapters loaded dynamically per assistant

📦 Prerequisites

• Node.js 18+

• Supabase account

• (Optional) GPU machine for LoRA training

• LLaMA base model weights (local or cloud)

📥 Local Setup
1. Install dependencies
   npm i

2. Environment variables

Create .env.local:

VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key


Restart the dev server after adding variables.

3. Supabase Auth Setup (Development)

Go to:
Supabase Dashboard → Auth → Providers → Email

Set:

• Email: ON

• Allow password signups: ON

• Email confirmations: OFF (dev only)

URL Configuration
Site URL: http://localhost:5173

4. Database schema + RLS

Open Supabase SQL Editor and run supabase/schema.sql.

It creates:

• profiles

• assistants (with external_id mapping UI IDs)

• conversations

• messages

• RLS policies

5. Deploy Edge Function (Model Inference)

This function routes all user requests to the fine-tuned LLaMA inference engine.

Install Supabase CLI:

npm install -g supabase


Login:

supabase login


Deploy:

supabase functions deploy llama-chat --project-ref your-project-ref


Set model-path or LoRA adapters:

supabase secrets set LLAMA_MODEL_PATH=your_model_path --project-ref your-project-ref
supabase secrets set LORA_ADAPTER_PATH=your_adapter_folder --project-ref your-project-ref

6. Start the app
npm run dev


Open:
http://localhost:5173

🧑‍💻 Using the App

1. Sign Up / Sign In
   Header shows your email once authenticated.

2. Create Assistant

  • Enter Name + Description

  • Backend identifies domain

  • Synthetic dataset generated

  • LoRA fine-tuning runs

Status becomes Ready

3. Open Assistant → Start Chatting

  • A conversation is created automatically

  • Messages stored per user

  • Assistant uses its own fine-tuned LoRA model
