export async function analyzeSymptoms(symptoms) {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const text = symptoms.toLowerCase();

  if (
    text.includes("heart attack") ||
    text.includes("chest pain") ||
    text.includes("difficulty breathing") ||
    text.includes("can't breathe") ||
    text.includes("stroke") ||
    text.includes("unconscious") ||
    text.includes("snake bite") ||
    text.includes("poison") ||
    text.includes("severe bleeding")
  ) {
    return `
🚨 EMERGENCY ALERT

Possible Medical Emergency Detected.

🩺 First Aid
• Stay calm.
• Call emergency medical services immediately.
• Do not leave the patient alone.
• Begin CPR only if trained and necessary.

🚑 Ambulance Required:
YES

⚠️ Seek immediate medical attention.
`;
  }

  if (
    text.includes("fever") ||
    text.includes("cold") ||
    text.includes("cough")
  ) {
    return `
🩺 Possible Condition
Common Cold / Viral Fever

💊 First Aid
• Drink plenty of fluids.
• Rest.
• Monitor temperature.

🏠 Home Care
• Warm fluids
• Steam inhalation
• Nutritious food

👨‍⚕️ Visit a doctor if symptoms continue for more than 3 days.

🚑 Ambulance Required:
NO

⚠️ This is not a medical diagnosis.
`;
  }

  if (
    text.includes("skin") ||
    text.includes("rash") ||
    text.includes("itching") ||
    text.includes("allergy")
  ) {
    return `
🩺 Possible Condition
Skin Allergy / Skin Infection

💊 First Aid
• Wash with clean water.
• Avoid scratching.
• Keep the area dry.

🏠 Home Care
• Wear loose clothing.
• Avoid allergens.

👨‍⚕️ Visit a dermatologist if symptoms worsen.

🚑 Ambulance Required:
NO

⚠️ This is not a medical diagnosis.
`;
  }

  if (text.includes("burn")) {
    return `
🩺 Possible Condition
Minor Burn

💊 First Aid
• Cool under running water for 20 minutes.
• Do not use ice or toothpaste.

🏠 Home Care
• Cover with sterile dressing.

👨‍⚕️ Hospital visit required for severe burns.

🚑 Ambulance Required:
If burn is severe.

⚠️ This is not a medical diagnosis.
`;
  }

  if (
    text.includes("kidney") ||
    text.includes("side pain") ||
    text.includes("urine")
  ) {
    return `
🩺 Possible Condition
Kidney Stone / Kidney Infection

💊 First Aid
• Drink water if appropriate.
• Rest.

👨‍⚕️ Visit a hospital immediately if pain is severe, fever develops, or blood appears in urine.

🚑 Ambulance Required:
If pain becomes unbearable or the patient faints.

⚠️ This is not a medical diagnosis.
`;
  }

  if (text.includes("back pain")) {
    return `
🩺 Possible Condition
Back Muscle Strain

💊 First Aid
• Rest.
• Apply warm compress.
• Avoid lifting heavy objects.

👨‍⚕️ Seek immediate care if there is numbness, weakness, or loss of bladder/bowel control.

🚑 Ambulance Required:
Only if severe symptoms occur.

⚠️ This is not a medical diagnosis.
`;
  }

  if (
    text.includes("headache") ||
    text.includes("migraine")
  ) {
    return `
🩺 Possible Condition
Headache / Migraine

💊 First Aid
• Drink water.
• Rest in a quiet room.

👨‍⚕️ Seek emergency care if headache is sudden, severe, or follows an injury.

🚑 Ambulance Required:
Only if severe symptoms occur.

⚠️ This is not a medical diagnosis.
`;
  }

  if (
    text.includes("stomach") ||
    text.includes("abdomen") ||
    text.includes("vomiting") ||
    text.includes("diarrhea")
  ) {
    return `
🩺 Possible Condition
Food Poisoning / Stomach Infection

💊 First Aid
• Drink ORS.
• Stay hydrated.

🏠 Home Care
• Eat light meals.

👨‍⚕️ Visit a doctor if symptoms continue or dehydration develops.

🚑 Ambulance Required:
No, unless symptoms become severe.

⚠️ This is not a medical diagnosis.
`;
  }

  return `
🤖 AI Analysis

The entered symptoms do not match a common pattern in this demo.

Please provide more details such as:
• Age
• Pain location
• Duration
• Fever
• Injury
• Existing medical conditions

👨‍⚕️ It is recommended to consult a qualified healthcare professional.

🚑 If symptoms become severe, call emergency medical services immediately.

⚠️ This is not a medical diagnosis.
`;
}