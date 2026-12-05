import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function LoanEmiCalculator() {
  const [amount, setAmount] = useState("1000000");
  const [rate, setRate] = useState("8.5");
  const [tenure, setTenure] = useState("20");
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(() => calculate("1000000", "8.5", "20"));

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    const principal = Number(amount);
    const annualRate = Number(rate);
    const years = Number(tenure);

    if (!amount.trim() || !Number.isFinite(principal) || principal <= 0) nextErrors.amount = "Enter an amount greater than 0.";
    if (!rate.trim() || !Number.isFinite(annualRate) || annualRate < 0) nextErrors.rate = "Enter a rate of 0% or more.";
    if (!tenure.trim() || !Number.isInteger(years) || years <= 0) nextErrors.tenure = "Enter a whole number of years greater than 0.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setResult(calculate(amount, rate, tenure));
  }

  return (
    <main className="calculator" aria-labelledby="page-title">
      <header className="intro">
        <p className="eyebrow">PLAN YOUR LOAN</p>
        <h1 id="page-title">Loan EMI Calculator</h1>
        <p className="subtitle">See your monthly payment and the total interest at a glance.</p>
      </header>
      <form onSubmit={handleSubmit} noValidate>
        <Field id="amount" label="Loan amount" prefix="₹" value={amount} error={errors.amount} onChange={setAmount} min="0.01" />
        <Field id="rate" label="Annual interest rate" suffix="%" value={rate} error={errors.rate} onChange={setRate} min="0" />
        <Field id="tenure" label="Loan tenure" suffix="years" value={tenure} error={errors.tenure} onChange={setTenure} min="1" step="1" />
        <button type="submit">Calculate EMI</button>
      </form>
      <section className="results" aria-live="polite" aria-label="Loan payment results">
        <p className="result-label">Your monthly EMI</p>
        <p className="emi">{currency.format(result.emi)}</p>
        <div className="result-divider" />
        <div className="interest-row"><span>Total interest payable</span><strong>{currency.format(result.interest)}</strong></div>
        <p className="note">Figures are estimates and rounded to the nearest rupee.</p>
      </section>
    </main>
  );
}

function Field({ id, label, prefix, suffix, value, error, onChange, min, step = "any" }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`input-wrap${error ? " invalid" : ""}`}>
        {prefix && <span aria-hidden="true">{prefix}</span>}
        <input id={id} type="number" min={min} step={step} value={value} inputMode="decimal" aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.target.value)} />
        {suffix && <span aria-hidden="true">{suffix}</span>}
      </div>
      {error && <small className="error" id={`${id}-error`}>{error}</small>}
    </div>
  );
}

function calculate(amount, rate, tenure) {
  const principal = Number(amount);
  const months = Number(tenure) * 12;
  const monthlyRate = Number(rate) / 12 / 100;
  const emi = monthlyRate === 0
    ? principal / months
    : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1);
  return { emi, interest: emi * months - principal };
}

createRoot(document.getElementById("root")).render(<LoanEmiCalculator />);
