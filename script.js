// =============================================================
// 3.06 Reviews: Maple Street Bakery (STARTER)
// We build this together. Type each step as we go.
// =============================================================

const API =
  "https://script.google.com/macros/s/AKfycbwQqPj2djiqeMl61QklCFuq31XcZO4KSJbqFhtqdOKJ_o8j-AbYufjIH70VQRcii9B5vA/exec";

const form = document.getElementById("review-form");
const submitButton = document.getElementById("submit-button");
const message = document.getElementById("message");
const reviewsBox = document.getElementById("reviews");
const summary = document.getElementById("summary");


// ---------------------------------------------------------------
// Helpers (already done for you)
// ---------------------------------------------------------------

// Anyone can type anything into the form, even HTML tags.
// clean() turns < and > into plain text so tags can't run on our page.
function clean(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// 4 becomes "★★★★☆"
function stars(rating) {
  const count = Math.min(5, Math.max(0, Math.round(rating) || 0));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = "message " + type;   // "success" or "error"
}


// ---------------------------------------------------------------
// STEP 1: GET the reviews
//   async function loadReviews()
// ---------------------------------------------------------------



// ---------------------------------------------------------------
// STEP 2: show the reviews on the page
//   function showReviews(reviews)
//   async function startReviews()
// ---------------------------------------------------------------

async function startReviews (){
  reviewsBox.innerHTML = "Loading Reviews..."
  try {
    const reviews = await loadReviews()
    showReviews(reviews)
  } catch (error){
    console.log(error)
    reviewsBox.innerHTML = 

  }
}

// ---------------------------------------------------------------
// STEP 3: POST one new review
//   async function sendReview(review)
// ---------------------------------------------------------------
async function sendReview(review){
  const response = await fetch(API, {
    method: "POST", 
    body: JSON.stringify(review)
  });

  if(!response.ok){
    throw new Error("HTTP" + response.status)
  }
}


// ---------------------------------------------------------------
// STEP 4: the form: check it, send it, then GET the list again
//   async function postReview(event)
// ---------------------------------------------------------------


const review = {
  name:document.getElementById("name").ariaValueMax.trim(),
  rating:document.getElementById("rating").ariaValueMax,
  comment:document.getElementById("comment").ariaValueMax.trim();



//if blank

  if (review.name ==="" || review.comment === ""){
    showMessage("Add your name and a review first.", 'ERROR')
    return
    } 
  if (review.rating === 0){
      showMessage('Pick a star rating!', 'ERROR')
      return
    }
    submitButton.disabled = true
    showMessage("Posting your review...", "")

    try{
      await sendReview(review)
      showMessage("Thanks, " + review.name + "! Your review is posted!", "success")
      form.reset()
      await startReviews()
    }catch (error){
      console.error(error)
      showMessage("Something went wrong. Your review did not post", "error")
    }
    submitButton.disabled = false
  }
// ---------------------------------------------------------------
// Start it up (uncomment as we finish each step)
// ---------------------------------------------------------------
startReviews();
// form.addEventListener("submit", postReview);
