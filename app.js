const form = document.getElementById("calcForm");
const calcButton = document.getElementById("calcButton");
const copyButton = document.getElementById("copyButton");
const engineStatus = document.getElementById("engineStatus");
const errorBox = document.getElementById("errorBox");

const resultsEl = document.getElementById("results");
const newPaymentEl = document.getElementById("newPayment");
const savingsEl = document.getElementById("savings");
const breakEvenEl = document.getElementById("breakEven");
const lifetimeEl = document.getElementById("lifetime");
const notesEl = document.getElementById("notes");

let pyodide;
let calculateFn;
let ready = false;
let copyText = "";

const usd = (v) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(v);

function setError(m = "") {
  errorBox.textContent = m;
}

function num(id) {
  return Number(document.getElementById(id).value);
}

function validate(i) {
  if (i.current_loan_balance <= 0) return "Current loan balance must be greater than 0.";
  if (i.current_rate < 0 || i.current_rate > 20) return "Current rate should be between 0 and 20%.";
  if (i.current_monthly_payment < 0 || i.remaining_term_months < 0) return "Payment and remaining term cannot be negative.";
  if (!i.current_monthly_payment && !i.remaining_term_months) return "Provide current monthly payment, remaining term, or both.";
  if (i.new_rate < 0 || i.new_rate > 20) return "New rate should be between 0 and 20%.";
  if (i.new_term_years < 1 || i.new_term_years > 40) return "New term should be between 1 and 40 years.";
  if (i.closing_costs < 0) return "Closing costs cannot be negative.";
  return "";
}

async function init() {
  try {
    pyodide = await loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
    const code = await fetch("model.py").then((r) => r.text());
    await pyodide.runPythonAsync(code);
    calculateFn = pyodide.globals.get("calculate");
    ready = true;
    calcButton.disabled = false;
    engineStatus.innerHTML = "<span>Python engine loaded.</span>";
  } catch (err) {
    setError(`Engine failed: ${err.message}`);
    engineStatus.textContent = "Engine failed to load.";
  }
}

function render(result) {
  newPaymentEl.textContent = `New monthly payment: ${usd(result.new_monthly_payment)}`;
  savingsEl.textContent = `Monthly savings: ${usd(result.monthly_savings)}`;

  breakEvenEl.textContent = result.break_even_months === null
    ? "Break-even: No break-even (savings are not positive)"
    : `Break-even: ${result.break_even_months} months`;

  lifetimeEl.textContent = result.lifetime_savings === null
    ? "Lifetime savings estimate: unavailable (remaining term unknown)"
    : `Lifetime savings estimate: ${usd(result.lifetime_savings)}`;

  notesEl.textContent = result.notes;

  copyText = [
    "Refinance Calculator",
    newPaymentEl.textContent,
    savingsEl.textContent,
    breakEvenEl.textContent,
    lifetimeEl.textContent,
    `Notes: ${result.notes}`,
    "Estimates only. Not financial advice."
  ].join("\n");

  resultsEl.hidden = false;
  copyButton.disabled = false;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setError("");

  if (!ready) {
    setError("Engine still loading.");
    return;
  }

  const inputs = {
    current_loan_balance: num("current_loan_balance"),
    current_rate: num("current_rate"),
    current_monthly_payment: num("current_monthly_payment"),
    remaining_term_months: num("remaining_term_months"),
    new_rate: num("new_rate"),
    new_term_years: num("new_term_years"),
    closing_costs: num("closing_costs")
  };

  const err = validate(inputs);
  if (err) {
    setError(err);
    return;
  }

  let pyIn;
  let pyOut;

  try {
    pyIn = pyodide.toPy(inputs);
    pyOut = calculateFn(pyIn);
    const result = pyOut.toJs({ dict_converter: Object.fromEntries });
    if (result.error) {
      setError(result.error);
      return;
    }
    render(result);
  } catch (error) {
    setError(`Calculation failed: ${error.message}`);
  } finally {
    if (pyIn) pyIn.destroy();
    if (pyOut) pyOut.destroy();
  }
});

copyButton.addEventListener("click", async () => {
  if (!copyText) return;
  try {
    await navigator.clipboard.writeText(copyText);
    copyButton.textContent = "Copied";
    setTimeout(() => {
      copyButton.textContent = "Copy Results";
    }, 1000);
  } catch {
    setError("Could not write to clipboard.");
  }
});

init();
