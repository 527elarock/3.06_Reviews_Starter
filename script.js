// =============================================================
// 3.06 Reviews: Maple Street Bakery (STARTER)
// =============================================================

const API =
  "https://script.google.com/macros/s/AKfycbwQqPj2djiqeMl61QklCFuq31XcZO4KSJbqFhtqdOKJ_o8j-AbYufjIH70VQRcii9B5vA/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");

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

function showReviews(reviews) {
  reviewsBox.innerHTML = "";

  if (reviews.length === 0) {
    reviewsBox.innerHTML = "No reviews yet.";
    summary.textContent = "Be the first to leave a review!";
    return;
  }

  let total = 0;

  reviews.forEach(function (review) {
    total += Number(review.rating);

    reviewsBox.innerHTML += `
      <div class="review">
        <h3>${clean(review.name)}</h3>
        <div class="stars">${stars(review.rating)}</div>
        <p>${clean(review.comment)}</p>
        <div class="date">${clean(review.date)}</div>
      </div>
    `;
  });

  const average = (total / reviews.length).toFixed(1);

  summary.textContent =
    reviews.length + " reviews · Average rating: " + average + "/5";
}

async function startReviews() {
  reviewsBox.innerHTML = "Loading Reviews...";

  try {
    const reviews = await loadReviews();
    showReviews(reviews);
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
    rating: Number(document.getElementById("rating").value),
    comment: document.getElementById("comment").value.trim(),
  };

  if (review.name === "" || review.comment === "") {
    showMessage("Add your name and a review first.", "error");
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
