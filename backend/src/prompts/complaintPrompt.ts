export const buildComplaintPrompt = (description: string, location = ''): string => `
You are an AI assistant for "ApnaSamadhan", an Indian government grievance resolution system.

Analyze the following citizen complaint and classify it.

COMPLAINT: "${description}"
${location ? `LOCATION: ${location}` : ''}

RULES:
- category: Roads | Sanitation | Water Supply | Electricity | Public Safety | Infrastructure | Other
- urgency: Low | Medium | High | Critical
- department: PWD Department | Municipal Sanitation | Water Board | Electricity Board | Police Department | Urban Development Authority
- estimatedResolutionDays: realistic integer 1–30
- confidence: float 0.0–1.0

Respond ONLY with valid JSON, no markdown, no explanation:

{
  "category": "",
  "urgency": "",
  "department": "",
  "estimatedResolutionDays": 0,
  "confidence": 0.0
}
`.trim();
