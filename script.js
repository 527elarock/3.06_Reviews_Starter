// =============================================================
// 3.07 Reviews Part 2: Harbor Light Coffee
// New field: "What did you order?" (column E in the sheet)
// Bonus: clickable stars, star filter, and sort
// =============================================================

const API =
  "https://script.google.com/macros/s/AKfycbz2tkH2Ge2l2W-zKO60Yx5vQitMHFkTFyETT6txsk5-qxixNv1gxLNaqaNZ6zsCJs-u/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");
const filterSelect = document.getElementById("filter");
const sortSelect = document.getElementById("sort");
const ratingInput = document.getElementById("rating");
const starButtons = document.querySelectorAll(".star-btn");

// Keep the loaded reviews in memory so filter/sort doesn't need a new GET
let allReviews = [];

// ---------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------

function clean(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function stars(rating) {
  const count = Math.min(5, Math.max(0, Math.round(rating) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;
}

function formatDate(value) {
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// ---------------------------------------------------------------
// BONUS: clickable stars
// ---------------------------------------------------------------

function setRating(value) {
  ratingInput.value = value;

  starButtons.forEach(function (button) {
    const isFilled = Number(button.dataset.value) <= Number(value);
    button.classList.toggle("filled", isFilled);
    button.setAttribute(
      "aria-checked",
      String(Number(button.dataset.value) === Number(value)),
    );
  });
}

starButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setRating(button.dataset.value);
  });
});

// ---------------------------------------------------------------
// STEP 1: GET the reviews
// ---------------------------------------------------------------

async function loadReviews() {
  const response = await fetch(API);

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }

  return await response.json();
}

// ---------------------------------------------------------------
// STEP 2: show the reviews on the page
// ---------------------------------------------------------------

// BONUS: apply the star filter and the sort choice
function getVisibleReviews() {
  let list = allReviews.slice();

  if (filterSelect.value !== "all") {
    list = list.filter(function (review) {
      return Number(review.rating) === Number(filterSelect.value);
    });
  }

  // The sheet sends newest first, so index order = newest first
  if (sortSelect.value === "oldest") {
    list.reverse();
  } else if (sortSelect.value === "high") {
    list.sort(function (a, b) {
      return Number(b.rating) - Number(a.rating);
    });
  } else if (sortSelect.value === "low") {
    list.sort(function (a, b) {
      return Number(a.rating) - Number(b.rating);
    });
  }

  return list;
}

function showReviews() {
  reviewsBox.innerHTML = "";

  if (allReviews.length === 0) {
    reviewsBox.innerHTML = "No reviews yet.";
    summary.textContent = "Be the first to leave a review!";
    return;
  }

  // The average always uses ALL reviews, not just the filtered ones
  let total = 0;
  allReviews.forEach(function (review) {
    total += Number(review.rating);
  });
  const average = (total / allReviews.length).toFixed(1);

  summary.textContent =
    allReviews.length + " reviews · Average rating: " + average + "/5";

  const visible = getVisibleReviews();

  if (visible.length === 0) {
    reviewsBox.innerHTML = "No reviews match that filter.";
    return;
  }

  visible.forEach(function (review) {
    // NEW FIELD: show "What did you order?" on the card (only if filled in)
    const orderHtml = review.order
      ? `<div class="order">Ordered: ${clean(review.order)}</div>`
      : "";

    reviewsBox.innerHTML += `
      <div class="review">
        <h3>${clean(review.name)}</h3>
        <div class="stars">${stars(review.rating)}</div>
        <p>${clean(review.comment)}</p>
        ${orderHtml}
        <div class="date">${clean(formatDate(review.date))}</div>
      </div>
    `;
  });
}

async function startReviews() {
  reviewsBox.innerHTML = "Loading Reviews...";

  try {
    allReviews = await loadReviews();
    showReviews();
  } catch (error) {
    console.log(error);
    reviewsBox.innerHTML = "Could not load reviews.";
  }
}

// ---------------------------------------------------------------
// STEP 3: POST one new review
// ---------------------------------------------------------------

async function sendReview(review) {
  const response = await fetch(API, {
    method: "POST",
    body: JSON.stringify(review),
  });

  if (!response.ok) {
    throw new Error("HTTP " + response.status);
  }
}

// ---------------------------------------------------------------
// STEP 4: the form: check it, send it, then GET the list again
// ---------------------------------------------------------------

async function postReview(event) {
  event.preventDefault();

  const review = {
    name: document.getElementById("name").value.trim(),
    rating: Number(ratingInput.value),
    comment: document.getElementById("comment").value.trim(),
    order: document.getElementById("order").value.trim(), // NEW FIELD
  };

  if (review.name === "" || review.comment === "" || review.order === "") {
    showMessage(
      "Add your name, what you ordered, and a review first.",
      "error",
    );
    return;
  }

  if (review.rating === 0) {
    showMessage("Pick a star rating!", "error");
    return;
  }

  submitButton.disabled = true;
  showMessage("Posting your review...", "");

  try {
    await sendReview(review);

    showMessage(
      "Thanks, " + review.name + "! Your review is posted!",
      "success",
    );

    form.reset();
    setRating(""); // clear the clickable stars
    await startReviews();
  } catch (error) {
    console.error(error);
    showMessage("Something went wrong. Your review did not post.", "error");
  }

  submitButton.disabled = false;
}

// ---------------------------------------------------------------
// Start it up
// ---------------------------------------------------------------

startReviews();
form.addEventListener("submit", postReview);
filterSelect.addEventListener("change", showReviews);
sortSelect.addEventListener("change", showReviews);
