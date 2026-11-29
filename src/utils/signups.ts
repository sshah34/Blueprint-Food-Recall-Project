//key used to store the email sign-ups in the browser
const SIGNUP_KEY = "foodRecallSignups";

export interface Signup {
  name: string;
  email: string;
  signedUpAt: string;
}

//reads every saved sign-up, returns an empty array if nothing is saved or the data is broken
function loadSignups(): Signup[] {
  try {
    const saved = localStorage.getItem(SIGNUP_KEY);
    return saved ? (JSON.parse(saved) as Signup[]) : [];
  } catch {
    return [];
  }
}

//saves a new sign-up, returns "duplicate" if the email is already signed up, throws if the browser blocks storage
export function saveSignup(name: string, email: string): "saved" | "duplicate" {
  const signups = loadSignups();
  const normalizedEmail = email.toLowerCase().trim();

  if (signups.some((signup) => signup.email === normalizedEmail)) {
    return "duplicate";
  }

  signups.push({
    name: name.trim(),
    email: normalizedEmail,
    signedUpAt: new Date().toISOString()
  });
  localStorage.setItem(SIGNUP_KEY, JSON.stringify(signups));
  return "saved";
}