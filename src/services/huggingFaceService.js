import { InferenceClient } from '@huggingface/inference';

export const INFERENCE_MODEL = 'Qwen/Qwen2.5-7B-Instruct';

export const getProjectOverview = async (token, readMeContent) => {
  const hf = new InferenceClient(token);
  
  const response = await hf.chatCompletion({
    model: INFERENCE_MODEL,
    messages: [
      { 
        role: "system", 
        content: `You are a technical analyst. Provide a high-level overview of the GitHub repository. 
        Focus on:
        1. Project Purpose (1-2 sentences)
        2. Key Features
        3. Tech Stack (Frameworks/Libraries)
        4. Quick Start Summary
        Use clean Markdown. Be concise. No conversational fluff. Outline headers with two dashes --, and a : and make them bold instead of real headers in md e.g. -- **Header**:` 
      },
      { role: "user", content: `Analyze this github repo readme: ${readMeContent}` }
    ],
    max_tokens: 800,
    temperature: 0.3,
  });
  const responseContent = response.choices[0]?.message?.content;
  if(!responseContent){
    throw new Error('No response from model');
  }
  return responseContent;
};