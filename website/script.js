const COUNTER_URL = "https://fg3foz4liqzdl4kl46jluesp440kwggh.lambda-url.us-east-1.on.aws/"

// Each call adds one visit and returns the new total.
async function showVisitCount() {
  const element = document.querySelector("#count-value")

  try {
    const response = await fetch(COUNTER_URL)
    if (!response.ok) throw new Error(`Visit counter returned ${response.status}`)

    const count = Number(await response.json())
    if (!Number.isFinite(count)) throw new Error("Visit counter did not return a number")

    element.textContent = count.toLocaleString()
  } catch (error) {
    console.error(error)
    element.closest("strong").textContent = "the count is unavailable right now"
  }
}

showVisitCount()
