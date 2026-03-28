/**
 * Agro Sense – Smart Crop Recommendation System
 * Frontend: collects form data, calls backend /predict, displays result.
 */

const API_URL = "http://127.0.0.1:5000/predict";

const form = document.getElementById("predict-form");
const predictBtn = document.getElementById("predict-btn");
const resultText = document.getElementById("result-text");
const resultError = document.getElementById("result-error");

// Field IDs in the order expected by the backend
const FIELD_IDS = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"];

/**
 * Collects current form values as a JSON object for the API.
 */
function getFormData() {
    const data = {};
    for (const id of FIELD_IDS) {
        const input = document.getElementById(id);
        const value = input.value.trim();
        const num = parseFloat(value);
        if (value === "" || isNaN(num)) {
            throw new Error(`Please enter a valid number for ${input.labels?.[0]?.textContent || id}.`);
        }
        data[id] = num;
    }
    return data;
}

/**
 * Shows the recommended crop in the result area and hides error.
 */
function showResult(crop) {
    resultText.textContent = crop;
    resultText.classList.add("highlight");
    resultError.hidden = true;
    resultError.textContent = "";
}

/**
 * Shows an error message and clears the highlight from result text.
 */
function showError(message) {
    resultText.textContent = "Enter values and click Predict to get a recommendation.";
    resultText.classList.remove("highlight");
    resultError.textContent = message;
    resultError.hidden = false;
}

/**
 * Sets loading state on the button.
 */
function setLoading(loading) {
    predictBtn.disabled = loading;
    predictBtn.textContent = loading ? "Predicting…" : "Predict Crop";
}

/**
 * Handles form submit: sends POST to /predict and displays the response.
 */
async function handleSubmit(event) {
    event.preventDefault();

    let data;
    try {
        data = getFormData();
    } catch (err) {
        showError(err.message);
        return;
    }

    setLoading(true);
    showError(""); // clear previous error
    resultError.hidden = true;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        const json = await response.json();

        if (!response.ok) {
            showError(json.error || `Request failed (${response.status})`);
            return;
        }

        const crop = json.recommended_crop;
        if (crop != null && crop !== "") {
            showResult(String(crop));
        } else {
            showError("No crop recommendation in response.");
        }
    } catch (err) {
        const message =
            err.message === "Failed to fetch"
                ? "Cannot reach the server. Make sure the backend is running on http://127.0.0.1:5000"
                : err.message;
        showError(message);
    } finally {
        setLoading(false);
    }
}

form.addEventListener("submit", handleSubmit);
