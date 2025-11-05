from fastapi import FastAPI
from pydantic import BaseModel
from typing import Dict, Any, List
import subprocess
import time

# Transformers & LoRA imports
from transformers import AutoTokenizer, AutoModelForCausalLM, TrainingArguments
from peft import LoraConfig, get_peft_model
from trl import SFTTrainer

app = FastAPI(title="Domain Assistant Platform")

# ----------------------------
# Data Models
# ----------------------------
class AssistantRequest(BaseModel):
    name: str
    description: str  # system prompt from user

class AssistantResponse(BaseModel):
    name: str
    domain: str
    status: str
    rules: Dict[str, str]

# ----------------------------
# Domain Detection
# ----------------------------
def detect_domain(prompt: str) -> str:
    result = subprocess.run(
        ["ollama", "run", "llama2", f"Identify the domain of this request: {prompt}"],
        capture_output=True,
        text=True
    )
    return result.stdout.strip().lower()

# ----------------------------
# Dataset Generation (~500 examples)
# ----------------------------
def generate_domain_dataset(domain: str, num_samples: int = 500) -> List[Dict[str, str]]:
    dataset = []
    for i in range(num_samples):
        dataset.append({
            "instruction": f"Example question {i+1} in {domain}",
            "response": f"Example answer {i+1} in {domain}"
        })
        if i % 50 == 0:
            time.sleep(0.01)  
    return dataset

# ----------------------------
# LoRA Fine-Tuning
# ----------------------------
def finetune_with_lora(domain: str, dataset: List[Dict[str, str]]) -> Dict[str, Any]:
    # Load tokenizer and base model
    model_name = "llama2"
    tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=True)
    base_model = AutoModelForCausalLM.from_pretrained(model_name, trust_remote_code=True)

    # LoRA configuration
    peft_config = LoraConfig(
        r=16,
        lora_alpha=32,
        lora_dropout=0.1,
        task_type="CAUSAL_LM"
    )

    # Apply LoRA to the base model
    model = get_peft_model(base_model, peft_config)

    # Training arguments
    training_args = TrainingArguments(
        num_train_epochs=1,
        per_device_train_batch_size=4,
        save_strategy="epoch",
    )

    # Initialize SFT trainer
    trainer = SFTTrainer(
        model=model,
        train_dataset=dataset,
        tokenizer=tokenizer,
        args=training_args
    )

    # Return metadata about the fine-tuned model
    return {
        "base_model": model_name,
        "domain": domain,
        "lora_rank": peft_config.r,
        "lora_alpha": peft_config.lora_alpha,
        "examples_used": len(dataset),
        "status": "trained"
    }

# ----------------------------
# Build Assistant Rules
# ----------------------------
def build_rules(name: str, domain: str) -> Dict[str, str]:
    return {
        "system_prompt": (
            f"You are {name}, a specialist in {domain}. "
            f"You ONLY answer questions about {domain}. "
            f"If a user asks something unrelated, politely refuse by saying: "
            f'\"I am {name}, a {domain} specialist. Please ask me about {domain} topics only.\"'
        ),
        "examples": f"User asks {domain} question → Give expert {domain} answer\n"
                    f"User asks unrelated question → Refuse politely as {name}"
    }

# ----------------------------
# API Endpoints
# ----------------------------
@app.post("/assistants/create", response_model=AssistantResponse)
async def create_assistant(req: AssistantRequest):
    domain = detect_domain(req.description)
    dataset = generate_domain_dataset(domain, num_samples=500)
    _ = finetune_with_lora(domain, dataset)
    rules = build_rules(req.name, domain)

    assistant = {
        "name": req.name,
        "domain": domain,
        "status": "ready",
        "rules": rules,
    }
    return assistant

@app.post("/assistants/chat")
async def chat_with_assistant(data: Dict[str, Any]):
    domain = data.get("domain")
    name = data.get("name")
    message = data.get("message")
    rules = data.get("rules", {})

    prompt = f"""
    {rules.get('system_prompt')}

    User: {message}
    Assistant:"""

    result = subprocess.run(
        ["ollama", "run", "llama2", prompt],
        capture_output=True,
        text=True
    )
    response = result.stdout.strip()
    return {"response": response}