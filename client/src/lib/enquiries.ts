export const enquiryTopics = {
  play: "Playing or trying blind cricket",
  volunteer: "Volunteering",
  sponsor: "Sponsorship or support",
  team: "The State Team",
  programs: "Programs and community sessions",
  other: "Something else",
};

export function topicFromSearch(search: string) {
  const key = new URLSearchParams(search).get("topic");
  return Object.entries(enquiryTopics).find(([id]) => id === key)?.[1] ?? "";
}

export function enquiryEmail(search: string) {
  const subject = topicFromSearch(search);
  const question = subject === enquiryTopics.play
    ? "When and where can I try blind cricket? Who should I meet and what should I bring?"
    : subject === enquiryTopics.sponsor
      ? "Could we discuss what the club needs this season and how we might help?"
      : "";
  const suffix = subject ? "?subject=" + encodeURIComponent(subject) : "";
  return { subject, question, suffix: suffix + (question ? "&body=" + encodeURIComponent(question) : "") };
}
