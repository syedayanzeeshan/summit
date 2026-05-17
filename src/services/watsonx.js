const IAM_TOKEN_URL = import.meta.env.DEV
  ? "/api/ibm-iam/identity/token"
  : "https://iam.cloud.ibm.com/identity/token";
const MODEL_ID = "ibm/granite-13b-instruct-v2";
const FALLBACK_MODEL_ID = "ibm/granite-3-8b-instruct";
const API_VERSION = "2023-05-29";

async function getIamToken() {
  const body = new URLSearchParams({
    grant_type: "urn:ibm:params:oauth:grant-type:apikey",
    apikey: import.meta.env.VITE_WATSONX_API_KEY,
  });

  const response = await fetch(IAM_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!response.ok) {
    throw new Error("Unable to authenticate with watsonx.ai");
  }

  const data = await response.json();
  if (!data.access_token) {
    throw new Error("watsonx.ai IAM token response was missing access_token");
  }

  return data.access_token;
}

export async function queryContributor(contributorName, contributorProfile, userQuestion) {
  const accessToken = await getIamToken();
  const baseUrl = import.meta.env.DEV
    ? "/api/watsonx"
    : import.meta.env.VITE_WATSONX_URL?.replace(/\/$/, "");

  const prompt = `You are representing the engineering judgment of ${contributorName}, 
a developer with the following profile:

${contributorProfile}

Answer the following question exactly as ${contributorName} would — 
match their voice, their technical depth, their standards, and their 
way of referencing specific files and production incidents:

${userQuestion}

Keep your answer under 300 words. Be specific and technical.`;

  const response = await generateText(baseUrl, accessToken, prompt, MODEL_ID);
  if (response) return response;

  const fallbackResponse = await generateText(baseUrl, accessToken, prompt, FALLBACK_MODEL_ID);
  if (fallbackResponse) return fallbackResponse;

  throw new Error("watsonx.ai response was missing generated_text");
}

async function generateText(baseUrl, accessToken, prompt, modelId) {
  const response = await fetch(`${baseUrl}/ml/v1/text/generation?version=${API_VERSION}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model_id: modelId,
      input: prompt,
      parameters: {
        max_new_tokens: 500,
        temperature: 0.3,
      },
      project_id: import.meta.env.VITE_WATSONX_PROJECT_ID,
    }),
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.results?.[0]?.generated_text || null;
}
