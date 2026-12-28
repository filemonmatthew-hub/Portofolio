import { PROFILE } from "./types";

// Opens a Gmail compose window addressed to Filemon. Works on any laptop through the
// browser, and on phones it opens the Gmail app when installed.
export function gmailComposeUrl(subject = "Internship opportunity") {
  const params = new URLSearchParams({
    view: "cm",
    fs: "1",
    to: PROFILE.email,
    su: subject,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}
