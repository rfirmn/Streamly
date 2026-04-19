import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../../configs/config.js';

export class GeminiAnalyzer {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor() {
        this.genAI = new GoogleGenerativeAI(config.gemini.apiKey);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    }

    /**
     * Agent 1: Short-term Analyst (5m)
     * Focuses on immediate sentiment and hot topics.
     */
    async analyzeShortTerm(messages: any[]): Promise<string> {
        if (messages.length === 0) return "No data to analyze.";

        const prompt = `
            You are a Real-time Chat Analyst. 
            Task: Analyze the last 5 minutes of TikTok Live chat messages.
            Focus: Immediate sentiment, rapid-fire topics, and current "vibe" of the audience.
            
            Messages:
            ${this.formatMessages(messages)}
        `;

        return this.generate(prompt, "Short-term analysis failed.");
    }

    /**
     * Agent 2: Mid-term Trend Analyst (20m)
     * Focuses on sustained trends and evolving discussions.
     */
    async analyzeMidTerm(messages: any[]): Promise<string> {
        if (messages.length === 0) return "No data to analyze.";

        const prompt = `
            You are a Trend Specialist. 
            Task: Analyze the last 20 minutes of TikTok Live chat messages.
            Focus: Identify emerging trends, key questions from users, and how the discussion has evolved.
            
            Messages:
            ${this.formatMessages(messages)}
        `;

        return this.generate(prompt, "Mid-term analysis failed.");
    }

    /**
     * Agent 3: Long-term Stream Auditor (45m)
     * Provides a comprehensive summary and stream health report.
     */
    async analyzeLongTerm(messages: any[]): Promise<string> {
        if (messages.length === 0) return "No data to analyze.";

        const prompt = `
            You are a Senior Stream Auditor. 
            Task: Analyze the last 45 minutes of TikTok Live chat messages for a full session summary.
            Focus: Comprehensive overview, user retention signals, overall stream health, and actionable insights.
            
            Messages:
            ${this.formatMessages(messages)}
        `;

        return this.generate(prompt, "Long-term analysis failed.");
    }

    private formatMessages(messages: any[]): string {
        return messages.map(m => `[${m.username}]: ${m.message}`).join('\n');
    }

    private async generate(prompt: string, errorMsg: string): Promise<string> {
        try {
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            return response.text();
        } catch (error) {
            console.error(errorMsg, error);
            return errorMsg;
        }
    }
}
