from __future__ import annotations

import math


def payment(principal: float, annual_rate: float, months: int) -> float:
    if months <= 0:
        return 0.0
    r = annual_rate / 100 / 12
    if r == 0:
        return principal / months
    factor = (r * (1 + r) ** months) / ((1 + r) ** months - 1)
    return principal * factor


def solve_remaining_months(balance: float, annual_rate: float, monthly_payment: float) -> int | None:
    if monthly_payment <= 0:
        return None
    r = annual_rate / 100 / 12
    if r == 0:
        return math.ceil(balance / monthly_payment)
    if monthly_payment <= balance * r:
        return None

    n = -math.log(1 - (balance * r) / monthly_payment) / math.log(1 + r)
    return math.ceil(n)


def calculate(inputs: dict) -> dict:
    balance = float(inputs["current_loan_balance"])
    current_rate = float(inputs["current_rate"])
    current_payment = float(inputs.get("current_monthly_payment", 0.0))
    remaining_term_months = int(inputs.get("remaining_term_months", 0))
    new_rate = float(inputs["new_rate"])
    new_term_years = int(inputs["new_term_years"])
    closing_costs = float(inputs["closing_costs"])

    inferred_months = None
    if remaining_term_months > 0:
        inferred_months = remaining_term_months
    elif current_payment > 0:
        inferred_months = solve_remaining_months(balance, current_rate, current_payment)

    if current_payment <= 0 and inferred_months:
        current_payment = payment(balance, current_rate, inferred_months)

    if current_payment <= 0:
        return {
            "error": "Could not determine current monthly payment. Provide payment or remaining term."
        }

    new_months = new_term_years * 12
    new_payment = payment(balance, new_rate, new_months)
    monthly_savings = current_payment - new_payment

    if monthly_savings > 0:
        break_even = math.ceil(closing_costs / monthly_savings)
    else:
        break_even = None

    if inferred_months:
        current_total_remaining = current_payment * inferred_months
        new_total = new_payment * new_months + closing_costs
        lifetime_savings = current_total_remaining - new_total
    else:
        lifetime_savings = None

    note = (
        "Current loan term was inferred from inputs. Compare total interest and term length before refinancing."
        if remaining_term_months == 0
        else "Current term provided directly."
    )

    return {
        "new_monthly_payment": round(new_payment, 2),
        "monthly_savings": round(monthly_savings, 2),
        "break_even_months": break_even,
        "lifetime_savings": None if lifetime_savings is None else round(lifetime_savings, 2),
        "notes": note,
    }
