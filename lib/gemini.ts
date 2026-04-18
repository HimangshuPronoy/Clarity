import { GoogleGenerativeAI, Schema, SchemaType } from '@google/generative-ai';
import { Strategy } from '../store/useAppStore';

// In a real app we load this from process.env or provide a backend route.
// For now, this requires the user to replace with their key or inject at build time.
const API_KEY = (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_GEMINI_API_KEY) || '';
const genAI = new GoogleGenerativeAI(API_KEY);

const strategySchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    summary: {
      type: SchemaType.STRING,
      description: "A motivating summary of the strategy to reach the user's goal while reducing stress.",
    },
    milestones: {
      type: SchemaType.ARRAY,
      description: "3-5 major milestones to hit the goal.",
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          completed: { type: SchemaType.BOOLEAN },
        },
        required: ["id", "title", "completed"],
      },
    },
    dailyTasks: {
      type: SchemaType.ARRAY,
      description: "Small actionable tasks that the user can do daily.",
      items: {
        type: SchemaType.OBJECT,
        properties: {
          id: { type: SchemaType.STRING },
          title: { type: SchemaType.STRING },
          completed: { type: SchemaType.BOOLEAN },
          estimatedMinutes: { type: SchemaType.INTEGER, description: "Estimated time to complete in minutes (e.g., 15, 30, 45)" },
          energyLevel: { type: SchemaType.STRING, format: "enum", description: "Energy required: 'Low', 'Medium', or 'High'", enum: ["Low", "Medium", "High"] },
        },
        required: ["id", "title", "completed", "estimatedMinutes", "energyLevel"],
      },
    },
  },
  required: ["summary", "milestones", "dailyTasks"],
};

export async function generateStrategy(answers: string[]): Promise<Strategy> {
  if (!API_KEY) {
    console.warn("No Gemini API key provided. Returning mock data.");
    return {
      summary: "This is a mock strategy because no API key was found.",
      milestones: [{ id: "m1", title: "Setup API Key", completed: false }],
      dailyTasks: [{ id: "d1", title: "Add EXPO_PUBLIC_GEMINI_API_KEY to .env", completed: false }],
    };
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: strategySchema,
    },
  });

  const prompt = `
    You are an elite productivity and life coach.
    A user has just completed an onboarding flow to overcome their stress and achieve a grand goal.
    Their exact answers to the 10 questions are listed below. 
    Note: The answer to Q1 is their name.

    ${answers.map((a, i) => `Q${i + 1}: ${a}`).join('\n')}

    Synthesize this information and provide a structured JSON response containing:
    1. A short, punchy 'Mission Objective' (max 12 words) for the summary field. Address the user by their name from Q1. Make it deeply personal and highly specific. Do NOT write a paragraph.
    2. 3 to 5 major milestones. These must be highly specific, measurable steps that break down their ultimate goal (Q3).
    3. 3 to 5 daily tasks. These must be ultra-specific, bite-sized, actionable things they can do TODAY based on their answer to Q8 (first step) and Q5 (time commitment).
       - For each task, provide a realistic \`estimatedMinutes\` (e.g., 5, 15, 30).
       - For each task, provide an \`energyLevel\` required ("Low", "Medium", "High"). Minimize High energy tasks.
  `;

  try {
    const result = await model.generateContent(prompt);
    const jsonStr = result.response.text();
    return JSON.parse(jsonStr) as Strategy;
  } catch (error) {
    console.error("Gemini Generation Error", error);
    throw error;
  }
}

const unblockerSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    microTask: {
      type: SchemaType.STRING,
      description: "An incredibly small, 5-minute action step.",
    },
    empathyText: {
      type: SchemaType.STRING,
      description: "A short, 1-sentence empathic encouragement.",
    }
  },
  required: ["microTask", "empathyText"],
};

export async function generateUnblockerStep(taskTitle: string) {
  if (!API_KEY) {
    return {
      microTask: "Just open the related app or document and stare at it for 1 minute.",
      empathyText: "I know you're stuck, but you can do just one minute.",
    };
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: unblockerSchema,
    },
  });

  const prompt = `
    The user is procrastinating and feeling paralyzed by this daily task: "${taskTitle}".
    They are experiencing friction and overwhelm.
    Provide a highly empathetic, gentle 1-sentence encouragement.
    Then, break this task down into an aggressively tiny, 5-minute microscopic first step that requires almost zero willpower to start.
  `;

  try {
    const result = await model.generateContent(prompt);
    const jsonStr = result.response.text();
    return JSON.parse(jsonStr) as { microTask: string, empathyText: string };
  } catch (error) {
    console.error("Unblocker Generation Error", error);
    throw error;
  }
}

export async function processBrainDump(dumpRawText: string): Promise<Strategy> {
  if (!API_KEY) {
    console.warn("No Gemini API key provided. Returning mock data.");
    return {
      summary: "Mock AI Brain Dump Analysis",
      milestones: [{ id: "m1", title: "Analyze brain dump", completed: false }],
      dailyTasks: [{ id: "d1", title: "Add EXPO_PUBLIC_GEMINI_API_KEY", completed: false, estimatedMinutes: 15, energyLevel: "Low" }],
    };
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: strategySchema, // We re-use the same core schema
    },
  });

  const prompt = `
    You are an elite productivity and life coach.
    Your client just provided a chaotic "Brain Dump" of their current thoughts, anxieties, ideas, and ambitions:
    
    "${dumpRawText}"
    
    Synthesize this chaos and provide a structured JSON response to grant them a strategic advantage:
    1. A short, punchy 'Mission Objective' (max 12 words) for the summary field capturing the core theme of their dump.
    2. 3 to 5 major strategic milestones. These must be highly specific, measurable steps that target the root of their anxieties or ambitions.
    3. 3 to 5 daily tasks. These must be ultra-specific, high-velocity, actionable things they can do TODAY to build massive momentum and clear out their listed problems. Give them a structural advantage.
       - For each task, provide a realistic \`estimatedMinutes\` (e.g., 5, 15, 30).
       - For each task, provide an \`energyLevel\` required ("Low", "Medium", "High"). Minimize High energy tasks.
    
    Return pure JSON conforming to the structural schema.
  `;

  try {
    const result = await model.generateContent(prompt);
    const jsonStr = result.response.text();
    return JSON.parse(jsonStr) as Strategy;
  } catch (error) {
    console.error("Brain Dump Generation Error", error);
    throw error;
  }
}

const clarifyIdeaSchema: Schema = {
  type: SchemaType.OBJECT,
  properties: {
    coreConcept: {
      type: SchemaType.STRING,
      description: "A clear, concise, 1-2 sentence core concept extracted from the chaotic idea.",
    },
    actionableSteps: {
      type: SchemaType.ARRAY,
      description: "3 highly actionable, clear steps to start executing this idea.",
      items: { type: SchemaType.STRING },
    },
    potentialPitfalls: {
      type: SchemaType.ARRAY,
      description: "1-2 potential pitfalls or things to watch out for.",
      items: { type: SchemaType.STRING },
    },
  },
  required: ["coreConcept", "actionableSteps", "potentialPitfalls"],
};

export async function clarifyIdea(rawIdeaText: string) {
  if (!API_KEY) {
    console.warn("No Gemini API key provided. Returning mock data.");
    return {
      coreConcept: "Mock: Building an AI tool to help with daily scheduling.",
      actionableSteps: ["Research existing AI schedulers", "Define the MVP features", "Set up a database"],
      potentialPitfalls: ["Overcomplicating the MVP", "Ignoring user privacy"],
    };
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: clarifyIdeaSchema,
    },
  });

  const prompt = `
    You are an elite product strategist and creative clarifier.
    Your client just provided a chaotic, unclear idea they have in their mind:
    
    "${rawIdeaText}"
    
    Transform this unstructured idea into a clear, concept. 
    Provide a structured JSON response containing:
    1. A 'coreConcept' which clearly and concisely defines the idea in 1-2 sentences.
    2. 'actionableSteps': A list of 3 highly actionable, immediate steps to begin executing this idea.
    3. 'potentialPitfalls': 1-2 potential risks or pitfalls they should watch out for.
    
    Return pure JSON conforming to the structural schema.
  `;

  try {
    const result = await model.generateContent(prompt);
    const jsonStr = result.response.text();
    return JSON.parse(jsonStr) as { coreConcept: string, actionableSteps: string[], potentialPitfalls: string[] };
  } catch (error) {
    console.error("Idea Clarification Error", error);
    throw error;
  }
}

export async function synthesizeWeeklyThoughts(rawThoughtsRawText: string[]) {
  if (!API_KEY) {
    console.warn("No Gemini API key provided. Returning mock data.");
    return {
      coreConcept: "Mock Weekly Synthesis: You are focused on building AI tools and simplifying your life.",
      actionableSteps: ["Review all notes and find the common thread", "Start a new project based on the trend", "Create a daily habit out of this process"],
      potentialPitfalls: ["Losing track of original ideas", "Getting overwhelmed by too many concepts"],
    };
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: clarifyIdeaSchema,
    },
  });

  const prompt = `
    You are an elite product strategist and creative clarifier.
    Your client has provided a collection of chaotic, disconnected daily thoughts from the past week:
    
    ${rawThoughtsRawText.map((t, i) => `Thought ${i + 1}: "${t}"`).join('\n')}
    
    Analyze all these inputs and find the hidden connections. Synthesize these fragmented ideas into ONE single, powerful, overarching concept that represents their week's true focus.
    
    Provide a structured JSON response containing:
    1. A 'coreConcept' which clearly and concisely defines the ultimate unified idea in 1-2 sentences.
    2. 'actionableSteps': A list of 3 highly actionable, immediate steps they can take next week to start executing on this unified concept.
    3. 'potentialPitfalls': 1-2 potential risks or pitfalls they should watch out for based on their patterns.
    
    Return pure JSON conforming to the structural schema.
  `;

  try {
    const result = await model.generateContent(prompt);
    const jsonStr = result.response.text();
    return JSON.parse(jsonStr) as { coreConcept: string, actionableSteps: string[], potentialPitfalls: string[] };
  } catch (error) {
    console.error("Weekly Synthesis Error", error);
    throw error;
  }
}
