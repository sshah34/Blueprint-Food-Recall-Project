import { useState, type SyntheticEvent } from "react";
import { saveSignup } from "../utils/signups";
import "./Home.css";

function Home() {
  //setting and storing what the user inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  //saves the sign-up and shows the result on the page instead of an alert
  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const result = saveSignup(name, email);

      if (result === "duplicate") {
        setIsError(true);
        setMessage("That email is already signed up.");
        return;
      }

      setIsError(false);
      setMessage("Thank you for signing up!");
      setName("");
      setEmail("");
    } catch {
      setIsError(true);
      setMessage("Sorry, we couldn't save your sign-up. Please try again.");
    }
  }

  return (
    <>

      <header className="header-1">
        <h1 className="header-title">Food Recall Detective</h1>
        <p className="header-description">Learn about recent food recalls on products that matter to you.</p>
        <img className="header-image" src="/fresh-foods.jpg" alt="Assorted fresh foods" />
      </header>

      <section className="section-1" id="updates">
        <h2>Get Updates to Your Email</h2>
        <p>Sign up to receive food recall updates and important safety information.</p>
        <form className="updates-form" onSubmit={handleSubmit}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            placeholder="Your Name"
            autoComplete="name" required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email" required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button className="submit-button" type="submit">Submit</button>
          {message && (
            <p className={isError ? "form-message form-error" : "form-message"} role="status">{message}</p>
          )}
        </form>
      </section>

      <footer className="footer">Food Recall Detective</footer>
    </>
  );
}

export default Home;