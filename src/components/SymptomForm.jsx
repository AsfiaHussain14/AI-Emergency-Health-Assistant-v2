import { useState } from "react";
import { analyzeSymptoms } from "../services/gemini";

function SymptomForm() {
  const [symptom, setSymptom] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (symptom.trim() === "") {
      alert("Please enter your symptoms.");
      return;
    }

    setLoading(true);

    try {
      const response = await analyzeSymptoms(symptom);
      setResult(response);
    } catch (error) {
      console.error(error);
      setResult("❌ Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="symptom-container">

  <div className="banner">
    🏥 <strong>AI Emergency Health Assistant</strong>
    <p>Providing emergency first-aid guidance using intelligent symptom analysis.</p>
  </div>

  <h2>Enter Your Symptoms</h2>



      <h2>🏥 AI Emergency Health Assistant</h2>

      <input
        type="text"
        placeholder="Example: Fever, Headache"
        value={symptom}
        onChange={(e) => setSymptom(e.target.value)}
      />

      <br />
      <br />

      <button onClick={handleSubmit}>
        Analyze Symptoms
      </button>

      {loading && <h3>🔍 Analyzing Symptoms...</h3>}

      {result && (
        <>
          <div className="result-box">
            <h3>AI Analysis</h3>

            <pre
              style={{
                whiteSpace: "pre-wrap",
                fontFamily: "inherit",
              }}
            >
              {result}
            </pre>
          </div>

          {result.includes("🚨 EMERGENCY ALERT") && (
            <button
              style={{
                background: "#d32f2f",
                color: "white",
                padding: "12px 20px",
                border: "none",
                borderRadius: "8px",
                marginTop: "20px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() =>
                alert("🚑 Please call your local emergency medical services immediately.")
              }
            >
              🚑 CALL EMERGENCY SERVICES
            </button>
          )}
                {result.includes("🚨 EMERGENCY ALERT") && (
        <button
          style={{
            background: "#d32f2f",
            color: "white",
            padding: "12px 20px",
            border: "none",
            borderRadius: "8px",
            marginTop: "20px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
          onClick={() =>
            alert("🚑 Please call your local emergency medical services immediately.")
          }
        >
          🚑 CALL EMERGENCY SERVICES
        </button>
      )}

      <div className="disclaimer">
        ⚠️ <strong>Disclaimer:</strong> This application provides educational
        first-aid guidance only. It is <strong>not</strong> a substitute for
        professional medical advice, diagnosis, or treatment. In an emergency,
        always contact your local emergency medical services or consult a
        qualified healthcare professional.
      </div>
        </>
      )}
    </div>
  );
}

export default SymptomForm;