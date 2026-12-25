import { useState } from "react";
import { analyzeSymptoms, authenticate, logout, getHistory, clearHistory } from "../services/gemini";

function SymptomForm() {
  const [symptom, setSymptom] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState(false);
  const [saveActivity, setSaveActivity] = useState(false);
  const [account, setAccount] = useState(null);
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  async function handleAuth(e) {
    e.preventDefault();
    setAccountError("");
    setAccountBusy(true);
    try {
      const user = await authenticate(mode, username, password);
      setAccount(user);
      setPassword("");
      try { setHistory((await getHistory(user.token)).items); }
      catch { setHistory([]); }
    } catch (e) { setAccountError(e.message); }
    finally { setAccountBusy(false); }
  }

  async function handleLogout() {
    try { await logout(account.token); } catch { /* local sign-out still clears the token */ }
    setAccount(null);
    setHistory([]);
    setResult(null);
    setSaveActivity(false);
    setPassword("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!symptom.trim()) return setError("Enter a fictional example.");
    setResult(null);
    setError("");
    setLoading(true);
    try {
      const answer = await analyzeSymptoms(symptom, consent, saveActivity, account?.token);
      setResult(answer);
      if (account && answer.activitySaved) {
        try { setHistory((await getHistory(account.token)).items); }
        catch { setError("Analysis succeeded, but activity could not be refreshed."); }
      }
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  async function handleClear() {
    if (!window.confirm("Delete all saved activity for your account?")) return;
    try { await clearHistory(account.token); setHistory([]); }
    catch (e) { setAccountError(e.message); }
  }

  return (
    <section className="symptom-container" id="symptom-form">
      <div className="banner">
        <strong>AI Emergency Health Assistant</strong>
        <p>Educational demo for fictional health scenarios.</p>
      </div>
      <div className="disclaimer" role="note">
        <strong>If this is a real medical emergency, call your local emergency services immediately.</strong>
        <p>Do not rely on AI to decide whether you need emergency care. This demo is not a medical diagnosis or treatment service. Do not enter personal or real patient information.</p>
      </div>
      <div className="account-panel">
        {account ? (
          <div>
            <p>Signed in as <strong>{account.username}</strong></p>
            <button type="button" onClick={handleLogout}>Sign out</button>
          </div>
        ) : (
          <form onSubmit={handleAuth}>
            <h3>{mode === "login" ? "Sign in" : "Create a demo account"}</h3>
            <label>Username<input value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" required minLength={3} maxLength={32} /></label>
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={12} maxLength={128} required /></label>
            <button disabled={accountBusy} type="submit">{accountBusy ? "Please wait..." : mode === "login" ? "Sign in" : "Register"}</button>
            <button type="button" className="secondary-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setAccountError(""); }}>{mode === "login" ? "Create account" : "Back to sign in"}</button>
          </form>
        )}
        {accountError && <p role="alert">{accountError}</p>}
      </div>
      <form onSubmit={handleSubmit} className="analysis-form">
        <h2>Enter a fictional health scenario</h2>
        <label htmlFor="symptoms">Scenario</label>
        <textarea id="symptoms" value={symptom} onChange={e => setSymptom(e.target.value)} maxLength={800} rows={4} placeholder="Example: A fictional character has a mild headache" required />
        <label className="check-label"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} /> I understand this is educational only and agree to send this fictional text to Google Gemini for processing.</label>
        {account && <label className="check-label"><input type="checkbox" checked={saveActivity} onChange={e => setSaveActivity(e.target.checked)} /> Save activity date only (no health text or AI responses).</label>}
        <button type="submit" disabled={loading}>{loading ? "Analyzing..." : "Analyze scenario"}</button>
        {!account && <p>Sign in to generate AI responses. Immediate warning examples do not require a sign-in.</p>}
      </form>
      {error && <p role="alert" className="result-box">{error}</p>}
      {result && <div className="result-box" role="status"><h3>{result.kind === "urgent" ? "Emergency warning" : "Educational AI information"}</h3><pre style={{whiteSpace:"pre-wrap",fontFamily:"inherit"}}>{result.result}</pre>{result.kind === "urgent" && <p><strong>Call your local emergency services now if this is real.</strong></p>}</div>}
      {account && <div className="account-panel"><h3>Optional activity history</h3>
        <p>Dates of saved demo requests are retained for up to 30 days. No health text is saved in this database.</p>
        {history.length ? <><ul>{history.map(item => <li key={item._id}>{new Date(item.createdAt).toLocaleString()} — Educational analysis</li>)}</ul><button type="button" className="secondary-button" onClick={handleClear}>Clear history</button></> : <p>No saved activity yet.</p>}
      </div>}
    </section>
  );
}

export default SymptomForm;
